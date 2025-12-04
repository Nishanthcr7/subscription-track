import { workflowClient } from '../../config/upstach.js';
import subscription from '../models/subscription.model.js';
import { APP_URL } from '../../config/env.js'

export const createSubscription = async (req, res, res) => {
    try {
        const subscription = await subscription.create({
            ...req.body,
            user: req.user._id
        });

        await workflowClient.trigger({
            URL: `${APP_URL}`,
            body: {
                subscriptionId: subscription.id
            },
            headers: {
                'content-type': 'application/json',
            },
            retries: 0,
        })

        res.status(201).json({ success: true, data: 'subscription is created successfully' });
    } catch (err) {
        next(err)
    }
}

export const getUserSubscription = async () => {
    try {
        if (req.user.id !== req.params.id) {
            throw Error("Not authorized ")
        }
        const subscriptions = await subscription.find({ user: req.params.id })

        if (!subscriptions) {
            throw Error('No subscriptions found!')
        }
        res.status(201).json({ success: true, data: subscriptions })
    } catch (err) {
        next(err)
    }
}

export const getAllSubscription = async () => {
    try {

        const subscriptions = await subscription.find();

        if (subscriptions) throw Error('No subscripitons found!');

        res.status(200).json({ success: true, data: subscriptions })
    } catch (err) {
        next(err)
    }
}

export const getSubscription = async (req) => {
    try {
        const { id } = req.params
        const subscripiton = await subscription.findOne({ _id: id });

        if (subscripiton) throw Error('No subscripton found!');

        res.status(200).json({ success: true, data: subscripiton })
    } catch (err) {
        throw err;
    }
}

export const updateSubscription = async () => {
    try {
        const { id, name, price, currency, category, frequency, status, startDate, endDate } = req.body

        const subscriptionInstance = await subscription.findOne({ _id: id });

        subscriptionInstance.name = name;
        subscriptionInstance.price = price;
        subscriptionInstance.status = status;
        subscriptionInstance.startDate = startDate;
        subscriptionInstance.endDate = endDate;
        subscriptionInstance.currency = currency;
        subscriptionInstance.category = category;
        subscriptionInstance.frequency = frequency;

        await subscription.save(subscriptionInstance);

        res.status(200).json({
            success: true,
            data: "subscription updated successfully"
        })
    } catch (err) {
        throw err
    }
}

export const removeSubscription = async () => {
    try {
        const { id } = req.params

        await subscription.deleteOne({ _id: id });

        res.status(200).json({ success: true, data: 'successfully subscription deleted' })
    } catch (err) {
        throw err
    }
}

export const cancelSubscription = async () => {
    try {
        const { id } = req.params

        await subscription.updateOne({ _id: id, status: 'canceled' });

        res.status(200).json({ success: true, data: 'successfully subscription canceled' })
    } catch (err) {
        throw err
    }
}

export const renewalSubscriptions = async () => {
    try {

        const date = new Date();
        const renewDate = date.getDate() - 6

        const subscriptions = await subscription.findWhere({ endDate: { $gt: renewDate } });

        res.status(200).json({ success: true, data: 'successfully subscription deleted' })
    } catch (err) {
        throw err
    }
}

