const Animal = require('../models/Animal');
const { cloudinary } = require('../config/cloudinary');

// @desc    Listar animais disponíveis (não adotados)
// @route   GET /api/animals
// @access  Public
const getAnimals = async (req, res) => {
  try {
    const animals = await Animal.find({ isAdopted: false })
      .populate('createdBy', 'name phone')
      .sort({ createdAt: -1 });
    res.json({ success: true, count: animals.length, data: animals });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Erro ao buscar animais.' });
  }
};

// @desc    Listar animais adotados (histórias de sucesso)
// @route   GET /api/animals/adopted
// @access  Public
const getAdoptedAnimals = async (req, res) => {
  try {
    const animals = await Animal.find({ isAdopted: true, afterImageUrl: { $exists: true, $ne: '' } })
      .populate('createdBy', 'name phone')
      .sort({ adoptedAt: -1 })
      .limit(12);
    res.json({ success: true, count: animals.length, data: animals });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Erro ao buscar histórias.' });
  }
};

// @desc    Marcar animal como adotado
// @route   PATCH /api/animals/:id/adopt
// @access  Private
const adoptAnimal = async (req, res) => {
  try {
    const animal = await Animal.findById(req.params.id);
    if (!animal)
      return res.status(404).json({ success: false, message: 'Animal não encontrado.' });
    if (animal.createdBy.toString() !== req.user._id.toString())
      return res.status(403).json({ success: false, message: 'Sem permissão para atualizar este animal.' });
    if (animal.isAdopted)
      return res.status(400).json({ success: false, message: 'Este animal já foi marcado como adotado.' });
    if (!req.file)
      return res.status(400).json({ success: false, message: 'A foto depois da adoção é obrigatória.' });

    animal.isAdopted = true;
    animal.adoptedAt = new Date();
    animal.afterImageUrl = req.file.path;
    animal.afterImagePublicId = req.file.filename;
    animal.adopteeMessage = req.body.adopteeMessage || '';
    animal.adopterName = req.body.adopterName || '';

    await animal.save();
    const updated = await Animal.findById(animal._id).populate('createdBy', 'name phone');
    res.json({ success: true, message: `${animal.name} foi marcado como adotado!`, data: updated });
  } catch (err) {
    if (req.file) await cloudinary.uploader.destroy(req.file.filename).catch(() => {});
    res.status(500).json({ success: false, message: 'Erro ao marcar como adotado.' });
  }
};

// @desc    Cadastrar novo animal
// @route   POST /api/animals
// @access  Private
const createAnimal = async (req, res) => {
  try {
    const { name, description, age } = req.body;
    if (!name || !description || !age) {
      if (req.file) await cloudinary.uploader.destroy(req.file.filename);
      return res.status(400).json({ success: false, message: 'Todos os campos são obrigatórios.' });
    }
    if (!req.file)
      return res.status(400).json({ success: false, message: 'Foto do animal é obrigatória.' });

    const animal = await Animal.create({
      name, description, age,
      imageUrl: req.file.path,
      imagePublicId: req.file.filename,
      createdBy: req.user._id,
    });
    const populatedAnimal = await Animal.findById(animal._id).populate('createdBy', 'name phone');
    res.status(201).json({ success: true, message: 'Animal cadastrado com sucesso!', data: populatedAnimal });
  } catch (err) {
    if (req.file) await cloudinary.uploader.destroy(req.file.filename).catch(() => {});
    if (err.name === 'ValidationError') {
      const messages = Object.values(err.errors).map((e) => e.message);
      return res.status(400).json({ success: false, message: messages.join(', ') });
    }
    res.status(500).json({ success: false, message: 'Erro ao cadastrar animal.' });
  }
};

// @desc    Listar animais do usuário logado
// @route   GET /api/animals/my
// @access  Private
const getMyAnimals = async (req, res) => {
  try {
    const animals = await Animal.find({ createdBy: req.user._id })
      .populate('createdBy', 'name phone')
      .sort({ createdAt: -1 });
    res.json({ success: true, count: animals.length, data: animals });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Erro ao buscar seus animais.' });
  }
};

