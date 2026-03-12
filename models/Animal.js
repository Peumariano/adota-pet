const mongoose = require('mongoose');

const animalSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Nome do animal é obrigatório'],
      trim: true,
    },
    description: {
      type: String,
      required: [true, 'Descrição é obrigatória'],
      trim: true,
      maxlength: [500, 'Descrição deve ter no máximo 500 caracteres'],
    },
    age: {
      type: String,
      required: [true, 'Idade é obrigatória'],
      enum: {
        values: ['filhote', 'jovem', 'adulto'],
        message: 'Idade deve ser: filhote, jovem ou adulto',
      },
    },
    imageUrl: {
      type: String,
      required: [true, 'Foto do animal é obrigatória'],
    },
    imagePublicId: {
      type: String,
      required: true,
    },
    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },

    // ─── Campos de adoção ────────────────────────────────────────
    isAdopted: {
      type: Boolean,
      default: false,
    },
    adoptedAt: {
      type: Date,
    },
    afterImageUrl: {
      type: String,
    },
    afterImagePublicId: {
      type: String,
    },
    adopteeMessage: {
      type: String,
      trim: true,
      maxlength: [300, 'Depoimento deve ter no máximo 300 caracteres'],
    },
    adopterName: {
      type: String,
      trim: true,
    },

    // ─── Engajamento ─────────────────────────────────────────────
    // Armazena fingerprints (IP+UA hash) para evitar spam sem exigir login
    likedBy: {
      type: [String],
      default: [],
      select: false, // não retorna por padrão, só o count
    },
    likesCount: {
      type: Number,
      default: 0,
    },
    adoptionClicks: {
      type: Number,
      default: 0,
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Animal', animalSchema);