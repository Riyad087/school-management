require('dotenv').config();

const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const path = require('path');
const pool = require('./config/db');
const authRoutes = require('./routes/authRoutes');
const academicRoutes = require('./routes/academicRoutes');
const teacherRoutes = require('./routes/teacherRoutes');
const studentRoutes = require('./routes/studentRoutes');
const admissionRoutes = require('./routes/admissionRoutes');
const certificateRoutes = require('./routes/certificateRoutes');
const attendanceRoutes = require('./routes/attendanceRoutes');
const userRoutes = require('./routes/userRoutes');
const dashboardRoutes = require('./routes/dashboardRoutes');
const noticeRoutes = require('./routes/noticeRoutes');
const settingsRoutes = require('./routes/settingsRoutes');
const settingsController = require('./controllers/settingsController');

const app = express();
app.use(helmet());
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

app.get('/', (req, res) => res.json({ success: true, message: 'School Management System API is running' }));
app.get('/api/health', (req, res) => res.status(200).json({ success: true, message: 'School Management System API is running' }));
app.get('/api/health/db', async (req, res, next) => {
    try { await pool.query('SELECT 1 AS connection_test'); return res.status(200).json({ success: true, message: 'Database connected successfully' }); } catch (error) { next(error); }
});
app.get('/api/public/settings', settingsController.getPublic);
app.get('/api/public/homepage', settingsController.getPublicHomepage);

app.use('/api/auth', authRoutes);
app.use('/api', dashboardRoutes);
app.use('/api', noticeRoutes);
app.use('/api', settingsRoutes);
app.use('/api', certificateRoutes);
app.use('/api', attendanceRoutes);
app.use('/api', userRoutes);
app.use('/api', admissionRoutes);
app.use('/api', academicRoutes);
app.use('/api', teacherRoutes);
app.use('/api', studentRoutes);

app.use((req, res) => res.status(404).json({ success: false, message: 'Route not found' }));
app.use((error, req, res, next) => {
    console.error('Server error:', error.message);
    if (error.code === 'LIMIT_FILE_SIZE') return res.status(422).json({ success: false, message: 'The selected image is too large.' });
    if (error.code === 'LIMIT_UNEXPECTED_FILE') return res.status(422).json({ success: false, message: 'This upload field is not supported.' });
    return res.status(error.status || 500).json({ success: false, message: error.status ? error.message : 'An internal server error occurred' });
});

