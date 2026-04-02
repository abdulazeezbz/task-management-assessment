const { Task } = require('../models');

// POST /api/tasks
const createTask = async (req, res, next) => {
    try {
        const { title, description, dueDate, priority, status } = req.body;

        if (!title) {
            return res.status(400).json({ error: { message: 'Title is required' } });
        }

        const newTask = await Task.create({
            title,
            description,
            dueDate,
            priority,
            status,
            userId: req.user.id
        });

        res.status(201).json(newTask);
    } catch (error) {
        next(error);
    }
};

// GET /api/tasks
const getTasks = async (req, res, next) => {
    try {
        const { status, priority } = req.query;

        const query = { userId: req.user.id };
        if (status) query.status = status;
        if (priority) query.priority = priority;

        const tasks = await Task.findAll({ where: query });
        res.status(200).json(tasks);
    } catch (error) {
        next(error);
    }
};

// PUT /api/tasks/:id
const updateTask = async (req, res, next) => {
    try {
        const { id } = req.params;
        const { title, description, dueDate, priority, status } = req.body;

        const task = await Task.findOne({ where: { id, userId: req.user.id } });

        if (!task) {
            return res.status(404).json({ error: { message: 'Task not found or unauthorized' } });
        }

        if (title !== undefined) task.title = title;
        if (description !== undefined) task.description = description;
        if (dueDate !== undefined) task.dueDate = dueDate;
        if (priority !== undefined) task.priority = priority;
        if (status !== undefined) task.status = status;

        await task.save();

        res.status(200).json(task);
    } catch (error) {
        next(error);
    }
};

// DELETE /api/tasks/:id
const deleteTask = async (req, res, next) => {
    try {
        const { id } = req.params;

        const task = await Task.findOne({ where: { id, userId: req.user.id } });

        if (!task) {
            return res.status(404).json({ error: { message: 'Task not found or unauthorized' } });
        }

        await task.destroy();

        res.status(200).json({ message: 'Task deleted successfully' });
    } catch (error) {
        next(error);
    }
};

module.exports = {
    createTask,
    getTasks,
    updateTask,
    deleteTask
};
