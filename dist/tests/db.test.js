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
require("dotenv/config");
const prisma_1 = __importDefault(require("../config/prisma"));
const bcryptjs_1 = __importDefault(require("bcryptjs"));
describe('Database Integration Tests', () => {
    let userId;
    let notebookId;
    let resourceId;
    // Clean up before running
    beforeAll(() => __awaiter(void 0, void 0, void 0, function* () {
        yield prisma_1.default.resourceLog.deleteMany();
        yield prisma_1.default.resource.deleteMany();
        yield prisma_1.default.notebook.deleteMany();
        yield prisma_1.default.user.deleteMany();
    }));
    afterAll(() => __awaiter(void 0, void 0, void 0, function* () {
        yield prisma_1.default.$disconnect();
    }));
    test('should connect to the database', () => __awaiter(void 0, void 0, void 0, function* () {
        try {
            yield prisma_1.default.$connect();
            expect(true).toBe(true);
        }
        catch (error) {
            console.error(error);
            expect(error).toBeUndefined();
        }
    }));
    // 1. User Tests
    describe('User Model', () => {
        test('should create a new user', () => __awaiter(void 0, void 0, void 0, function* () {
            const password = yield bcryptjs_1.default.hash('password123', 10);
            const user = yield prisma_1.default.user.create({
                data: {
                    username: 'testuser',
                    email: 'test@example.com',
                    password: password
                }
            });
            expect(user).toHaveProperty('id');
            expect(user.email).toBe('test@example.com');
            userId = user.id;
        }));
        test('should retrieve the user', () => __awaiter(void 0, void 0, void 0, function* () {
            const user = yield prisma_1.default.user.findUnique({ where: { id: userId } });
            expect(user).toBeDefined();
            expect(user === null || user === void 0 ? void 0 : user.username).toBe('testuser');
        }));
    });
    // 2. Notebook Tests
    describe('Notebook Model', () => {
        test('should create a notebook for the user', () => __awaiter(void 0, void 0, void 0, function* () {
            const notebook = yield prisma_1.default.notebook.create({
                data: {
                    title: 'Test Notebook',
                    description: 'For testing purposes',
                    userId: userId
                }
            });
            expect(notebook).toHaveProperty('id');
            expect(notebook.userId).toBe(userId);
            notebookId = notebook.id;
        }));
        test('should retrieve notebooks for the user', () => __awaiter(void 0, void 0, void 0, function* () {
            const notebooks = yield prisma_1.default.notebook.findMany({ where: { userId: userId } });
            expect(notebooks.length).toBeGreaterThan(0);
            expect(notebooks[0].title).toBe('Test Notebook');
        }));
    });
    // 3. Resource Tests
    describe('Resource Model', () => {
        test('should create a resource in the notebook', () => __awaiter(void 0, void 0, void 0, function* () {
            const resource = yield prisma_1.default.resource.create({
                data: {
                    type: 'VIDEO',
                    url: 'https://youtube.com/watch?v=123',
                    title: 'Test Video',
                    summary: 'Initial summary',
                    notebookId: notebookId,
                    userId: userId
                }
            });
            expect(resource).toHaveProperty('id');
            expect(resource.type).toBe('VIDEO');
            expect(resource.revisionCount).toBe(0);
            resourceId = resource.id;
        }));
        test('should update the resource summary and revision fields', () => __awaiter(void 0, void 0, void 0, function* () {
            const updated = yield prisma_1.default.resource.update({
                where: { id: resourceId },
                data: {
                    summary: 'Updated summary',
                    isRevised: true,
                    revisionCount: 1,
                    lastRevisedAt: new Date()
                }
            });
            expect(updated.summary).toBe('Updated summary');
            expect(updated.isRevised).toBe(true);
            expect(updated.revisionCount).toBe(1);
            expect(updated.lastRevisedAt).toBeDefined();
        }));
    });
    // 4. Resource Log Tests
    describe('ResourceLog Model', () => {
        test('should add chat logs to the resource', () => __awaiter(void 0, void 0, void 0, function* () {
            const log1 = yield prisma_1.default.resourceLog.create({
                data: {
                    content: '00:15 - Interesting intro',
                    resourceId: resourceId
                }
            });
            const log2 = yield prisma_1.default.resourceLog.create({
                data: {
                    content: '01:30 - Key concept explained',
                    resourceId: resourceId
                }
            });
            expect(log1).toHaveProperty('id');
            expect(log2).toBeDefined();
        }));
        test('should retrieve logs for the resource in order', () => __awaiter(void 0, void 0, void 0, function* () {
            const logs = yield prisma_1.default.resourceLog.findMany({
                where: { resourceId: resourceId },
                orderBy: { createdAt: 'asc' }
            });
            expect(logs.length).toBe(2);
            expect(logs[0].content).toContain('Interesting intro');
            expect(logs[1].content).toContain('Key concept');
        }));
    });
    // Cleanup Test Data
    describe('Cleanup', () => {
        test('should cascade delete resource when notebook is deleted (if configured)', () => __awaiter(void 0, void 0, void 0, function* () {
            // Deleting notebook should delete resources, and deleting resources should delete logs
            // But prisma cascade is on the relation. 
            // schema: notebook -> user (Cascade), resource -> notebook (Cascade), log -> resource (Cascade)
            // Let's delete the user, everything should ultimately disappear
            yield prisma_1.default.user.delete({ where: { id: userId } });
            const checkUser = yield prisma_1.default.user.findUnique({ where: { id: userId } });
            const checkNotebook = yield prisma_1.default.notebook.findFirst({ where: { id: notebookId } });
            const checkResource = yield prisma_1.default.resource.findFirst({ where: { id: resourceId } });
            expect(checkUser).toBeNull();
            expect(checkNotebook).toBeNull();
            expect(checkResource).toBeNull();
        }));
    });
});