const PORT = process.env.PORT || 5000;
const startServer = async () => {
    try {
        const schemaUpdates = [
            'ALTER TABLE students ADD COLUMN birth_certificate VARCHAR(255) NULL AFTER photo',
            'ALTER TABLE students ADD COLUMN father_nid_card VARCHAR(255) NULL AFTER birth_certificate',
            'ALTER TABLE students ADD COLUMN mother_nid_card VARCHAR(255) NULL AFTER father_nid_card',
            'ALTER TABLE teachers ADD COLUMN nid_number VARCHAR(50) NULL AFTER phone',
        ];
        for (const statement of schemaUpdates) {
            try { await pool.query(statement); } catch (error) { if (error.code !== 'ER_DUP_FIELDNAME') throw error; }
        }
        try { await pool.query('ALTER TABLE attendance ADD UNIQUE KEY uq_attendance_student_day (student_id, class_id, section_id, attendance_date)'); } catch (error) { if (error.code !== 'ER_DUP_KEYNAME') throw error; }
        await pool.query("ALTER TABLE users MODIFY COLUMN role ENUM('super_admin','admin','teacher','student','official') NOT NULL DEFAULT 'admin'");
        try { await pool.query('ALTER TABLE teachers ADD COLUMN user_id INT UNSIGNED NULL UNIQUE AFTER id'); } catch (error) { if (error.code !== 'ER_DUP_FIELDNAME') throw error; }
        try { await pool.query('ALTER TABLE students ADD COLUMN user_id INT UNSIGNED NULL UNIQUE AFTER id'); } catch (error) { if (error.code !== 'ER_DUP_FIELDNAME') throw error; }
        await pool.query('CREATE TABLE IF NOT EXISTS admission_settings (id TINYINT UNSIGNED NOT NULL PRIMARY KEY, start_date DATE NULL, end_date DATE NULL, updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP)');
        await pool.query('INSERT INTO admission_settings (id) VALUES (1) ON DUPLICATE KEY UPDATE id = id');
        await pool.query("CREATE TABLE IF NOT EXISTS school_settings (id TINYINT UNSIGNED NOT NULL PRIMARY KEY, school_name VARCHAR(150) NOT NULL DEFAULT 'Mosharef Grammar School', address VARCHAR(255) NULL, phone VARCHAR(50) NULL, email VARCHAR(150) NULL, website VARCHAR(150) NULL, principal_name VARCHAR(150) NULL, logo VARCHAR(255) NULL, updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP)");
        try { await pool.query('ALTER TABLE school_settings ADD COLUMN logo VARCHAR(255) NULL AFTER principal_name'); } catch (error) { if (error.code !== 'ER_DUP_FIELDNAME') throw error; }
        await pool.query("INSERT INTO school_settings (id, school_name) VALUES (1, 'Mosharef Grammar School') ON DUPLICATE KEY UPDATE id = id");
        await pool.query(`CREATE TABLE IF NOT EXISTS homepage_settings (
            id TINYINT UNSIGNED NOT NULL PRIMARY KEY,
            notice_label VARCHAR(100) NULL,
            announcement_text VARCHAR(500) NULL,
            hero_title VARCHAR(200) NULL,
            hero_subtitle TEXT NULL,
            hero_image VARCHAR(255) NULL,
            intro_title VARCHAR(200) NULL,
            intro_text TEXT NULL,
            intro_button_label VARCHAR(100) NULL,
            intro_button_url VARCHAR(255) NULL,
            intro_image VARCHAR(255) NULL,
            history_title VARCHAR(200) NULL,
            history_text TEXT NULL,
            history_read_more_label VARCHAR(100) NULL,
            history_read_more_url VARCHAR(255) NULL,
            history_image VARCHAR(255) NULL,
            chairman_name VARCHAR(150) NULL,
            chairman_title VARCHAR(150) NULL,
            chairman_message TEXT NULL,
            chairman_photo VARCHAR(255) NULL,
            principal_name VARCHAR(150) NULL,
            principal_title VARCHAR(150) NULL,
            principal_message TEXT NULL,
            principal_photo VARCHAR(255) NULL,
            social_title VARCHAR(150) NULL,
            social_url VARCHAR(500) NULL,
            social_text TEXT NULL,
            social_image VARCHAR(255) NULL,
            footer_about TEXT NULL,
            quick_services JSON NULL,
            feature_cards JSON NULL,
            staff JSON NULL,
            updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
        )`);
        const homepageColumns = [
            'notice_label VARCHAR(100) NULL AFTER id',
            'history_title VARCHAR(200) NULL AFTER intro_image',
            'history_text TEXT NULL AFTER history_title',
            'history_read_more_label VARCHAR(100) NULL AFTER history_text',
            'history_read_more_url VARCHAR(255) NULL AFTER history_read_more_label',
            'history_image VARCHAR(255) NULL AFTER history_read_more_url',
            'chairman_name VARCHAR(150) NULL AFTER history_image',
            'chairman_title VARCHAR(150) NULL AFTER chairman_name',
            'chairman_message TEXT NULL AFTER chairman_title',
            'chairman_photo VARCHAR(255) NULL AFTER chairman_message',
            'social_title VARCHAR(150) NULL AFTER principal_photo',
            'social_url VARCHAR(500) NULL AFTER social_title',
            'social_text TEXT NULL AFTER social_url',
            'social_image VARCHAR(255) NULL AFTER social_text',
        ];
        for (const column of homepageColumns) {
            try { await pool.query(`ALTER TABLE homepage_settings ADD COLUMN ${column}`); } catch (error) { if (error.code !== 'ER_DUP_FIELDNAME') throw error; }
        }
        await pool.query('INSERT INTO homepage_settings (id) VALUES (1) ON DUPLICATE KEY UPDATE id=id');
        const connection = await pool.getConnection(); connection.release();
        console.log('Database connection established successfully.');
    } catch (error) {
        console.error('Database connection failed:', error.message);
        process.exit(1);
    }
    app.listen(PORT, () => console.log(`Server running on http://localhost:${PORT}`));
};

startServer();
