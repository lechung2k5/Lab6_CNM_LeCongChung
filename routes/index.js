const express = require('express');
const router = express.Router();
const upload = require('../middleware/upload');
const Controller = require('../controllers/index');

router.get('/', Controller.getAll);

router.get('/add', Controller.addForm);
router.post('/add', upload, Controller.post);

router.get('/detail/:id', Controller.getOne);

router.get('/edit/:id', Controller.getEditForm);
router.post('/edit/:id', upload, Controller.put); // Sử dụng theo form HTML method = POST

router.post('/delete/:id', Controller.delete); // HTML forms usually only do GET or POST

module.exports = router;
