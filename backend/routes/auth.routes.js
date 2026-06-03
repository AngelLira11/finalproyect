const express = require('express');
const router = express.Router();
const { register, login, getProfile } = require('../controllers/auth.controller');

// CORRECCIÓN: Importamos el archivo directamente. Como se exporta la función limpia,
// la asignamos por completo a una constante que llamaremos 'protect' para mantener tu lógica intacta.
const protect = require('../middleware/auth.middleware');

// Rutas públicas
router.post('/register', register);
router.post('/login', login);

// Ruta protegida (ahora 'protect' es una función válida y Express no fallará)
router.get('/profile', protect, getProfile);

module.exports = router;