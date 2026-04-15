import { Request, Response } from 'express';
import Task from '../models/Task';

// GET /api/v1/tasks?page=1&limit=10
export const getTasks = async (req: Request, res: Response): Promise<void> => {
    try {
        const page = parseInt(req.query.page as string) || 1;
        const limit = parseInt(req.query.limit as string) || 10;
        const skip = (page - 1) * limit;

        const total = await Task.countDocuments({ user: (req as any).user._id });
        const tasks = await Task.find({ user: (req as any).user._id })
            .sort({ createdAt: -1 })
            .skip(skip)
            .limit(limit);

        res.json({
            success: true,
            count: tasks.length,
            page,
            totalPages: Math.ceil(total / limit),
            total,
            data: tasks,
        });
    } catch (error: any) {
        res.status(500).json({ success: false, message: error.message });
    }
};

// GET /api/v1/tasks/:id
export const getTaskById = async (req: Request, res: Response): Promise<void> => {
    try {
        const task = await Task.findById(req.params.id);
        if (!task) {
            res.status(404).json({ success: false, message: 'Task not found' });
            return;
        }
        if (task.user.toString() !== (req as any).user._id.toString() && (req as any).user.role !== 'admin') {
            res.status(403).json({ success: false, message: 'Not authorized' });
            return;
        }
        res.json({ success: true, data: task });
    } catch (error: any) {
        res.status(500).json({ success: false, message: error.message });
    }
};

// POST /api/v1/tasks
export const createTask = async (req: Request, res: Response): Promise<void> => {
    const { title, description, status } = req.body;
    try {
        const task = new Task({
            title,
            description,
            status,
            user: (req as any).user._id,
        });
        const createdTask = await task.save();
        res.status(201).json({ success: true, data: createdTask });
    } catch (error: any) {
        res.status(500).json({ success: false, message: error.message });
    }
};

// PUT /api/v1/tasks/:id
export const updateTask = async (req: Request, res: Response): Promise<void> => {
    try {
        const task = await Task.findById(req.params.id);
        if (!task) {
            res.status(404).json({ success: false, message: 'Task not found' });
            return;
        }
        if (task.user.toString() !== (req as any).user._id.toString() && (req as any).user.role !== 'admin') {
            res.status(403).json({ success: false, message: 'Not authorized' });
            return;
        }

        task.title = req.body.title || task.title;
        task.description = req.body.description ?? task.description;
        task.status = req.body.status || task.status;

        const updatedTask = await task.save();
        res.json({ success: true, data: updatedTask });
    } catch (error: any) {
        res.status(500).json({ success: false, message: error.message });
    }
};

// DELETE /api/v1/tasks/:id
export const deleteTask = async (req: Request, res: Response): Promise<void> => {
    try {
        const task = await Task.findById(req.params.id);
        if (!task) {
            res.status(404).json({ success: false, message: 'Task not found' });
            return;
        }
        if (task.user.toString() !== (req as any).user._id.toString() && (req as any).user.role !== 'admin') {
            res.status(403).json({ success: false, message: 'Not authorized' });
            return;
        }

        await task.deleteOne();
        res.json({ success: true, message: 'Task removed' });
    } catch (error: any) {
        res.status(500).json({ success: false, message: error.message });
    }
};

// GET /api/v1/tasks/all  (Admin only)
export const getAllTasksAdmin = async (req: Request, res: Response): Promise<void> => {
    try {
        const tasks = await Task.find({}).populate('user', 'name email');
        res.json({ success: true, count: tasks.length, data: tasks });
    } catch (error: any) {
        res.status(500).json({ success: false, message: error.message });
    }
};
