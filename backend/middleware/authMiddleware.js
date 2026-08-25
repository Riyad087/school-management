const jwt = require('jsonwebtoken');
const pool = require('../config/db');

exports.authenticate = async (req, res, next) => {
    try {
        const header = req.headers.authorization || ''; const token = header.startsWith('Bearer ') ? header.slice(7) : null;
        if (!token) return res.status(401).json({ success: false, message: 'Authentication token is required' });
        const payload = jwt.verify(token, process.env.JWT_SECRET);
        const [rows] = await pool.query(`SELECT u.id, u.name, u.email, u.role, u.status,
            t.id AS teacher_id, s.id AS student_id FROM users u
            LEFT JOIN teachers t ON t.user_id = u.id LEFT JOIN students s ON s.user_id = u.id
            WHERE u.id = ? LIMIT 1`, [payload.id]);
        const user = rows[0];
        if (!user || user.status !== 'active') return res.status(401).json({ success: false, message: 'Authentication is no longer valid' });
        req.user = user; next();
    } catch (error) { return res.status(401).json({ success: false, message: 'Invalid or expired authentication token' }); }
};

exports.authorize = (...roles) => (req, res, next) => { if (!roles.includes(req.user.role)) return res.status(403).json({ success: false, message: 'You do not have permission to access this resource' }); next(); };
const permissions = {
    'dashboard.view': ['super_admin', 'admin', 'official', 'teacher', 'student'], 'students.read': ['super_admin', 'admin', 'official', 'teacher', 'student'], 'students.write': ['super_admin', 'admin', 'official'], 'students.delete': ['super_admin', 'admin'], 'students.promote': ['super_admin', 'admin'], 'students.export': ['super_admin', 'admin', 'official', 'teacher'], 'students.import': ['super_admin', 'admin', 'official'],
    'teachers.read': ['super_admin', 'admin', 'official', 'teacher'], 'teachers.write': ['super_admin', 'admin'], 'teachers.assign': ['super_admin', 'admin'], 'academic.read': ['super_admin', 'admin', 'official', 'teacher'], 'academic.write': ['super_admin', 'admin'], 'admissions.read': ['super_admin', 'admin', 'official'], 'admissions.manage': ['super_admin', 'admin', 'official'],
    'certificates.read': ['super_admin', 'admin', 'official', 'teacher', 'student'], 'certificates.issue': ['super_admin', 'admin', 'official'], 'certificates.delete': ['super_admin', 'admin'], 'attendance.read': ['super_admin', 'admin', 'teacher', 'student'], 'attendance.write': ['super_admin', 'admin', 'teacher'], 'notices.read': ['super_admin', 'admin', 'official', 'teacher', 'student'], 'notices.manage': ['super_admin', 'admin'], 'settings.manage': ['super_admin', 'admin'], 'settings.read': ['super_admin', 'admin', 'official', 'teacher', 'student'], 'users.manage': ['super_admin'],
};
exports.permissions = permissions;
exports.authorizePermission = (permission) => (req, res, next) => { if (!(permissions[permission] || []).includes(req.user?.role)) return res.status(403).json({ success: false, message: 'You do not have permission to perform this action' }); next(); };
