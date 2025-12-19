"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = __importDefault(require("express"));
const noteController_1 = require("../controllers/noteController");
const resourceLogController_1 = require("../controllers/resourceLogController");
const authMiddleware_1 = require("../middleware/authMiddleware");
const router = express_1.default.Router();
router.route('/')
    .post(authMiddleware_1.protect, noteController_1.createNote);
router.route('/due')
    .get(authMiddleware_1.protect, noteController_1.getDueResources);
router.route('/notebook/:notebookId')
    .get(authMiddleware_1.protect, noteController_1.getNotesByNotebook);
router.route('/:id')
    .put(authMiddleware_1.protect, noteController_1.updateNote)
    .delete(authMiddleware_1.protect, noteController_1.deleteNote);
// Log routes
router.route('/:id/logs')
    .post(authMiddleware_1.protect, resourceLogController_1.addLog)
    .get(authMiddleware_1.protect, resourceLogController_1.getLogs);
exports.default = router;
