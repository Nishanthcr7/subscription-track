import { Router } from 'express'
import { sendReminder } from '../controllers/workflow.controller.js';

const workflowRoute = Router();

workflowRoute.post('/subscription/reminder', sendReminder);

export default workflowRoute;