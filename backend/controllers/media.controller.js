const Media = require('../models/Media');
const fs = require('fs');
const path = require('path');

// SUBIR NUEVA IMAGEN (CREATE)
const uploadMedia = async (req, res) => {
    try {
        const { title, description, pages } = req.body;
        
        if (!req.file) {
            return res.status(400).json({ success: false, message: 'La portada es obligatoria' });
        }

        const baseUrl = process.env.PRODUCTION_URL || `${req.protocol}://${req.get('host')}`;

        const newMedia = new Media({
            title,
            description,
            pages: pages ? Number(pages) : 0,
            filename: req.file.filename,
            url: `${baseUrl}/uploads/${req.file.filename}`,
            user: req.user.id
        });

        await newMedia.save();
        
        await newMedia.populate('user', 'name email'); 

        res.status(201).json({ success: true, media: newMedia });
    } catch (error) {
        console.error("Error en uploadMedia:", error);
        res.status(500).json({ message: 'Error al subir multimedia' });
    }
};

//  OBTENER MIS MEDIOS (READ)
const getMyMedia = async (req, res, next) => {
    try {
        // .populate('user', 'name email') jala el nombre y correo del dueño del libro
        const media = await Media.find({ user: req.user.id })
            .populate('user', 'name email') 
            .sort({ createdAt: -1 });
            
        res.status(200).json({ success: true, media });
    } catch (error) {
        next(error);
    }
};

// ACTUALIZAR LIBRO (UPDATE)
const updateMedia = async (req, res) => {
    try {
        const { id } = req.params;
        const { title, description, pages } = req.body;

        let mediaItem = await Media.findById(id);
        if (!mediaItem) {
            return res.status(404).json({ success: false, message: 'Libro no encontrado' });
        }

        if (mediaItem.user.toString() !== req.user.id) {
            return res.status(401).json({ success: false, message: 'No tienes permiso para editar este recurso' });
        }

        mediaItem.title = title || mediaItem.title;
        mediaItem.description = description || mediaItem.description;
        mediaItem.pages = pages ? Number(pages) : mediaItem.pages;

        if (req.file) {
            const oldPath = path.join(__dirname, '../uploads', mediaItem.filename);
            if (fs.existsSync(oldPath)) {
                fs.unlinkSync(oldPath);
            }
            
            // Detecta dinámicamente si estás en local o en OCI para la nueva foto
            const baseUrl = process.env.PRODUCTION_URL || `${req.protocol}://${req.get('host')}`;
            
            mediaItem.filename = req.file.filename;
            mediaItem.url = `${baseUrl}/uploads/${req.file.filename}`;
        }

        await mediaItem.save();
        await mediaItem.populate('user', 'name email');

        res.json({
            success: true,
            message: 'Libro actualizado correctamente',
            media: mediaItem
        });

    } catch (error) {
        console.error("Error en updateMedia:", error);
        res.status(500).json({ success: false, message: 'Error interno al actualizar el libro' });
    }
};

// ELIMINAR ELEMENTO MULTIMEDIA (DELETE)
const deleteMedia = async (req, res, next) => {
    try {
        const media = await Media.findById(req.params.id);

        if (!media) {
            return res.status(404).json({ success: false, message: 'Recurso no encontrado' });
        }

        if (media.user.toString() !== req.user.id) {
            return res.status(403).json({ success: false, message: 'No tienes autorización para eliminar este recurso' });
        }

        const filePath = path.join(__dirname, '../uploads', media.filename);
        if (fs.existsSync(filePath)) {
            fs.unlinkSync(filePath);
        }

        await media.deleteOne();

        res.status(200).json({ success: true, message: 'Recurso e imagen eliminados correctamente' });
    } catch (error) {
        next(error);
    }
};

module.exports = { uploadMedia, getMyMedia, updateMedia, deleteMedia };