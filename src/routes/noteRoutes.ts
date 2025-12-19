import express from 'express';
import {
  createNote,
  getNotesByNotebook,
  updateNote,
  deleteNote,
  getDueResources
} from '../controllers/noteController';
import {
    addLog,
    getLogs
} from '../controllers/resourceLogController';
import { protect } from '../middleware/authMiddleware';

const router = express.Router();

router.route('/')
  .post(protect, createNote);

router.route('/due')
    .get(protect, getDueResources);

router.route('/notebook/:notebookId')
  .get(protect, getNotesByNotebook);

router.route('/:id')
  .put(protect, updateNote)
  .delete(protect, deleteNote);

// Log routes
router.route('/:id/logs')
    .post(protect, addLog)
    .get(protect, getLogs);

export default router;
