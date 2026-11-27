const mongoose = require('mongoose');

const usuarioSchema = new mongoose.Schema({
  nome: { type: String, required: true, trim: true },
  email: { type: String, required: true, unique: true, trim: true, lowercase: true },
  senhaHash: { type: String, required: true },
  role: { type: String, enum: ['admin', 'usuario'], default: 'usuario' },
  aprovado: { type: Boolean, default: false }
});

module.exports = mongoose.model('Usuario', usuarioSchema);
