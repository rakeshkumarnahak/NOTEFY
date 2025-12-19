"use strict";
var __awaiter = (this && this.__awaiter) || function (thisArg, _arguments, P, generator) {
    function adopt(value) { return value instanceof P ? value : new P(function (resolve) { resolve(value); }); }
    return new (P || (P = Promise))(function (resolve, reject) {
        function fulfilled(value) { try { step(generator.next(value)); } catch (e) { reject(e); } }
        function rejected(value) { try { step(generator["throw"](value)); } catch (e) { reject(e); } }
        function step(result) { result.done ? resolve(result.value) : adopt(result.value).then(fulfilled, rejected); }
        step((generator = generator.apply(thisArg, _arguments || [])).next());
    });
};
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.deleteNotebook = exports.updateNotebook = exports.getNotebookById = exports.getNotebooks = exports.createNotebook = void 0;
const prisma_1 = __importDefault(require("../config/prisma"));
const createNotebook = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const { title, description } = req.body;
        // Check if user is authenticated
        if (!req.user || !req.user.id) {
            return res.status(401).json({ message: 'Not authorized' });
        }
        const notebook = yield prisma_1.default.notebook.create({
            data: {
                title,
                description,
                userId: req.user.id,
            },
        });
        res.status(201).json(notebook);
    }
    catch (error) {
        res.status(500).json({ message: error.message });
    }
});
exports.createNotebook = createNotebook;
const getNotebooks = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        if (!req.user || !req.user.id) {
            return res.status(401).json({ message: 'Not authorized' });
        }
        const notebooks = yield prisma_1.default.notebook.findMany({
            where: { userId: req.user.id },
            orderBy: { createdAt: 'desc' }
        });
        res.json(notebooks);
    }
    catch (error) {
        res.status(500).json({ message: error.message });
    }
});
exports.getNotebooks = getNotebooks;
const getNotebookById = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        if (!req.user || !req.user.id) {
            return res.status(401).json({ message: 'Not authorized' });
        }
        const notebook = yield prisma_1.default.notebook.findFirst({
            where: {
                id: req.params.id,
                userId: req.user.id
            },
            include: { resources: true } // Include resources if needed
        });
        if (!notebook) {
            return res.status(404).json({ message: 'Notebook not found' });
        }
        res.json(notebook);
    }
    catch (error) {
        res.status(500).json({ message: error.message });
    }
});
exports.getNotebookById = getNotebookById;
const updateNotebook = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        if (!req.user || !req.user.id) {
            return res.status(401).json({ message: 'Not authorized' });
        }
        // Ensure ownership before update
        const existing = yield prisma_1.default.notebook.findFirst({
            where: { id: req.params.id, userId: req.user.id }
        });
        if (!existing) {
            return res.status(404).json({ message: 'Notebook not found or unauthorized' });
        }
        const notebook = yield prisma_1.default.notebook.update({
            where: { id: req.params.id },
            data: req.body,
        });
        res.json(notebook);
    }
    catch (error) {
        res.status(500).json({ message: error.message });
    }
});
exports.updateNotebook = updateNotebook;
const deleteNotebook = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        if (!req.user || !req.user.id) {
            return res.status(401).json({ message: 'Not authorized' });
        }
        // Ensure ownership
        const existing = yield prisma_1.default.notebook.findFirst({
            where: { id: req.params.id, userId: req.user.id }
        });
        if (!existing) {
            return res.status(404).json({ message: 'Notebook not found or unauthorized' });
        }
        yield prisma_1.default.notebook.delete({
            where: { id: req.params.id },
        });
        res.json({ message: 'Notebook removed' });
    }
    catch (error) {
        res.status(500).json({ message: error.message });
    }
});
exports.deleteNotebook = deleteNotebook;
