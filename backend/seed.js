const Usuario = require('./models/Usuario');
const Album = require('./models/Album');
const bcrypt = require('bcryptjs');

module.exports = async () => {
  if (await Usuario.countDocuments() > 0) return;

  const senhaHash = await bcrypt.hash('123456', 10);
  const usuarios = await Usuario.create([
    { nome: 'Administrador', email: 'admin@teste.com', senhaHash, role: 'admin', aprovado: true },
    { nome: 'Usuário Teste', email: 'usuario@teste.com', senhaHash, role: 'usuario', aprovado: true },
    { nome: 'Usuário Pendente', email: 'pendente@teste.com', senhaHash, role: 'usuario', aprovado: false }
  ]);

  await Album.create([
    { titulo: 'Thriller', artista: 'Michael Jackson', genero: 'Pop', anoLancamento: 1982, nota: 5, resenha: 'Um clássico do pop.', usuarioId: usuarios[1]._id },
    { titulo: 'Discovery', artista: 'Daft Punk', genero: 'Eletrônica', anoLancamento: 2001, nota: 5, resenha: 'Ótima produção musical.', usuarioId: usuarios[1]._id },
    { titulo: 'Rumours', artista: 'Fleetwood Mac', genero: 'Rock', anoLancamento: 1977, nota: 4, resenha: 'Melodias marcantes.', usuarioId: usuarios[1]._id }
  ]);
  console.log('Dados de teste criados.');
};
