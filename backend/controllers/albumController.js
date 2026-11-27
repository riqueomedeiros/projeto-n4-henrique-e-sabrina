const Album = require('../models/Album');

exports.criar = async (req, res) => {
  const { titulo, artista, genero, anoLancamento, nota, resenha } = req.body;
  try {
    const album = await Album.create({
      titulo, artista, genero, anoLancamento, nota, resenha, usuarioId: req.usuarioId
    });
    res.status(201).json({ mensagem: 'Álbum criado', album });
  } catch (err) {
    res.status(err.name === 'ValidationError' ? 400 : 500).json({ mensagem: 'Erro ao criar álbum' });
  }
};

exports.listar = async (req, res) => {
  try {
    const albuns = await Album.find({ usuarioId: req.usuarioId }).lean();
    res.json(albuns);
  } catch (err) {
    res.status(500).json({ mensagem: 'Erro ao listar álbuns' });
  }
};

exports.buscarPorId = async (req, res) => {
  try {
    const album = await Album.findOne({ _id: req.params.id, usuarioId: req.usuarioId });
    if (!album) return res.status(404).json({ mensagem: 'Álbum não encontrado' });
    res.json(album);
  } catch (err) {
    res.status(err.name === 'CastError' ? 400 : 500).json({ mensagem: 'Erro ao buscar álbum' });
  }
};

exports.atualizar = async (req, res) => {
  const { titulo, artista, genero, anoLancamento, nota, resenha } = req.body;
  try {
    const album = await Album.findOneAndUpdate(
      { _id: req.params.id, usuarioId: req.usuarioId },
      { titulo, artista, genero, anoLancamento, nota, resenha },
      { new: true, runValidators: true }
    );
    if (!album) return res.status(404).json({ mensagem: 'Álbum não encontrado' });
    res.json({ mensagem: 'Álbum atualizado', album });
  } catch (err) {
    const status = ['CastError', 'ValidationError'].includes(err.name) ? 400 : 500;
    res.status(status).json({ mensagem: 'Erro ao atualizar álbum' });
  }
};

exports.excluir = async (req, res) => {
  try {
    const album = await Album.findOneAndDelete({ _id: req.params.id, usuarioId: req.usuarioId });
    if (!album) return res.status(404).json({ mensagem: 'Álbum não encontrado' });
    res.json({ mensagem: 'Álbum excluído' });
  } catch (err) {
    res.status(err.name === 'CastError' ? 400 : 500).json({ mensagem: 'Erro ao excluir álbum' });
  }
};
