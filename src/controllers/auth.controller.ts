import mongoose from "mongoose";
import User from '../models/user.model.js';
import { JWT_EXPIRES_IN, JWT_SECRET } from "../../config/env.js";
import jwt from 'jsonwebtoken';
import bcrypt from 'bcryptjs';
import { Request, Response, NextFunction } from 'express';

// what is req body - req.body is an object containing data from client
export const signUp = async (req: Request, res: Response, next: NextFunction) => {
    const session = await mongoose.startSession(); // sessionn for mongoose atomic operation

    try {
        const { name, email, password } = req.body;

        const existingUser = await User.findOne({ email });

        if (existingUser) {
            const error: any = new Error("user already exist");
            error.statusCode = 409;
            throw error;
        }

        const salt = await bcrypt.genSalt(10);
        const hashedPassword = await bcrypt.hash(password, salt);

        const newUser = await User.create([{ name, email, password: hashedPassword }], { session });
        const token = jwt.sign({ userId: newUser[0]._id }, JWT_SECRET as string, { expiresIn: JWT_EXPIRES_IN as string });


        await session.commitTransaction();
        session.endSession();

        res.status(201).json({
            success: true,
            message: 'User created successfully',
            data: {
                token,
                user: newUser[0]
            }
        })
    } catch (err) {
        await session.abortTransaction();
        session.endSession();
        next(err)
    }
}

export const signIn = async (req: Request, res: Response, next: NextFunction) => {
    try {
        const { email, password } = req.body;

        const user = await User.findOne({ email });

        if (!user) {
            const error: any = new Error('user not found');
            error.statusCode = 401;
            throw error;
        }

        const isPassword = await bcrypt.compare(password, user.password as string);
        if (!isPassword) {
            const error: any = new Error('invalid password ');
            error.statusCode = 401;
            throw error;
        }

        const token = jwt.sign({ userId: user._id }, JWT_SECRET as string, { expiresIn: JWT_EXPIRES_IN as string });

        res.status(200).json({
            success: true,
            message: "user sign in sucessfully",
            data: {
                user,
                token
            }
        })

    } catch (err) {
        next(err)
    }
}

export const signOut = async (req: Request, res: Response, next: NextFunction) => {
    try {
        res.status(200).json({
            success: true,
            message: "User signed out successfully"
        });
    } catch (err) {
        next(err);
    }
}