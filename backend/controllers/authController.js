const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const pool = require('../config/db');

const publicUser = (user) => ({ id: user.id, name: user.name, email: user.email, role: user.role, status: user.status, teacher_id: user.teacher_id || null, student_id: user.student_id || null });
const createToken = (user) => jwt.sign({ id: user.id, role: user.role }, process.env.JWT_SECRET, { expiresIn: process.env.JWT_EXPIRES_IN || '8h' });

exports.login = async (req, res, next) => {
    try {
        const email = String(req.body?.email || '').trim().toLowerCase();
        const password = String(req.body?.password || '');
        if (!email || !password) return res.status(400).json({ success: false, message: 'Email and password are required' });
        const [rows] = await pool.query(`SELECT u.id, u.name, u.email, u.password, u.role, u.status,
            t.id AS teacher_id, s.id AS student_id FROM users u
            LEFT JOIN teachers t ON t.user_id = u.id LEFT JOIN students s ON s.user_id = u.id
            WHERE LOWER(TRIM(u.email)) = ? LIMIT 1`, [email]);
        const user = rows[0];
        const passwordMatches = user?.password
            ? await bcrypt.compare(password, user.password)
            : false;
        if (!user || !passwordMatches) return res.status(401).json({ success: false, message: 'Invalid email or password' });
        if (user.status !== 'active') return res.status(403).json({ success: false, message: 'This account is inactive' });
        return res.status(200).json({ success: true, message: 'Login successful', token: createToken(user), user: publicUser(user), role: user.role });
    } catch (error) { next(error); }
};

exports.me = async (req, res) => res.status(200).json({ success: true, user: publicUser(req.user) });

exports.changePassword = async (req, res, next) => {
    try {
        const { currentPassword, newPassword } = req.body;
        if (!currentPassword || !newPassword) return res.status(400).json({ success: false, message: 'Current password and new password are required' });
        if (newPassword.length < 8) return res.status(400).json({ success: false, message: 'New password must be at least 8 characters' });
        const [rows] = await pool.query('SELECT password FROM users WHERE id = ?', [req.user.id]);
        if (!rows[0] || !(await bcrypt.compare(currentPassword, rows[0].password))) return res.status(400).json({ success: false, message: 'Current password is incorrect' });
        await pool.query('UPDATE users SET password = ? WHERE id = ?', [await bcrypt.hash(newPassword, 12), req.user.id]);
        return res.status(200).json({ success: true, message: 'Password changed successfully' });
    } catch (error) { next(error); }
};
