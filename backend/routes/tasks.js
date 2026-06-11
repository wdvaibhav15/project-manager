const express = require('express');
const router = express.Router();
const auth = require('../middleware/authMiddleware');
const Task = require('../models/Task');
const Comment = require('../models/Comment');

// Create Task
router.post('/', auth, async (req, res) => {
  try {
    const newTask = new Task({
      project: req.body.projectId,
      title: req.body.title,
      description: req.body.description,
      status: req.body.status || 'To Do'
    });
    const task = await newTask.save();
    
    // Emit real-time creation event via Socket Global Context
    req.io.to(req.body.projectId).emit('taskCreated', task);
    res.json(task);
  } catch (err) {
    res.status(500).send('Server Error');
  }
});

// Get Project Tasks
router.get('/:projectId', auth, async (req, res) => {
  try {
    const tasks = await Task.find({ project: req.params.projectId }).populate('assignedTo', 'name');
    res.json(tasks);
  } catch (err) {
    res.status(500).send('Server Error');
  }
});

// Update Task Status
router.put('/:id', auth, async (req, res) => {
  try {
    let task = await Task.findById(req.params.id);
    if (!task) return res.status(404).json({ msg: 'Task not found' });

    task.status = req.body.status || task.status;
    await task.save();

    req.io.to(task.project.toString()).emit('taskUpdated', task);
    res.json(task);
  } catch (err) {
    res.status(500).send('Server Error');
  }
});

// Add Comment
router.post('/:taskId/comments', auth, async (req, res) => {
  try {
    const newComment = new Comment({
      task: req.params.taskId,
      user: req.user.id,
      text: req.body.text
    });
    let comment = await newComment.save();
    comment = await comment.populate('user', 'name');

    const task = await Task.findById(req.params.taskId);
    req.io.to(task.project.toString()).emit('commentAdded', comment);
    
    res.json(comment);
  } catch (err) {
    res.status(500).send('Server Error');
  }
});

// Get Task Comments
router.get('/:taskId/comments', auth, async (req, res) => {
  try {
    const comments = await Comment.find({ task: req.params.taskId }).populate('user', 'name');
    res.json(comments);
  } catch (err) {
    res.status(500).send('Server Error');
  }
});

module.exports = router;