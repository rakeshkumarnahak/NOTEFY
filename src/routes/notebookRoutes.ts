import express from 'express';
import {
  createNotebook,
  getNotebooks,
  getNotebookById,
  updateNotebook,
  deleteNotebook,
} from '../controllers/notebookController';
import { protect } from '../middleware/authMiddleware';

const router = express.Router();

router.route('/')
  .post(protect, createNotebook)
  .get(protect, getNotebooks);

router.route('/:id')
  .get(protect, getNotebookById)
  .put(protect, updateNotebook)
  .delete(protect, deleteNotebook);

export default router;
