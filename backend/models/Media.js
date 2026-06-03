const mongoose = require('mongoose');

const MediaSchema = new mongoose.Schema({
    title: { type: String, required: true },
    description: { type: String, required: true }, 
    pages: { type: Number, required: true },       
    filename: { type: String, required: true },
    url: { type: String, required: true },
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true }
}, { timestamps: true });

module.exports = mongoose.model('Media', MediaSchema);