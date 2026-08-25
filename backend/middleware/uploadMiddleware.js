const path = require(`path`);
const fs = require('fs');
const multer = require(`multer`);

const uploadDirectory = path.join(__dirname, `..`, `uploads`);
fs.mkdirSync(uploadDirectory, { recursive: true });

const storage = multer.diskStorage({
    destination: uploadDirectory,
    filename: (req, file, callback) => {
        const extension = path.extname(file.originalname).toLowerCase();
        callback(null, `teacher-${Date.now()}-${Math.round(Math.random() * 1e9)}${extension}`);
    }
});

const imageUpload = multer({
    storage,
    limits: { fileSize: 3 * 1024 * 1024 },
    fileFilter: (req, file, callback) => {
        const extension = path.extname(file.originalname).toLowerCase();
        if (![`image/jpeg`, `image/png`, `image/webp`].includes(file.mimetype) || !['.jpg', '.jpeg', '.png', '.webp'].includes(extension)) {
            return callback(Object.assign(new Error(`Photo must be a JPG, PNG, or WEBP image`), { status: 422 }));
        }
        callback(null, true);
    }
});

module.exports = imageUpload;
