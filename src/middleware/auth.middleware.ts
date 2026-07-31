import jwt from 'jsonwebtoken';
import { Request, Response, NextFunction } from 'express';
import { JWT_SECRET } from '../../config/env.js';
import User from '../models/user.model.js';

export interface AuthRequest extends Request {
    user?: any; // Replace with proper User type if needed
}

const authorize = async (req: AuthRequest, res: Response, next: NextFunction): Promise<any> => {

    try {
        let token;
        if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
            token = req.headers.authorization.split(' ')[1];
        }

        if (!token) return res.status(401).json({ message: 'unauthorized' });
        const decoded = jwt.verify(token, JWT_SECRET as string) as jwt.JwtPayload;

        const user = await User.findById(decoded.userId);
        if (!user) return res.status(401).json({ message: 'unauthorized' });

        req.user = user;

        next()

    } catch (err: any) {
        res.status(401).json({ message: 'Unauthorized', error: err.message });
    }
}

export default authorize;