const express = require('express');
const router = express.Router();
const { getAnimals, getAdoptedAnimals, adoptAnimal, createAnimal, getMyAnimals, updateAnimal, deleteAnimal, toggleLike, registerClick } = require('../controllers/animalController');
const { protect } = require('../middleware/authMiddleware');
const { upload } = require('../config/cloudinary');

router.get('/', getAnimals);
router.get('/adopted', getAdoptedAnimals);
router.get('/my', protect, getMyAnimals);
router.post('/', protect, upload.single('image'), createAnimal);
router.patch('/:id/adopt', protect, upload.single('image'), adoptAnimal);
router.patch('/:id/like', toggleLike);
router.patch('/:id/click', registerClick);
router.put('/:id', protect, upload.single('image'), updateAnimal);
router.delete('/:id', protect, deleteAnimal);

module.exports = router;