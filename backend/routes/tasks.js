const express = require('express');
const mongoose = require('mongoose');
const Task = require('../models/Task');

const router = express.Router();

// GET /api/tasks?status=pending&search=study
router.get('/', async (req, res, next) => {
  try {
    const filter = {};
    if (req.query.status === 'pending') filter.completed = false;
    if (req.query.status === 'completed') filter.completed = true;
    if (req.query.search) filter.title = { $regex: req.query.search, $options: 'i' };
    const tasks = await Task.find(filter).sort({ createdAt: -1 });
    res.json({ success: true, count: tasks.length, data: tasks });
  } catch (error) { next(error); }
});

// POST /api/tasks
router.post('/', async (req, res, next) => {
  try {
    const { title, description, priority, dueDate } = req.body;
    if (!title || !title.trim()) return res.status(400).json({ success: false, message: 'Task title is required.' });
    const task = await Task.create({ title, description, priority, dueDate: dueDate || null });
    res.status(201).json({ success: true, data: task });
  } catch (error) { next(error); }
});

// PATCH /api/tasks/:id
router.patch('/:id', async (req, res, next) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) return res.status(400).json({ success: false, message: 'Invalid task ID.' });
    const allowed = ['title', 'description', 'priority', 'dueDate', 'completed'];
    const updates = {};
    for (const key of allowed) if (req.body[key] !== undefined) updates[key] = req.body[key];
    if (updates.title !== undefined && !String(updates.title).trim()) return res.status(400).json({ success: false, message: 'Task title cannot be empty.' });
    if (updates.title !== undefined) updates.title = String(updates.title).trim();
    const task = await Task.findByIdAndUpdate(req.params.id, updates, { new: true, runValidators: true });
    if (!task) return res.status(404).json({ success: false, message: 'Task not found.' });
    res.json({ success: true, data: task });
  } catch (error) { next(error); }
});

// DELETE /api/tasks/:id
router.delete('/:id', async (req, res, next) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) return res.status(400).json({ success: false, message: 'Invalid task ID.' });
    const task = await Task.findByIdAndDelete(req.params.id);
    if (!task) return res.status(404).json({ success: false, message: 'Task not found.' });
    res.json({ success: true, message: 'Task deleted successfully.' });
  } catch (error) { next(error); }
});

module.exports = router;
