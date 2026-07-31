import { Router } from "express";
import authorize from "../middleware/auth.middleware.js";
import { createSubscription, getUserSubscription, getAllSubscription, getSubscription, updateSubscription, removeSubscription, cancelSubscription, renewalSubscriptions } from "../controllers/subscription.controller.js";

const subscriptionRouter = Router();

subscriptionRouter.get('/get/sub', authorize, getAllSubscription);

subscriptionRouter.get('/get/sub/:id', authorize, getSubscription);

subscriptionRouter.post('/create/sub', authorize, createSubscription);

subscriptionRouter.post('/update/sub/:id', authorize, updateSubscription);

subscriptionRouter.delete('remove/sub/:id', authorize, removeSubscription);

subscriptionRouter.get('/users/:id', authorize, getUserSubscription);

subscriptionRouter.post('/:id/cancel', authorize, cancelSubscription);

subscriptionRouter.get('/upcoming-renewals', authorize, renewalSubscriptions);

export default subscriptionRouter;