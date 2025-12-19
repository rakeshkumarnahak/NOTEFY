"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = __importDefault(require("express"));
const notebookController_1 = require("../controllers/notebookController");
const authMiddleware_1 = require("../middleware/authMiddleware");
const router = express_1.default.Router();
router.route('/')
    .post(authMiddleware_1.protect, notebookController_1.createNotebook)
    .get(authMiddleware_1.protect, notebookController_1.getNotebooks);
router.route('/:id')
    .get(authMiddleware_1.protect, notebookController_1.getNotebookById)
    .put(authMiddleware_1.protect, notebookController_1.updateNotebook)
    .delete(authMiddleware_1.protect, notebookController_1.deleteNotebook);
exports.default = router;
