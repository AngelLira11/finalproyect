const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const path = require('path');
const connectDB = require('./config/db');
require('dotenv').config();

const app = express();

// Conectar a la Base de Datos
connectDB();

// Middlewares Globales
app.use(cors({ origin: '*' })); 
app.use(helmet({ crossOriginResourcePolicy: false })); // Permite al frontend renderizar las imágenes locales
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Hacer la carpeta de uploads accesible públicamente mediante URL
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// Rutas de la Aplicación
app.use('/api/auth', require('./routes/auth.routes'));
app.use('/api/media', require('./routes/media.routes')); // <-- Debe decir exactamente /api/media

// Middleware centralizado de manejo de errores (Criterio "Excelente" en la rúbrica)
app.use((err, req, res, next) => {
    console.error(err.stack);
    res.status(err.status || 500).json({
        success: false,
        message: err.message || 'Error interno del servidor'
    });
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
    console.log(`⚡ Servidor corriendo en el puerto ${PORT}`);
});