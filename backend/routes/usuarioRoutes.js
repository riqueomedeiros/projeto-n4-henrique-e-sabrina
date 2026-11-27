const express = require('express');
const router = express.Router();
const controller = require('../controllers/usuarioController');
const auth = require('../middleware/authMiddleware');

router.post('/registrar', controller.registrar);
router.post('/login', controller.login);
router.get('/', auth, controller.listar);
router.patch('/:id/aprovar', auth, controller.aprovar);

module.exports = router;
