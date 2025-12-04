import { Router } from 'express'
import { sendReminder } from '../controllers/workflow.controller.js';

const workflowRoute = Router();

workflowRoute.post('/subscription/remider', sendReminder)

export default workflowRoute;