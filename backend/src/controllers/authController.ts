import { Request, Response } from 'express';
import User from '../models/User';
import jwt from 'jsonwebtoken';
import { OAuth2Client } from 'google-auth-library';

const generateToken = (id: string) => {
    return jwt.sign({ id }, process.env.JWT_SECRET || 'secret', {
        expiresIn: '30d',
    });
};

const client = new OAuth2Client(process.env.GOOGLE_CLIENT_ID);

// POST /api/v1/auth/register
export const registerUser = async (req: Request, res: Response): Promise<void> => {
    const { name, email, password, role } = req.body;
    try {
        const userExists = await User.findOne({ email });

        if (userExists) {
            res.status(400).json({ success: false, message: 'User already exists' });
            return;
        }

        const user = await User.create({
            name,
            email,
            password,
            provider: 'local',
            role: role || 'user',
        });

        if (user) {
            res.status(201).json({
                success: true,
                _id: user._id,
                name: user.name,
                email: user.email,
                role: user.role,
                token: generateToken((user._id as any).toString()),
            });
        } else {
            res.status(400).json({ success: false, message: 'Invalid user data' });
        }
    } catch (error: any) {
        res.status(500).json({ success: false, message: error.message });
    }
};

// POST /api/v1/auth/login
export const loginUser = async (req: Request, res: Response): Promise<void> => {
    const { email, password } = req.body;
    try {
        const user: any = await User.findOne({ email });

        if (user && user.provider === 'google') {
            res.status(400).json({ success: false, message: 'This account uses Google sign-in. Please login with Google.' });
            return;
        }

        if (user && (await user.matchPassword(password))) {
            res.json({
                success: true,
                _id: user._id,
                name: user.name,
                email: user.email,
                role: user.role,
                token: generateToken(user._id.toString()),
            });
        } else {
            res.status(401).json({ success: false, message: 'Invalid email or password' });
        }
    } catch (error: any) {
        res.status(500).json({ success: false, message: error.message });
    }
};

// GET /api/v1/auth/profile
export const getProfile = async (req: Request, res: Response): Promise<void> => {
    try {
        const user = await User.findById((req as any).user._id).select('-password');
        if (user) {
            res.json({
                success: true,
                _id: user._id,
                name: user.name,
                email: user.email,
                role: user.role,
            });
        } else {
            res.status(404).json({ success: false, message: 'User not found' });
        }
    } catch (error: any) {
        res.status(500).json({ success: false, message: error.message });
    }
};

// POST /api/v1/auth/google
export const googleLogin = async (req: Request, res: Response): Promise<void> => {
    const { credential } = req.body;
    try {
        const ticket = await client.verifyIdToken({
            idToken: credential,
            audience: process.env.GOOGLE_CLIENT_ID,
        });
        const payload = ticket.getPayload();
        if (!payload) {
            res.status(400).json({ success: false, message: 'Invalid Google Token' });
            return;
        }

        let user: any = await User.findOne({ email: payload.email });
        if (!user) {
            user = await User.create({
                name: payload.name,
                email: payload.email,
                googleId: payload.sub,
                provider: 'google',
                role: 'user',
            });
        } else if (user.provider === 'local') {
            res.status(400).json({ success: false, message: 'Email registered using password. Please log in normally.' });
            return;
        }

        res.json({
            success: true,
            _id: user._id,
            name: user.name,
            email: user.email,
            role: user.role,
            token: generateToken(user._id.toString()),
        });
    } catch (error: any) {
        res.status(500).json({ success: false, message: error.message });
    }
};
