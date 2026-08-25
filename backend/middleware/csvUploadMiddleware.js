const multer = require('multer');

module.exports = multer({
    storage: multer.memoryStorage(),
    limits: { fileSize: 5 * 1024 * 1024, files: 1 },
    fileFilter: (req, file, callback) => {
        const accepted = ['text/csv', 'application/csv', 'application/vnd.ms-excel', 'text/plain'];
        if (!accepted.includes(file.mimetype) && !file.originalname.toLowerCase().endsWith('.csv')) {
            return callback(Object.assign(new Error('Import file must be a CSV file'), { status: 422 }));
        }
        callback(null, true);
    },
});
