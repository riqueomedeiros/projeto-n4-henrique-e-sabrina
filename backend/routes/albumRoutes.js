const express = require('express');
const router = express.Router();
const controller = require('../controllers/albumController');
const auth = require('../middleware/authMiddleware');

router.use(auth);
router.post('/', controller.criar);
router.get('/', controller.listar);
router.get('/:id', controller.buscarPorId);
router.put('/:id', controller.atualizar);
router.delete('/:id', controller.excluir);

module.exports = router;
