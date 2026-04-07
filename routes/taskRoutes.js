const express = require('express');
const { protect } = require('../middleware/authMiddleware');
const { getTasks, createTask, updateTask, deleteTask } = require('../controllers/taskController');

const router = express.Router();

router.use(protect);

router.get('/', (req, res, next) => {
  getTasks(req, res).catch(next);
});

router.post('/', (req, res, next) => {
  createTask(req, res).catch(next);
});

router.put('/:id', (req, res, next) => {
  updateTask(req, res).catch(next);
});

router.delete('/:id', (req, res, next) => {
  deleteTask(req, res).catch(next);
});

module.exports = router;
