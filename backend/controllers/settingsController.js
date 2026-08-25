const pool = require('../config/db');
const fields = ['school_name', 'address', 'phone', 'email', 'website', 'principal_name'];
const read = async () => { const [rows] = await pool.query('SELECT id,school_name,address,phone,email,website,principal_name,logo,updated_at FROM school_settings WHERE id=1'); return rows[0] || { id: 1, school_name: 'Mosharef Grammar School' }; };
exports.get = async (req, res, next) => { try { res.json({ success: true, data: await read() }); } catch (error) { next(error); } };
exports.getPublic = async (req, res, next) => { try { res.set('Cache-Control', 'no-store, no-cache, must-revalidate, proxy-revalidate'); res.json({ success: true, data: await read() }); } catch (error) { next(error); } };
exports.update = async (req, res, next) => { try { const values = fields.map((field) => req.body[field] === undefined ? null : String(req.body[field]).trim()); if (!values[0]) return res.status(422).json({ success: false, message: 'School name is required' }); if (values[3] && !/^\S+@\S+\.\S+$/.test(values[3])) return res.status(422).json({ success: false, message: 'Enter a valid school email address' }); await pool.query(`INSERT INTO school_settings (id,${fields.join(',')}) VALUES (1,?,?,?,?,?,?) ON DUPLICATE KEY UPDATE ${fields.map((field) => `${field}=VALUES(${field})`).join(',')}`, values); if (req.file) await pool.query('UPDATE school_settings SET logo=? WHERE id=1', [`/uploads/${req.file.filename}`]); res.json({ success: true, message: 'School settings saved successfully', data: await read() }); } catch (error) { next(error); } };

const homepageFields = [
    'notice_label', 'announcement_text', 'hero_title', 'hero_subtitle', 'intro_title', 'intro_text',
    'intro_button_label', 'intro_button_url', 'history_title', 'history_text', 'history_read_more_label',
    'history_read_more_url', 'chairman_name', 'chairman_title', 'chairman_message', 'principal_name',
    'principal_title', 'principal_message', 'social_title', 'social_url', 'social_text', 'footer_about',
];
const homepageDefaults = {
    notice_label: 'Notice',
    announcement_text: 'Welcome to our school. Online admission is available during the published admission period.',
    hero_title: 'Learning today. Leading tomorrow.',
    hero_subtitle: 'A caring, modern learning community where every student is encouraged to discover their potential.',
    intro_title: 'A school built around every learner',
    intro_text: 'Our school combines strong academic foundations with character, creativity, and practical experiences. We work together with families to help every child grow with confidence.',
    intro_button_label: 'Learn more about us',
    intro_button_url: '/login',
    history_title: 'Organization History',
    history_text: 'Mosharef Grammar School is the fulfillment of a lifelong vision to establish an institution where excellence in education inspires excellence in life. In an age defined by innovation, technology, and global connectivity, education must extend beyond the classroom to cultivate knowledge, character, creativity, and leadership. We believe that proficiency in English, together with strong moral values, prepares learners to serve their community with confidence.',
    history_read_more_label: 'read more',
    history_read_more_url: '#about',
    chairman_name: 'Shawkat Hossain',
    chairman_title: 'Chairman',
    chairman_message: 'Education is the foundation upon which bright futures are built. At Mosharef Grammar School, we are committed to nurturing young minds through an education that inspires academic excellence, strong character, creativity, and lifelong learning.',
    principal_name: 'Head Teacher',
    principal_title: 'Principal / Head Teacher',
    principal_message: 'We believe education is a shared journey. Thank you for trusting us with your child’s future.',
    social_title: 'Our Like Page',
    social_url: '',
    social_text: 'Follow Mosharef Grammar School for campus news, events, and announcements.',
    footer_about: 'A welcoming school community focused on learning, character, and opportunity.',
    quick_services: [
        { title: 'Exam Results', subtitle: 'Check latest marks', icon: 'award', url: '/certificates' },
        { title: 'Attendance', subtitle: 'Check presence status', icon: 'calendar', url: '/login' },
        { title: 'Online Admission', subtitle: 'Apply for a new admission', icon: 'user-plus', url: '/online-admission' },
        { title: 'Certificate Verify', subtitle: 'Verify a school certificate', icon: 'file', url: '/verify-certificate' },
    ],
    feature_cards: [
        { title: 'Academic excellence', text: 'Focused teaching, supportive guidance, and clear learning goals.', icon: 'book' },
        { title: 'Student wellbeing', text: 'A safe, respectful environment where every learner belongs.', icon: 'heart' },
        { title: 'Active community', text: 'Families, teachers, and students working together every day.', icon: 'users' },
        { title: 'Future ready', text: 'Skills, confidence, and curiosity for the world beyond school.', icon: 'globe' },
    ],
    staff: [],
};

