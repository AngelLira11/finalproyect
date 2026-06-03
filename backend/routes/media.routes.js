const express = require('express');
const router = express.Router();
const { uploadMedia, getMyMedia, updateMedia, deleteMedia } = require('../controllers/media.controller');

// ==========================================
// CORRECCIÓN DE IMPORTACIONES DE MIDDLEWARES
// ==========================================

// Importamos Multer (nos aseguramos de jalar la instancia limpia)
const upload = require('../middleware/multer.middleware'); 

// Importamos el Middleware de autenticación. 
// Por seguridad, intentamos destructurarlo si viene empaquetado, o usarlo directo si viene plano.
const authInput = require('../middleware/auth.middleware');
const authMiddleware = typeof authInput === 'function' ? authInput : authInput.authMiddleware;

// Validación defensiva: Si sigue sin cargarse, tiramos un error amigable antes de que truene Express
if (!authMiddleware) {
    throw new Error("⚠️ No se pudo cargar authMiddleware. Revisa cómo está exportado en 'middleware/auth.middleware.js'");
}

// ==========================================
// DECLARACIÓN DE ENDPOINTS
// ==========================================

// 1. Guardar un libro (Inyectamos el token y Multer directamente en la petición)
router.post('/', authMiddleware, upload.single('image'), uploadMedia);

// 2. Obtener los libros del usuario (Requiere Token)
router.get('/', authMiddleware, getMyMedia);

// 3. Modificar (¡CORREGIDO!: Ahora sí procesa el FormData con Multer)
router.put('/:id', authMiddleware, upload.single('image'), updateMedia);

// 4. Eliminar (Requiere Token)
router.delete('/:id', authMiddleware, deleteMedia);

module.exports = router;