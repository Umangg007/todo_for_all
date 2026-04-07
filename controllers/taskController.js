const Task = require('../models/Task');

async function getTasks(req, res) {
  const tasks = await Task.find({ userId: req.user.id }).sort({ createdAt: -1 });
  res.json(tasks);
}

async function createTask(req, res) {
  const { title, description, status } = req.body;

  if (!title) {
    return res.status(400).json({ message: 'title is required' });
  }

  const task = await Task.create({
    title,
    description: description || '',
    status: status || 'pending',
    userId: req.user.id
  });

  res.status(201).json(task);
}

async function updateTask(req, res) {
  const { id } = req.params;

  const task = await Task.findOne({ _id: id, userId: req.user.id });
  if (!task) {
    return res.status(404).json({ message: 'Task not found' });
  }

  const { title, description, status } = req.body;

  if (title !== undefined) task.title = title;
  if (description !== undefined) task.description = description;
  if (status !== undefined) task.status = status;

  await task.save();
  res.json(task);
}

async function deleteTask(req, res) {
  const { id } = req.params;

  const task = await Task.findOne({ _id: id, userId: req.user.id });
  if (!task) {
    return res.status(404).json({ message: 'Task not found' });
  }

  await task.deleteOne();
  res.json({ message: 'Task deleted' });
}

module.exports = { getTasks, createTask, updateTask, deleteTask };
