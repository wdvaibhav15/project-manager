const express = require('express');
const router = express.Router();
const auth = require('../middleware/authMiddleware');
const Project = require('../models/Project');

router.post('/', auth, async (req, res) => {
  try {
    const newProject = new Project({
      name: req.body.name,
      description: req.body.description,
      owner: req.user.id,
      members: [req.user.id]
    });
    const project = await newProject.save();
    res.json(project);
  } catch (err) {
    res.status(500).send('Server Error');
  }
});

router.get('/', auth, async (req, res) => {
  try {
    const projects = await Project.find({ members: req.user.id }).populate('owner', 'name email');
    res.json(projects);
  } catch (err) {
    res.status(500).send('Server Error');
  }
});

module.exports = router;