const parseJson = (value, fallback) => { if (Array.isArray(value)) return value; try { const parsed = JSON.parse(value || ''); return Array.isArray(parsed) ? parsed : fallback; } catch { return fallback; } };
const homepageRead = async () => {
    const [rows] = await pool.query('SELECT * FROM homepage_settings WHERE id=1');
    const row = rows[0] || {};
    // A newly-created row contains NULLs until the administrator saves the
    // website editor. Return the friendly defaults for those fields so the
    // editor is pre-filled and the public homepage never renders blank copy.
    const normalized = { ...row };
    homepageFields.forEach((field) => {
        if (normalized[field] === null || normalized[field] === undefined) normalized[field] = homepageDefaults[field];
    });
    return {
        ...homepageDefaults,
        ...normalized,
        quick_services: parseJson(normalized.quick_services, homepageDefaults.quick_services),
        feature_cards: parseJson(normalized.feature_cards, homepageDefaults.feature_cards),
        staff: parseJson(normalized.staff, homepageDefaults.staff),
    };
};
exports.getHomepage = async (req, res, next) => { try { res.json({ success: true, data: await homepageRead() }); } catch (error) { next(error); } };
exports.getPublicHomepage = async (req, res, next) => { try { const [school, homepage] = await Promise.all([read(), homepageRead()]); res.set('Cache-Control', 'no-store, no-cache, must-revalidate, proxy-revalidate'); res.json({ success: true, data: { school, homepage } }); } catch (error) { next(error); } };
exports.updateHomepage = async (req, res, next) => {
    try {
        const values = {};
        homepageFields.forEach((field) => { values[field] = req.body[field] === undefined ? homepageDefaults[field] : String(req.body[field]).trim(); });
        const arrays = ['quick_services', 'feature_cards', 'staff'];
        arrays.forEach((field) => {
            const raw = req.body[field];
            const parsed = Array.isArray(raw) ? raw : parseJson(raw, homepageDefaults[field]);
            values[field] = JSON.stringify(parsed.filter((item) => item && typeof item === 'object'));
        });
        ['hero_image', 'intro_image', 'history_image', 'principal_photo', 'chairman_photo', 'social_image'].forEach((field) => { if (req.files?.[field]?.[0]) values[field] = `/uploads/${req.files[field][0].filename}`; });
        const columns = [...homepageFields, 'quick_services', 'feature_cards', 'staff'];
        ['hero_image', 'intro_image', 'history_image', 'principal_photo', 'chairman_photo', 'social_image'].forEach((field) => { if (values[field]) columns.push(field); });
        const placeholders = columns.map(() => '?').join(',');
        const params = columns.map((field) => values[field] ?? null);
        await pool.query(`INSERT INTO homepage_settings (id,${columns.join(',')}) VALUES (1,${placeholders}) ON DUPLICATE KEY UPDATE ${columns.map((field) => `${field}=VALUES(${field})`).join(',')}`, params);
        res.json({ success: true, message: 'Website content saved successfully', data: await homepageRead() });
    } catch (error) { next(error); }
};
