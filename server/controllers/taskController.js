import Task from '../models/Task.js';

// @desc    Get tasks
// @route   GET /api/tasks
// @access  Private
export const getTasks = async (req, res) => {
  try {
    let tasks;
    if (req.user.role === 'Admin') {
      tasks = await Task.find().populate('assignedTo', 'name').populate('projectId', 'name');
    } else {
      // Member only sees their assigned tasks
      tasks = await Task.find({ assignedTo: req.user._id }).populate('assignedTo', 'name').populate('projectId', 'name');
    }
    res.json(tasks);
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
};

// @desc    Create a task
// @route   POST /api/tasks
// @access  Private/Admin
export const createTask = async (req, res) => {
  const { title, description, projectId, assignedTo, dueDate } = req.body;

  try {
    const task = new Task({
      title,
      description,
      projectId,
      assignedTo,
      dueDate,
    });

    const createdTask = await task.save();
    res.status(201).json(createdTask);
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
};

// @desc    Update a task (Admin can update all, Member can only update status)
// @route   PUT /api/tasks/:id
// @access  Private
export const updateTask = async (req, res) => {
  const { title, description, projectId, assignedTo, status, dueDate } = req.body;

  try {
    const task = await Task.findById(req.params.id);

    if (!task) {
      return res.status(404).json({ message: 'Task not found' });
    }

    // Member restriction: can only update status
    if (req.user.role === 'Member') {
      if (task.assignedTo.toString() !== req.user._id.toString()) {
        return res.status(403).json({ message: 'Not authorized to update this task' });
      }
      task.status = status || task.status;
    } else {
      // Admin can update everything
      task.title = title || task.title;
      task.description = description || task.description;
      task.projectId = projectId || task.projectId;
      task.assignedTo = assignedTo || task.assignedTo;
      task.status = status || task.status;
      task.dueDate = dueDate || task.dueDate;
    }

    const updatedTask = await task.save();
    res.json(updatedTask);
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
};

// @desc    Delete a task
// @route   DELETE /api/tasks/:id
// @access  Private/Admin
export const deleteTask = async (req, res) => {
  try {
    const task = await Task.findById(req.params.id);

    if (task) {
      await task.deleteOne();
      res.json({ message: 'Task removed' });
    } else {
      res.status(404).json({ message: 'Task not found' });
    }
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
};
