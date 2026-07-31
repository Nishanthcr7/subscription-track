import { serve } from '@upstash/workflow/express';
import dayjs from 'dayjs';
import subscription from '../models/subscription.model.js';
import { ISubscription } from '../models/subscription.model.js';

const remider = [30, 7, 1];

export const sendReminder = serve(async (context) => {
    const { subscriptionId } = context.requestPayload as { subscriptionId: string };
    const sub = await fetchSubscription(context, subscriptionId);

    if (!sub || sub.status !== 'active') {
        return;
    }
    const renewal = dayjs(sub.endDate);

    if (renewal.isBefore(dayjs())) {
        console.log('renewal date is passed');
        return;
    }

    for (const daysBefore of remider) {
        const reminderDate = renewal.subtract(daysBefore, 'day');
        if (reminderDate.isAfter(dayjs())) {
            await sleep(context, `Reminder ${daysBefore} days before`, reminderDate.toDate());
            await triggerReminder(context, `reminder for ${daysBefore} days`);
        }
    }
});

const sleep = async (context: any, label: string, date: Date) => {
    await context.sleepUntil(label, date);
}

const triggerReminder = async (context: any, label: string) => {
    return await context.run(label, async () => {
        console.log(`Sending ${label}`);
        // Add actual email sending logic here if needed
    });
}

const fetchSubscription = async (context: any, subscriptionId: string): Promise<ISubscription | null> => {
    return await context.run('get sub', async () => {
        return await subscription.findById(subscriptionId).populate('user', 'name email').exec();
    });
}