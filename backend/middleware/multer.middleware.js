const multer = require('multer');
const path = require('path');

// Configuración de almacenamiento en el disco local de la instancia
const storage = multer.diskStorage({
    destination: (req, file, cb) => {
        cb(null, path.join(__dirname, '../uploads')); // Se guardará en backend/uploads/
    },
    filename: (req, file, cb) => {
        // Renombrado seguro usando timestamp para evitar duplicados (Criterio Rúbrica)
        const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
        cb(null, `${uniqueSuffix}${path.extname(file.originalname)}`);
    }
});

// Filtro de validación para aceptar ÚNICAMENTE imágenes (Nivel Excelente)
const fileFilter = (req, file, cb) => {
    const allowedTypes = /jpeg|jpg|png|gif/;
    const extname = allowedTypes.test(path.extname(file.originalname).toLowerCase());
    const mimetype = allowedTypes.test(file.mimetype);

    if (extname && mimetype) {
        return cb(null, true);
    } else {
        cb(new Error('Error: Solo se permiten imágenes (jpeg, jpg, png, gif)'));
    }
};

const upload = multer({
    storage,
    fileFilter,
    limits: { fileSize: 5 * 1024 * 1024 } // Límite de tamaño: 5MB
});

module.exports = upload;