import { createRequire } from 'module'
import subscription from '../models/subscription.model';
const require = createRequire(import.meta.url)
const { serve } = require('@upstash/workflow/express');
import dayjs from 'dayjs'

const remider = [30, 7, 1]

export const sendReminder = serve(async (context) => {
    const { subscriptionId } = context.requestPayload;
    const subscription = await fetchSubscription(context, subscriptionId)

    if (!subscription || subscription.status !== 'active') {
        return
    }
    const renewal = dayjs(subscription.renewalDate);

    if (renewal.isBefore(dayjs)) {
        console.log('renewal date is passed');
        return;
    }

    for (const daysBefore of remider) {
        const reminderDate = renewal.subtract(daysBefore, 'day')
        if (reminderDate.isAfter(dayjs())) {
            await sleep(context, `Reminder ${daysBefore} days before`, reminderDate);
        }
        await triggerReminder(context, `reminder for ${daysBefore} days`)
    }


})

const sleep = async (context, label, date) => {
    await context.sleepUntil(label, date.toDate());
}

const triggerReminder = async (label) => {
    return await context.run(label, () => {

    })
}
const fetchSubscription = async (context, subscriptionId) => {
    return await context.run('get sub', () => {
        return subscription.findById(subscriptionId).populate('user', 'name email');
    });
}