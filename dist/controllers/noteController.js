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
exports.getDueResources = exports.deleteNote = exports.updateNote = exports.getNotesByNotebook = exports.createNote = void 0;
const prisma_1 = __importDefault(require("../config/prisma"));
const createNote = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        // legacy support: map question/answer to title/summary if type is missing or implied
        let { type, url, title, summary, question, answer, notebookId } = req.body;
        if (question && answer && !type) {
            type = 'QNA';
            title = question;
            summary = answer;
        }
        if (!req.user || !req.user.id) {
            return res.status(401).json({ message: 'Not authorized' });
        }
        const note = yield prisma_1.default.resource.create({
            data: {
                type: type || 'TEXT',
                url,
                title,
                summary,
                notebookId,
                userId: req.user.id,
            },
        });
        res.status(201).json(note);
    }
    catch (error) {
        res.status(500).json({ message: error.message });
    }
});
exports.createNote = createNote;
const getNotesByNotebook = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        if (!req.user || !req.user.id) {
            return res.status(401).json({ message: 'Not authorized' });
        }
        const notes = yield prisma_1.default.resource.findMany({
            where: {
                notebookId: req.params.notebookId,
                userId: req.user.id
            },
            orderBy: { createdAt: 'desc' }
        });
        res.json(notes);
    }
    catch (error) {
        res.status(500).json({ message: error.message });
    }
});
exports.getNotesByNotebook = getNotesByNotebook;
const updateNote = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        if (!req.user || !req.user.id) {
            return res.status(401).json({ message: 'Not authorized' });
        }
        const existing = yield prisma_1.default.resource.findFirst({
            where: { id: req.params.id, userId: req.user.id }
        });
        if (!existing) {
            return res.status(404).json({ message: 'Note not found' });
        }
        const note = yield prisma_1.default.resource.update({
            where: { id: req.params.id },
            data: req.body,
        });
        res.json(note);
    }
    catch (error) {
        res.status(500).json({ message: error.message });
    }
});
exports.updateNote = updateNote;
const deleteNote = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        if (!req.user || !req.user.id) {
            return res.status(401).json({ message: 'Not authorized' });
        }
        const existing = yield prisma_1.default.resource.findFirst({
            where: { id: req.params.id, userId: req.user.id }
        });
        if (!existing) {
            return res.status(404).json({ message: 'Note not found' });
        }
        yield prisma_1.default.resource.delete({
            where: { id: req.params.id },
        });
        res.json({ message: 'Note removed' });
    }
    catch (error) {
        res.status(500).json({ message: error.message });
    }
});
exports.deleteNote = deleteNote;
const getDueResources = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        if (!req.user || !req.user.id) {
            return res.status(401).json({ message: 'Not authorized' });
        }
        const now = new Date();
        const resources = yield prisma_1.default.resource.findMany({
            where: {
                userId: req.user.id,
                nextRevisionDate: {
                    lte: now
                },
                isRevised: false
            }
        });
        res.json(resources);
    }
    catch (error) {
        res.status(500).json({ message: error.message });
    }
});
exports.getDueResources = getDueResources;
