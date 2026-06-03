const User = require('../models/User');
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');

// 1. REGISTRO DE USUARIOS
const register = async (req, res, next) => {
    try {
        const { name, email, password } = req.body;

        // Validar si el usuario ya existe
        let userExists = await User.findOne({ email });
        if (userExists) {
            return res.status(409).json({ success: false, message: 'El correo ya está registrado' });
        }

        // Hashear la contraseña (Requisito Rúbrica)
        const salt = await bcrypt.genSalt(10);
        const hashedPassword = await bcrypt.hash(password, salt);

        // Crear el nuevo usuario
        const newUser = new User({
            name,
            email,
            password: hashedPassword
        });

        await newUser.save();

        res.status(201).json({
            success: true,
            message: 'Usuario registrado exitosamente'
        });
    } catch (error) {
        next(error); // Lo manda al manejador centralizado de errores de server.js
    }
};

// 2. INICIO DE SESIÓN (LOGIN)
const login = async (req, res, next) => {
    try {
        const { email, password } = req.body;

        // Verificar que el usuario exista
        const user = await User.findOne({ email });
        if (!user) {
            return res.status(401).json({ success: false, message: 'Credenciales inválidas' });
        }

        // Comparar contraseñas
        const isMatch = await bcrypt.compare(password, user.password);
        if (!isMatch) {
            return res.status(401).json({ success: false, message: 'Credenciales inválidas' });
        }

        // Generar JSON Web Token (JWT) con expiración de 2 horas
        const token = jwt.sign(
            { id: user._id, role: user.role },
            process.env.JWT_SECRET,
            { expiresIn: '2h' }
        );

        res.status(200).json({
            success: true,
            token,
            user: {
                id: user._id,
                name: user.name,
                email: user.email,
                role: user.role
            }
        });
    } catch (error) {
        next(error);
    }
};

// 3. OBTENER PERFIL DE USUARIO (Ruta Protegida)
const getProfile = async (req, res, next) => {
    try {
        // req.user vendrá del middleware de autenticación que haremos a continuación
        const user = await User.findById(req.user.id).select('-password'); // Excluye la contraseña
        if (!user) {
            return res.status(404).json({ success: false, message: 'Usuario no encontrado' });
        }
        res.status(200).json({ success: true, user });
    } catch (error) {
        next(error);
    }
};

module.exports = { register, login, getProfile };