// @desc    Atualizar animal
// @route   PUT /api/animals/:id
// @access  Private
const updateAnimal = async (req, res) => {
  try {
    const animal = await Animal.findById(req.params.id);
    if (!animal)
      return res.status(404).json({ success: false, message: 'Animal não encontrado.' });
    if (animal.createdBy.toString() !== req.user._id.toString())
      return res.status(403).json({ success: false, message: 'Sem permissão para editar este animal.' });

    const { name, description, age } = req.body;
    if (name) animal.name = name;
    if (description) animal.description = description;
    if (age) animal.age = age;

    if (req.file) {
      await cloudinary.uploader.destroy(animal.imagePublicId).catch(() => {});
      animal.imageUrl = req.file.path;
      animal.imagePublicId = req.file.filename;
    }

    await animal.save();
    const updated = await Animal.findById(animal._id).populate('createdBy', 'name phone');
    res.json({ success: true, message: 'Animal atualizado com sucesso!', data: updated });
  } catch (err) {
    if (req.file) await cloudinary.uploader.destroy(req.file.filename).catch(() => {});
    if (err.name === 'ValidationError') {
      const messages = Object.values(err.errors).map((e) => e.message);
      return res.status(400).json({ success: false, message: messages.join(', ') });
    }
    res.status(500).json({ success: false, message: 'Erro ao atualizar animal.' });
  }
};

// @desc    Deletar animal
// @route   DELETE /api/animals/:id
// @access  Private
const deleteAnimal = async (req, res) => {
  try {
    const animal = await Animal.findById(req.params.id);
    if (!animal)
      return res.status(404).json({ success: false, message: 'Animal não encontrado.' });
    if (animal.createdBy.toString() !== req.user._id.toString())
      return res.status(403).json({ success: false, message: 'Sem permissão para excluir este animal.' });

    await cloudinary.uploader.destroy(animal.imagePublicId).catch(() => {});
    if (animal.afterImagePublicId)
      await cloudinary.uploader.destroy(animal.afterImagePublicId).catch(() => {});
    await animal.deleteOne();

    res.json({ success: true, message: 'Animal removido com sucesso.' });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Erro ao excluir animal.' });
  }
};

// @desc    Curtir / descurtir animal (sem login)
// @route   PATCH /api/animals/:id/like
// @access  Public
const toggleLike = async (req, res) => {
  try {
    const { fingerprint } = req.body;
    if (!fingerprint) return res.status(400).json({ success: false, message: 'Fingerprint ausente.' });

    const animal = await Animal.findById(req.params.id).select('+likedBy');
    if (!animal) return res.status(404).json({ success: false, message: 'Animal não encontrado.' });

    const already = animal.likedBy.includes(fingerprint);
    if (already) {
      animal.likedBy.pull(fingerprint);
      animal.likesCount = Math.max(0, (animal.likesCount || 1) - 1);
    } else {
      animal.likedBy.push(fingerprint);
      animal.likesCount = (animal.likesCount || 0) + 1;
    }

    await animal.save();
    res.json({ success: true, liked: !already, likesCount: animal.likesCount });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Erro ao curtir.' });
  }
};

// @desc    Registrar clique em "Quero Adotar" (sem login)
// @route   PATCH /api/animals/:id/click
// @access  Public
const registerClick = async (req, res) => {
  try {
    const animal = await Animal.findByIdAndUpdate(
      req.params.id,
      { $inc: { adoptionClicks: 1 } },
      { new: true }
    );
    if (!animal) return res.status(404).json({ success: false, message: 'Animal não encontrado.' });
    res.json({ success: true, adoptionClicks: animal.adoptionClicks });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Erro ao registrar clique.' });
  }
};

module.exports = { getAnimals, getAdoptedAnimals, adoptAnimal, createAnimal, getMyAnimals, updateAnimal, deleteAnimal, toggleLike, registerClick };