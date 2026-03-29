import express from 'express';
import { check, validationResult } from 'express-validator';
import { getTasks, getTaskById, createTask, updateTask, deleteTask, getAllTasksAdmin } from '../controllers/taskController';
import { protect } from '../middleware/authMiddleware';
import { admin } from '../middleware/roleMiddleware';

const router = express.Router();

const validateRequest = (req: express.Request, res: express.Response, next: express.NextFunction) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
        return res.status(400).json({ errors: errors.array() });
    }
    next();
};

router.route('/')
    .get(protect, getTasks)
    .post(
        protect,
        [
            check('title', 'Title is required').not().isEmpty(),
        ],
        validateRequest as any,
        createTask
    );

router.get('/all', protect, admin, getAllTasksAdmin);

router.route('/:id')
    .get(protect, getTaskById)
    .put(protect, updateTask)
    .delete(protect, deleteTask);

export default router;
