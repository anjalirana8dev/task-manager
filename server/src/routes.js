import { Router } from 'express';
import * as handlers from './handlers.js';

const router = Router();

router.get('/tasks', handlers.listTasks);
router.post('/tasks', handlers.createTask);
router.patch('/tasks/:id', handlers.updateTask);
router.delete('/tasks/:id', handlers.deleteTask);

export default router;
