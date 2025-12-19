import 'dotenv/config';
import prisma from '../config/prisma';
import bcrypt from 'bcryptjs';

describe('Database Integration Tests', () => {
    let userId: string;
    let notebookId: string;
    let resourceId: string;

    // Clean up before running
    beforeAll(async () => {
        await prisma.resourceLog.deleteMany();
        await prisma.resource.deleteMany();
        await prisma.notebook.deleteMany();
        await prisma.user.deleteMany();
    });

    afterAll(async () => {
        await prisma.$disconnect();
    });

    test('should connect to the database', async () => {
        try {
            await prisma.$connect();
            expect(true).toBe(true);
        } catch (error) {
            console.error(error);
            expect(error).toBeUndefined();
        }
    });

    // 1. User Tests
    describe('User Model', () => {
        test('should create a new user', async () => {
            const password = await bcrypt.hash('password123', 10);
            const user = await prisma.user.create({
                data: {
                    username: 'testuser',
                    email: 'test@example.com',
                    password: password
                }
            });
            expect(user).toHaveProperty('id');
            expect(user.email).toBe('test@example.com');
            userId = user.id;
        });

        test('should retrieve the user', async () => {
            const user = await prisma.user.findUnique({ where: { id: userId } });
            expect(user).toBeDefined();
            expect(user?.username).toBe('testuser');
        });
    });

    // 2. Notebook Tests
    describe('Notebook Model', () => {
        test('should create a notebook for the user', async () => {
            const notebook = await prisma.notebook.create({
                data: {
                    title: 'Test Notebook',
                    description: 'For testing purposes',
                    userId: userId
                }
            });
            expect(notebook).toHaveProperty('id');
            expect(notebook.userId).toBe(userId);
            notebookId = notebook.id;
        });

        test('should retrieve notebooks for the user', async () => {
            const notebooks = await prisma.notebook.findMany({ where: { userId: userId } });
            expect(notebooks.length).toBeGreaterThan(0);
            expect(notebooks[0].title).toBe('Test Notebook');
        });
    });

    // 3. Resource Tests
    describe('Resource Model', () => {
        test('should create a resource in the notebook', async () => {
            const resource = await prisma.resource.create({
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
        });

        test('should update the resource summary and revision fields', async () => {
            const updated = await prisma.resource.update({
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
        });
    });

    // 4. Resource Log Tests
    describe('ResourceLog Model', () => {
        test('should add chat logs to the resource', async () => {
            const log1 = await prisma.resourceLog.create({
                data: {
                    content: '00:15 - Interesting intro',
                    resourceId: resourceId
                }
            });
            const log2 = await prisma.resourceLog.create({
                data: {
                    content: '01:30 - Key concept explained',
                    resourceId: resourceId
                }
            });
            expect(log1).toHaveProperty('id');
            expect(log2).toBeDefined();
        });

        test('should retrieve logs for the resource in order', async () => {
            const logs = await prisma.resourceLog.findMany({
                where: { resourceId: resourceId },
                orderBy: { createdAt: 'asc' }
            });
            expect(logs.length).toBe(2);
            expect(logs[0].content).toContain('Interesting intro');
            expect(logs[1].content).toContain('Key concept');
        });
    });

    // Cleanup Test Data
    describe('Cleanup', () => {
         test('should cascade delete resource when notebook is deleted (if configured)', async () => {
             // Deleting notebook should delete resources, and deleting resources should delete logs
             // But prisma cascade is on the relation. 
             // schema: notebook -> user (Cascade), resource -> notebook (Cascade), log -> resource (Cascade)
             
             // Let's delete the user, everything should ultimately disappear
             await prisma.user.delete({ where: { id: userId } });
             
             const checkUser = await prisma.user.findUnique({ where: { id: userId } });
             const checkNotebook = await prisma.notebook.findFirst({ where: { id: notebookId } });
             const checkResource = await prisma.resource.findFirst({ where: { id: resourceId } });
             
             expect(checkUser).toBeNull();
             expect(checkNotebook).toBeNull();
             expect(checkResource).toBeNull();
         });
    });
});
