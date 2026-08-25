const pool = require('../config/db');

const studentFields = [
    'admission_no', 'first_name', 'last_name', 'date_of_birth', 'gender', 'blood_group',
    'phone', 'email', 'address', 'father_name', 'father_phone', 'mother_name', 'mother_phone',
    'guardian_name', 'guardian_phone', 'previous_school', 'status',
];
const documentFields = ['photo', 'birth_certificate', 'father_nid_card', 'mother_nid_card'];

const valueOrNull = (value) => value === '' || value === undefined ? null : value;
const filePath = (file) => file ? `/uploads/${file.filename}` : null;
const filesPayload = (files = {}) => {
    const data = {};
    documentFields.forEach((field) => { if (files[field]?.[0]) data[field] = filePath(files[field][0]); });
    return data;
};

const placementFields = ['academic_year_id', 'academic_session_id', 'class_id', 'section_id', 'roll_no', 'roll_number'];
const placementFrom = (body) => ({
    academic_session_id: body.academic_year_id || body.academic_session_id,
    class_id: body.class_id,
    section_id: body.section_id,
    roll_number: body.roll_no ?? body.roll_number,
});

const currentPlacementJoin = `LEFT JOIN student_classes sc ON sc.id = (
    SELECT MAX(sc2.id) FROM student_classes sc2
    WHERE sc2.student_id = s.id AND sc2.status IN ('active', 'promoted')
) LEFT JOIN classes cl ON cl.id = sc.class_id
LEFT JOIN sections sec ON sec.id = sc.section_id
LEFT JOIN academic_sessions ay ON ay.id = sc.academic_session_id`;

const selectColumns = `s.*, sc.academic_session_id, sc.class_id, sc.section_id,
    sc.roll_number AS roll_no, sc.status AS placement_status,
    cl.class_name, sec.section_name, ay.year AS academic_year, ay.title AS academic_year_name`;

const scopeWhere = (req, alias = 's', params = []) => {
    const where = [];
    if (req.user?.role === 'student') { where.push(`${alias}.id=?`); params.push(req.user.student_id || 0); }
    if (req.user?.role === 'teacher') {
        where.push(`EXISTS (
            SELECT 1 FROM teacher_assignments ta
            WHERE ta.teacher_id=? AND ta.class_id=sc.class_id AND ta.section_id=sc.section_id
              AND ta.academic_session_id=sc.academic_session_id
        )`);
        params.push(req.user.teacher_id || 0);
    }
    return { where, params };
};

const listQuery = (req, includePagination = true) => {
    const where = []; const params = [];
    const addLike = (field, value) => { if (String(value || '').trim()) { where.push(`${field} LIKE ?`); params.push(`%${String(value).trim()}%`); } };
    addLike('CONCAT(s.first_name, \' \', COALESCE(s.last_name, \'\'))', req.query.name);
    addLike('s.admission_no', req.query.admission_no);
    addLike('s.phone', req.query.phone);
    if (['Male', 'Female', 'Other'].includes(req.query.gender)) { where.push('s.gender=?'); params.push(req.query.gender); }
    if (['active', 'inactive', 'transferred', 'graduated'].includes(req.query.status)) { where.push('s.status=?'); params.push(req.query.status); }
    if (req.query.placement_status) { where.push('sc.status=?'); params.push(req.query.placement_status); }
    if (req.query.academic_year_id || req.query.academic_session_id || req.query.class_id || req.query.section_id) {
        const conditions = [];
        const values = [];
        if (req.query.academic_year_id || req.query.academic_session_id) { conditions.push('scf.academic_session_id=?'); values.push(req.query.academic_year_id || req.query.academic_session_id); }
        if (req.query.class_id) { conditions.push('scf.class_id=?'); values.push(req.query.class_id); }
        if (req.query.section_id) { conditions.push('scf.section_id=?'); values.push(req.query.section_id); }
        where.push(`EXISTS (SELECT 1 FROM student_classes scf WHERE scf.student_id=s.id AND scf.status IN ('active','promoted') AND ${conditions.join(' AND ')})`);
        params.push(...values);
    }
    const scoped = scopeWhere(req, 's', params); where.push(...scoped.where); params.splice(0, params.length, ...scoped.params);
    const clause = where.length ? ` WHERE ${where.join(' AND ')}` : '';
    const limit = Math.min(Math.max(Number(req.query.limit) || 10, 1), 200);
    const page = Math.max(Number(req.query.page) || 1, 1);
    const paging = includePagination ? ' LIMIT ? OFFSET ?' : '';
    if (includePagination) params.push(limit, (page - 1) * limit);
    return { clause, params, limit, page, sql: `SELECT ${selectColumns} FROM students s ${currentPlacementJoin}${clause} ORDER BY s.created_at DESC${paging}` };
};

