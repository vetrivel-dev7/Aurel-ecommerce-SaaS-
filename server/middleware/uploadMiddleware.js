const multer = require('multer');
const path = require('path');
const crypto = require('crypto');
const fs = require('fs');

// Upload directory
const uploadDir = path.join(__dirname, '../uploads');

if (!fs.existsSync(uploadDir)) {
    fs.mkdirSync(uploadDir, { recursive: true });
}

// Allowed image formats
const allowedFormats = {
    '.jpg': 'image/jpeg',
    '.jpeg': 'image/jpeg',
    '.png': 'image/png',
    '.webp': 'image/webp',
};

// Storage configuration
const storage = multer.diskStorage({
    destination: (req, file, cb) => {
        cb(null, uploadDir);
    },

    filename: (req, file, cb) => {
        const uniqueName = crypto.randomBytes(16).toString('hex');

        cb(
            null,
            uniqueName + path.extname(file.originalname).toLowerCase()
        );
    },
});

// Extension and MIME validation
const fileFilter = (req, file, cb) => {
    const extension = path.extname(file.originalname).toLowerCase();

    if (
        allowedFormats[extension] &&
        allowedFormats[extension] === file.mimetype
    ) {
        return cb(null, true);
    }

    const error = new Error(
        'Only JPG, PNG and WEBP images are allowed'
    );

    error.status = 400;
    return cb(error);
};

// Multer configuration
const upload = multer({
    storage,
    fileFilter,
    limits: {
        fileSize: 5 * 1024 * 1024,
        files: 1,
    },
});

// Validate actual image signature
const secureUpload = {
    single: (fieldName) => {
        const middleware = upload.single(fieldName);

        return (req, res, next) => {
            middleware(req, res, async (err) => {
                if (err) {
                    return res.status(400).json({
                        message: err.code === 'LIMIT_FILE_SIZE'
                            ? 'Image size must not exceed 5 MB'
                            : 'Invalid image upload',
                    });
                }

                if (!req.file) {
                    return next();
                }

                try {
                    const { fileTypeFromFile } = await import('file-type');

                    const detected = await fileTypeFromFile(req.file.path);

                    const extension = path.extname(
                        req.file.filename
                    ).toLowerCase();

                    if (
                        !detected ||
                        detected.mime !== allowedFormats[extension]
                    ) {
                        await fs.promises.unlink(req.file.path);

                        return res.status(400).json({
                            message: 'Invalid image file content',
                        });
                    }

                    return next();

                } catch (error) {
                    try {
                        await fs.promises.unlink(req.file.path);
                    } catch (cleanupError) {
                        if (cleanupError.code !== 'ENOENT') {
                            console.error('Upload cleanup error:', cleanupError);
                        }
                    }

                    console.error('Image validation error:', error);

                    return res.status(500).json({
                        message: 'Image validation failed',
                    });
                }
            });
        };
    },
};

module.exports = secureUpload;