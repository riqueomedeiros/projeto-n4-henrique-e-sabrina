const mongoose = require('mongoose');

const albumSchema = new mongoose.Schema({
  titulo: { type: String, required: true, trim: true },
  artista: { type: String, required: true, trim: true },
  genero: { type: String, required: true, trim: true },
  anoLancamento: { type: Number, required: true },
  nota: { type: Number, required: true, min: 1, max: 5 },
  resenha: { type: String, default: '' },
  usuarioId: { type: mongoose.Schema.Types.ObjectId, ref: 'Usuario', required: true }
});

module.exports = mongoose.model('Album', albumSchema);
