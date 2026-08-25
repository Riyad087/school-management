const path = require('path');
const fs = require('fs');
const multer = require('multer');

const uploadDirectory = path.join(__dirname, '..', 'uploads');
fs.mkdirSync(uploadDirectory, { recursive: true });

const storage = multer.diskStorage({
    destination: uploadDirectory,
    filename: (req, file, callback) => {
        const extension = path.extname(file.originalname).toLowerCase();
        callback(null, `homepage-${file.fieldname}-${Date.now()}-${Math.round(Math.random() * 1e9)}${extension}`);
    },
});

module.exports = multer({
    storage,
    limits: { fileSize: 5 * 1024 * 1024, files: 6 },
    fileFilter: (req, file, callback) => {
        const extension = path.extname(file.originalname).toLowerCase();
        if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.mimetype) || !['.jpg', '.jpeg', '.png', '.webp'].includes(extension)) return callback(Object.assign(new Error('Homepage images must be JPG, PNG, or WEBP files'), { status: 422 }));
        callback(null, true);
    },
});
