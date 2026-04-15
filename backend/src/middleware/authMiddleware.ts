import jwt from 'jsonwebtoken';
import { Request, Response, NextFunction } from 'express';
import User from '../models/User';

export const protect = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    let token;

    if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
        try {
            token = req.headers.authorization.split(' ')[1];
            const decoded: any = jwt.verify(token, process.env.JWT_SECRET || 'secret');
            const user = await User.findById(decoded.id).select('-password');
            if (!user) {
                res.status(401).json({ success: false, message: 'Not authorized, user not found' });
                return;
            }
            (req as any).user = user;
            next();
        } catch (error) {
            res.status(401).json({ success: false, message: 'Not authorized, token invalid or expired' });
        }
    } else {
        res.status(401).json({ success: false, message: 'Not authorized, no token provided' });
    }
};