const parseCsv = (text) => {
    const rows = []; let row = []; let cell = ''; let quoted = false;
    for (let i = 0; i < text.length; i += 1) {
        const char = text[i]; const next = text[i + 1];
        if (char === '"' && quoted && next === '"') { cell += '"'; i += 1; }
        else if (char === '"') quoted = !quoted;
        else if (char === ',' && !quoted) { row.push(cell); cell = ''; }
        else if ((char === '\n' || char === '\r') && !quoted) { if (char === '\r' && next === '\n') i += 1; row.push(cell); if (row.some((value) => value.trim())) rows.push(row); row = []; cell = ''; }
        else cell += char;
    }
    if (cell || row.length) { row.push(cell); if (row.some((value) => value.trim())) rows.push(row); }
    if (!rows.length) return [];
    const headers = rows.shift().map((header) => header.trim().toLowerCase().replace(/\s+/g, '_'));
    return rows.map((values) => Object.fromEntries(headers.map((header, index) => [header, values[index]?.trim() || ''])));
};

const csvCell = (value) => { const text = value === null || value === undefined ? '' : String(value); return /[",\n]/.test(text) ? `"${text.replace(/"/g, '""')}"` : text; };

const ensurePlacement = async (connection, studentId, placement) => {
    if (!placement.academic_session_id || !placement.class_id || !placement.section_id) throw Object.assign(new Error('Academic year, class, and section are required'), { status: 422 });
    const [valid] = await connection.query('SELECT id FROM academic_sessions WHERE id=?', [placement.academic_session_id]);
    const [validClass] = await connection.query('SELECT id FROM classes WHERE id=?', [placement.class_id]);
    const [validSection] = await connection.query('SELECT id FROM sections WHERE id=?', [placement.section_id]);
    if (!valid[0] || !validClass[0] || !validSection[0]) throw Object.assign(new Error('Selected academic year, class, or section does not exist'), { status: 422 });
    await connection.query(`INSERT INTO student_classes (student_id, class_id, section_id, academic_session_id, roll_number, status)
        VALUES (?, ?, ?, ?, ?, 'active')
        ON DUPLICATE KEY UPDATE class_id=VALUES(class_id), section_id=VALUES(section_id), roll_number=VALUES(roll_number), status='active'`,
    [studentId, placement.class_id, placement.section_id, placement.academic_session_id, valueOrNull(placement.roll_number)]);
};

exports.list = async (req, res, next) => {
    try {
        const query = listQuery(req, true);
        const countQuery = listQuery(req, false);
        const [[count]] = await pool.query(`SELECT COUNT(*) AS total FROM students s ${currentPlacementJoin}${countQuery.clause}`, countQuery.params);
        const [rows] = await pool.query(query.sql, query.params);
        res.json({ success: true, data: rows, pagination: { page: query.page, limit: query.limit, total: Number(count.total), totalPages: Math.max(Math.ceil(Number(count.total) / query.limit), 1) } });
    } catch (error) { next(error); }
};

exports.getOne = async (req, res, next) => {
    try {
        const fakeReq = { ...req, query: { ...req.query, name: undefined } };
        const scoped = scopeWhere(fakeReq, 's', [req.params.id]);
        const [rows] = await pool.query(`SELECT ${selectColumns} FROM students s ${currentPlacementJoin} WHERE s.id=?${scoped.where.length ? ` AND ${scoped.where.join(' AND ')}` : ''} LIMIT 1`, scoped.params);
        if (!rows[0]) return res.status(404).json({ success: false, message: 'Student not found' });
        res.json({ success: true, data: rows[0] });
    } catch (error) { next(error); }
};

exports.getMe = async (req, res, next) => { req.params.id = req.user.student_id || 0; return exports.getOne(req, res, next); };

const saveStudent = async (req, isUpdate) => {
    const payload = {};
    studentFields.forEach((field) => { if (Object.hasOwn(req.body, field)) payload[field] = valueOrNull(req.body[field]); });
    Object.assign(payload, filesPayload(req.files));
    if (!isUpdate && (!payload.admission_no || !payload.first_name)) throw Object.assign(new Error('Admission number and first name are required'), { status: 422 });
    const connection = await pool.getConnection();
    try {
        await connection.beginTransaction();
        let studentId = req.params.id;
        if (isUpdate) {
            const [existing] = await connection.query('SELECT id FROM students WHERE id=?', [studentId]);
            if (!existing[0]) throw Object.assign(new Error('Student not found'), { status: 404 });
            const keys = Object.keys(payload);
            if (keys.length) await connection.query(`UPDATE students SET ${keys.map((key) => `\`${key}\`=?`).join(',')} WHERE id=?`, [...keys.map((key) => payload[key]), studentId]);
        } else {
            const keys = Object.keys(payload); const [result] = await connection.query(`INSERT INTO students (${keys.map((key) => `\`${key}\``).join(',')}) VALUES (${keys.map(() => '?').join(',')})`, keys.map((key) => payload[key])); studentId = result.insertId;
        }
        await ensurePlacement(connection, studentId, placementFrom(req.body));
        await connection.commit();
        const [rows] = await connection.query(`SELECT ${selectColumns} FROM students s ${currentPlacementJoin} WHERE s.id=?`, [studentId]);
        return rows[0];
    } catch (error) {
        await connection.rollback().catch(() => {});
        throw error;
    } finally { connection.release(); }
};

exports.create = async (req, res, next) => { try { const data = await saveStudent(req, false); res.status(201).json({ success: true, message: 'Student added successfully', data }); } catch (error) { if (error.code === 'ER_DUP_ENTRY') return res.status(409).json({ success: false, message: 'Admission number already exists' }); next(error); } };
exports.update = async (req, res, next) => { try { const data = await saveStudent(req, true); res.json({ success: true, message: 'Student updated successfully', data }); } catch (error) { if (error.code === 'ER_DUP_ENTRY') return res.status(409).json({ success: false, message: 'Admission number already exists' }); next(error); } };

exports.remove = async (req, res, next) => { try { const [result] = await pool.query('DELETE FROM students WHERE id=?', [req.params.id]); if (!result.affectedRows) return res.status(404).json({ success: false, message: 'Student not found' }); res.json({ success: true, message: 'Student deleted successfully' }); } catch (error) { next(error); } };

exports.exportCsv = async (req, res, next) => {
    try {
        const query = listQuery(req, false); const [rows] = await pool.query(query.sql, query.params);
        const headers = ['admission_no', 'first_name', 'last_name', 'date_of_birth', 'gender', 'phone', 'email', 'father_name', 'mother_name', 'academic_year', 'class_name', 'section_name', 'roll_no', 'status'];
        const csv = [headers.join(','), ...rows.map((row) => headers.map((header) => csvCell(row[header])).join(','))].join('\r\n');
        res.setHeader('Content-Type', 'text/csv; charset=utf-8'); res.setHeader('Content-Disposition', 'attachment; filename="students-export.csv"'); res.send(csv);
    } catch (error) { next(error); }
};

exports.importCsv = async (req, res, next) => {
    try {
        if (!req.file?.buffer) return res.status(422).json({ success: false, message: 'Please select a CSV file' });
        const rows = parseCsv(req.file.buffer.toString('utf8').replace(/^\uFEFF/, ''));
        if (!rows.length) return res.status(422).json({ success: false, message: 'The CSV file has no data rows' });
        const connection = await pool.getConnection(); let imported = 0;
        try {
            await connection.beginTransaction();
            for (const row of rows) {
                const body = { ...row, academic_year_id: row.academic_year_id || req.body.academic_year_id, class_id: row.class_id || req.body.class_id, section_id: row.section_id || req.body.section_id, roll_no: row.roll_no || row.roll_number };
                if (!body.admission_no || !body.first_name) throw Object.assign(new Error(`Row ${imported + 2}: admission_no and first_name are required`), { status: 422 });
                const payload = {}; studentFields.forEach((field) => { if (Object.hasOwn(body, field)) payload[field] = valueOrNull(body[field]); });
                const keys = Object.keys(payload); const [result] = await connection.query(`INSERT INTO students (${keys.map((key) => `\`${key}\``).join(',')}) VALUES (${keys.map(() => '?').join(',')})`, keys.map((key) => payload[key]));
                await ensurePlacement(connection, result.insertId, placementFrom(body)); imported += 1;
            }
            await connection.commit();
        } catch (error) {
            await connection.rollback().catch(() => {});
            throw error;
        } finally { connection.release(); }
        res.status(201).json({ success: true, message: `${imported} student${imported === 1 ? '' : 's'} imported successfully`, imported });
    } catch (error) { if (error.code === 'ER_DUP_ENTRY') return res.status(409).json({ success: false, message: 'The CSV contains a duplicate admission number' }); next(error); }
};

exports.promote = async (req, res, next) => {
    const body = req.body || {}; const students = Array.isArray(body.students) ? body.students : [];
    const fromSession = body.from_academic_year_id || body.from_session_id; const toSession = body.to_academic_year_id || body.to_session_id;
    if (!fromSession || !body.from_class_id || !body.from_section_id || !toSession || !body.to_class_id || !body.to_section_id || !students.length) return res.status(422).json({ success: false, message: 'Current placement, new placement, and at least one student are required' });
    if (String(fromSession) === String(toSession) && String(body.from_class_id) === String(body.to_class_id) && String(body.from_section_id) === String(body.to_section_id)) return res.status(422).json({ success: false, message: 'The new placement must be different from the current placement' });
    const connection = await pool.getConnection();
    try {
        await connection.beginTransaction();
        let promoted = 0;
        for (const item of students) {
            const [source] = await connection.query(`SELECT id,roll_number FROM student_classes WHERE student_id=? AND academic_session_id=? AND class_id=? AND section_id=? AND status IN ('active','promoted') LIMIT 1`, [item.student_id, fromSession, body.from_class_id, body.from_section_id]);
            if (!source[0]) continue;
            await connection.query('UPDATE student_classes SET status=? WHERE id=?', ['promoted', source[0].id]);
            await connection.query(`INSERT INTO student_promotions (student_id,from_session_id,from_class_id,from_section_id,to_session_id,to_class_id,to_section_id,old_roll_number,new_roll_number) VALUES (?,?,?,?,?,?,?,?,?)`, [item.student_id, fromSession, body.from_class_id, body.from_section_id, toSession, body.to_class_id, body.to_section_id, source[0].roll_number, valueOrNull(item.roll_no)]);
            await connection.query(`INSERT INTO student_classes (student_id,class_id,section_id,academic_session_id,roll_number,status) VALUES (?,?,?,?,?,'active') ON DUPLICATE KEY UPDATE class_id=VALUES(class_id),section_id=VALUES(section_id),roll_number=VALUES(roll_number),status='active'`, [item.student_id, body.to_class_id, body.to_section_id, toSession, valueOrNull(item.roll_no)]);
            promoted += 1;
        }
        if (!promoted) throw Object.assign(new Error('No selected students belong to the current placement'), { status: 422 });
        await connection.commit(); res.json({ success: true, message: `${promoted} student${promoted === 1 ? '' : 's'} promoted successfully`, promoted });
    } catch (error) { await connection.rollback().catch(() => {}); next(error); } finally { connection.release(); }
};
