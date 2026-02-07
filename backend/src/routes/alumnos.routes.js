const express = require('express');
const router = express.Router();
const alumnosController = require('../controllers/alumnos.controller');
const authMiddleware = require('../middlewares/auth.middleware');

router.post('/', alumnosController.registrarAlumno);
router.get('/', authMiddleware.authenticate, authMiddleware.authorizeAdmin, alumnosController.obtenerAlumnos);
router.get('/:id', authMiddleware.authenticate, alumnosController.obtenerAlumnoPorId);

module.exports = router;