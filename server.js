require('dotenv').config();
const express = require('express');
const mongoose = require('mongoose');
const path = require('path');
const cors = require('cors');

const authRoutes = require('./routes/authRoutes');
const animalRoutes = require('./routes/animalRoutes');

const app = express();

// ─── Conexão MongoDB (reutiliza em ambiente serverless) ───────────
let isConnected = false;

async function connectDB() {
  if (isConnected && mongoose.connection.readyState === 1) return;
  await mongoose.connect(process.env.MONGODB_URI);
  isConnected = true;
  console.log('✅ MongoDB conectado');
}

// ─── Middlewares ──────────────────────────────────────────────────
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Garante conexão com DB antes de qualquer rota da API
app.use('/api', async (req, res, next) => {
  try {
    await connectDB();
    next();
  } catch (err) {
    console.error('❌ MongoDB:', err.message);
    res.status(500).json({ success: false, message: 'Erro de conexão com o banco de dados.' });
  }
});

// ─── Rotas da API ─────────────────────────────────────────────────
app.use('/api/auth', authRoutes);
app.use('/api/animals', animalRoutes);

// ─── Arquivos estáticos ───────────────────────────────────────────
app.use(express.static(path.join(__dirname, 'public')));

// ─── Rotas das Views ──────────────────────────────────────────────
app.get('/', (req, res) => res.sendFile(path.join(__dirname, 'views', 'index.html')));
app.get('/login', (req, res) => res.sendFile(path.join(__dirname, 'views', 'login.html')));
app.get('/register', (req, res) => res.sendFile(path.join(__dirname, 'views', 'register.html')));
app.get('/cadastrar-animal', (req, res) => res.sendFile(path.join(__dirname, 'views', 'cadastrar-animal.html')));
app.get('/meus-animais', (req, res) => res.sendFile(path.join(__dirname, 'views', 'meus-animais.html')));

// ─── Inicialização local (não roda na Vercel) ─────────────────────
if (!process.env.VERCEL) {
  connectDB()
    .then(() => {
      const PORT = process.env.PORT || 3000;
      app.listen(PORT, () => console.log(`🚀 http://localhost:${PORT}`));
    })
    .catch((err) => { console.error(err); process.exit(1); });
}

// OBRIGATÓRIO para a Vercel
module.exports = app;