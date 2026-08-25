const path = require('path');
const fs = require('fs');
const multer = require('multer');

const uploadDirectory = path.join(__dirname, '..', 'uploads');
fs.mkdirSync(uploadDirectory, { recursive: true });

const storage = multer.diskStorage({
    destination: uploadDirectory,
    filename: (req, file, callback) => {
        const extension = path.extname(file.originalname).toLowerCase();
        const prefix = file.fieldname === 'photo' ? 'admission-photo' : 'admission-document';
        callback(null, `${prefix}-${Date.now()}-${Math.round(Math.random() * 1e9)}${extension}`);
    }
});

module.exports = multer({
    storage,
    limits: { fileSize: 5 * 1024 * 1024 },
    fileFilter: (req, file, callback) => {
        const extension = path.extname(file.originalname).toLowerCase();
        const allowed = file.fieldname === 'photo'
            ? ['image/jpeg', 'image/png', 'image/webp']
            : ['application/pdf', 'image/jpeg', 'image/png', 'image/webp'];
        const allowedExtensions = file.fieldname === 'photo' ? ['.jpg', '.jpeg', '.png', '.webp'] : ['.pdf', '.jpg', '.jpeg', '.png', '.webp'];
        if (!allowed.includes(file.mimetype) || !allowedExtensions.includes(extension)) return callback(Object.assign(new Error('Photo must be JPG, PNG, or WEBP; documents must be PDF or an image'), { status: 422 }));
        callback(null, true);
    }
});
