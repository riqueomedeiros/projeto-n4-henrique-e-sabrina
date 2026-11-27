require('dotenv').config({ path: require('path').join(__dirname, '.env') });

const mongoose = require('mongoose');
const app = require('./app');
const seed = require('./seed');

async function iniciar() {
  try {
    if (!process.env.MONGO_URI || !process.env.JWT_SECRET) {
      throw new Error('Configure MONGO_URI e JWT_SECRET no arquivo .env');
    }
    await mongoose.connect(process.env.MONGO_URI);
    console.log('MongoDB conectado');
    await seed();
    const port = process.env.PORT || 3000;
    app.listen(port, '0.0.0.0', () => console.log('Servidor na porta ' + port));
  } catch (err) {
    console.error('Erro ao iniciar:', err.message);
    process.exit(1);
  }
}

iniciar();
