import { workflowClient } from '../../config/upstash.js';
import subscription from '../models/subscription.model.js';
import { APP_URL } from '../../config/env.js';
import { Request, Response, NextFunction } from 'express';
import { AuthRequest } from '../middleware/auth.middleware.js';

export const createSubscription = async (req: AuthRequest, res: Response, next: NextFunction) => {
    try {
        const newSubscription = await subscription.create({
            ...req.body,
            user: req.user._id
        });

        await workflowClient.trigger({
            url: `${APP_URL}/api/v1/workflow/subscription/reminder`,
            body: {
                subscriptionId: newSubscription.id
            },
            headers: {
                'content-type': 'application/json',
            },
            retries: 0,
        });

        res.status(201).json({ success: true, data: newSubscription });
    } catch (err) {
        next(err);
    }
}

export const getUserSubscription = async (req: AuthRequest, res: Response, next: NextFunction) => {
    try {
        if (req.user.id !== req.params.id) {
            const err: any = new Error("Not authorized");
            err.statusCode = 401;
            throw err;
        }
        const subscriptions = await subscription.find({ user: req.params.id });

        if (!subscriptions) {
            const err: any = new Error('No subscriptions found!');
            err.statusCode = 404;
            throw err;
        }
        res.status(200).json({ success: true, data: subscriptions });
    } catch (err) {
        next(err);
    }
}

export const getAllSubscription = async (req: Request, res: Response, next: NextFunction) => {
    try {
        const subscriptions = await subscription.find();

        if (!subscriptions || subscriptions.length === 0) {
            const err: any = new Error('No subscriptions found!');
            err.statusCode = 404;
            throw err;
        }

        res.status(200).json({ success: true, data: subscriptions });
    } catch (err) {
        next(err);
    }
}

export const getSubscription = async (req: Request, res: Response, next: NextFunction) => {
    try {
        const { id } = req.params;
        const subscripiton = await subscription.findById(id);

        if (!subscripiton) {
            const err: any = new Error('No subscription found!');
            err.statusCode = 404;
            throw err;
        }

        res.status(200).json({ success: true, data: subscripiton });
    } catch (err) {
        next(err);
    }
}

export const updateSubscription = async (req: Request, res: Response, next: NextFunction) => {
    try {
        const { id } = req.params;
        const { name, price, currency, category, frequency, status, startDate, endDate, paymentMethod } = req.body;

        const subscriptionInstance = await subscription.findById(id);
        
        if (!subscriptionInstance) {
            const err: any = new Error('No subscription found!');
            err.statusCode = 404;
            throw err;
        }

        subscriptionInstance.name = name || subscriptionInstance.name;
        subscriptionInstance.price = price || subscriptionInstance.price;
        subscriptionInstance.status = status || subscriptionInstance.status;
        subscriptionInstance.startDate = startDate || subscriptionInstance.startDate;
        subscriptionInstance.endDate = endDate || subscriptionInstance.endDate;
        subscriptionInstance.currency = currency || subscriptionInstance.currency;
        subscriptionInstance.category = category || subscriptionInstance.category;
        subscriptionInstance.frequency = frequency || subscriptionInstance.frequency;
        subscriptionInstance.paymentMethod = paymentMethod || subscriptionInstance.paymentMethod;

        await subscriptionInstance.save();

        res.status(200).json({
            success: true,
            data: "subscription updated successfully"
        });
    } catch (err) {
        next(err);
    }
}

export const removeSubscription = async (req: Request, res: Response, next: NextFunction) => {
    try {
        const { id } = req.params;

        await subscription.findByIdAndDelete(id);

        res.status(200).json({ success: true, data: 'successfully subscription deleted' });
    } catch (err) {
        next(err);
    }
}

export const cancelSubscription = async (req: Request, res: Response, next: NextFunction) => {
    try {
        const { id } = req.params;

        await subscription.findByIdAndUpdate(id, { status: 'canceled' });

        res.status(200).json({ success: true, data: 'successfully subscription canceled' });
    } catch (err) {
        next(err);
    }
}

export const renewalSubscriptions = async (req: Request, res: Response, next: NextFunction) => {
    try {
        const date = new Date();
        const renewDate = new Date(date);
        renewDate.setDate(date.getDate() - 6);

        const subscriptions = await subscription.find({ endDate: { $gt: renewDate } });

        res.status(200).json({ success: true, data: subscriptions });
    } catch (err) {
        next(err);
    }
}

