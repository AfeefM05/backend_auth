import { Request, Response } from 'express';
import Task from '../models/Task';

export const getTasks = async (req: Request, res: Response): Promise<void> => {
    try {
        const page = parseInt(req.query.page as string) || 1;
        const limit = parseInt(req.query.limit as string) || 10;
        const skip = (page - 1) * limit;

        const tasks = await Task.find({ user: (req as any).user._id })
            .skip(skip)
            .limit(limit);

        res.json({ success: true, count: tasks.length, page, data: tasks });
    } catch (error: any) {
        res.status(500).json({ success: false, message: error.message });
    }
};

export const getTaskById = async (req: Request, res: Response): Promise<void> => {
    try {
        const task = await Task.findById(req.params.id);
        if (!task) {
            res.status(404).json({ message: 'Task not found' });
            return;
        }
        if (task.user.toString() !== (req as any).user._id.toString() && (req as any).user.role !== 'admin') {
            res.status(401).json({ message: 'Not authorized' });
            return;
        }
        res.json(task);
    } catch (error: any) {
        res.status(500).json({ message: error.message });
    }
};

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
        res.status(201).json(createdTask);
    } catch (error: any) {
        res.status(500).json({ message: error.message });
    }
};

export const updateTask = async (req: Request, res: Response): Promise<void> => {
    try {
        const task = await Task.findById(req.params.id);
        if (!task) {
            res.status(404).json({ message: 'Task not found' });
            return;
        }
        if (task.user.toString() !== (req as any).user._id.toString() && (req as any).user.role !== 'admin') {
            res.status(401).json({ message: 'Not authorized' });
            return;
        }

        task.title = req.body.title || task.title;
        task.description = req.body.description || task.description;
        task.status = req.body.status || task.status;

        const updatedTask = await task.save();
        res.json(updatedTask);
    } catch (error: any) {
        res.status(500).json({ message: error.message });
    }
};

export const deleteTask = async (req: Request, res: Response): Promise<void> => {
    try {
        const task = await Task.findById(req.params.id);
        if (!task) {
            res.status(404).json({ message: 'Task not found' });
            return;
        }
        if (task.user.toString() !== (req as any).user._id.toString() && (req as any).user.role !== 'admin') {
            res.status(401).json({ message: 'Not authorized' });
            return;
        }

        await task.deleteOne();
        res.json({ message: 'Task removed' });
    } catch (error: any) {
        res.status(500).json({ message: error.message });
    }
};

export const getAllTasksAdmin = async (req: Request, res: Response): Promise<void> => {
    try {
        const tasks = await Task.find({}).populate('user', 'id name email');
        res.json(tasks);
    } catch (error: any) {
        res.status(500).json({ message: error.message });
    }
};
