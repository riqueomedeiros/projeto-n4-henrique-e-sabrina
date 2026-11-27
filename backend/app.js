const express = require('express');
const cors = require('cors');
const usuarioRoutes = require('./routes/usuarioRoutes');
const albumRoutes = require('./routes/albumRoutes');

const app = express();
app.use(cors());
app.use(express.json());

app.get('/', (req, res) => res.json({ mensagem: 'API SoundRate funcionando' }));
app.use('/usuarios', usuarioRoutes);
app.use('/albuns', albumRoutes);

module.exports = app;
