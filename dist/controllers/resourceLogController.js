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
exports.getLogs = exports.addLog = void 0;
const prisma_1 = __importDefault(require("../config/prisma"));
const addLog = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const { content } = req.body;
        const resourceId = req.params.id;
        if (!req.user || !req.user.id) {
            return res.status(401).json({ message: 'Not authorized' });
        }
        // Verify resource ownership
        const resource = yield prisma_1.default.resource.findFirst({
            where: { id: resourceId, userId: req.user.id }
        });
        if (!resource) {
            return res.status(404).json({ message: 'Resource not found' });
        }
        const log = yield prisma_1.default.resourceLog.create({
            data: {
                content,
                resourceId,
            },
        });
        res.status(201).json(log);
    }
    catch (error) {
        res.status(500).json({ message: error.message });
    }
});
exports.addLog = addLog;
const getLogs = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const resourceId = req.params.id;
        if (!req.user || !req.user.id) {
            return res.status(401).json({ message: 'Not authorized' });
        }
        // Verify resource ownership
        const resource = yield prisma_1.default.resource.findFirst({
            where: { id: resourceId, userId: req.user.id }
        });
        if (!resource) {
            return res.status(404).json({ message: 'Resource not found' });
        }
        const logs = yield prisma_1.default.resourceLog.findMany({
            where: { resourceId },
            orderBy: { createdAt: 'asc' }
        });
        res.json(logs);
    }
    catch (error) {
        res.status(500).json({ message: error.message });
    }
});
exports.getLogs = getLogs;
