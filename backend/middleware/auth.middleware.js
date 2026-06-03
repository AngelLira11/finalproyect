const jwt = require('jsonwebtoken');

const authMiddleware = async (req, res, next) => {
    try {
        // Obtener el token de las cabeceras (Authorization: Bearer TOKEN)
        const authHeader = req.headers.authorization;
        
        if (!authHeader || !authHeader.startsWith('Bearer ')) {
            return res.status(401).json({ 
                success: false, 
                message: 'No hay token de autenticación, acceso denegado' 
            });
        }

        const token = authHeader.split(' ')[1];

        // Verificar el token usando la key del .env
        const decoded = jwt.verify(token, process.env.JWT_SECRET || 'secretakey_itl');
        
        //  Insertamos los datos del usuario
        req.user = decoded; 
        
        next(); 
    } catch (error) {
        return res.status(401).json({ 
            success: false, 
            message: 'Token inválido o expirado' 
        });
    }
};

module.exports = authMiddleware;