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
Object.defineProperty(exports, "__esModule", { value: true });
require("dotenv/config");
const client_1 = require("@prisma/client");
const prisma = new client_1.PrismaClient({
    log: ['query', 'info', 'warn', 'error'],
});
function main() {
    return __awaiter(this, void 0, void 0, function* () {
        var _a;
        console.log('--- Prisma Operation Test ---');
        console.log('DATABASE_URL starts with:', (_a = process.env.DATABASE_URL) === null || _a === void 0 ? void 0 : _a.substring(0, 20));
        try {
            console.log('\n[1] Testing Connection...');
            yield prisma.$connect();
            console.log('Result: CONNECTED');
            const timestamp = Date.now();
            const testEmail = `verify_${timestamp}@example.com`;
            const testUsername = `verify_${timestamp}`;
            console.log(`\n[2] Testing Create User (${testUsername})...`);
            const user = yield prisma.user.create({
                data: {
                    username: testUsername,
                    email: testEmail,
                    password: 'testpasswordhash'
                }
            });
            console.log('Result: CREATED', user.id);
            console.log('\n[3] Testing Read User...');
            const fetchedUser = yield prisma.user.findUnique({
                where: { id: user.id }
            });
            console.log('Result:', (fetchedUser === null || fetchedUser === void 0 ? void 0 : fetchedUser.username) === testUsername ? 'SUCCESS' : 'FAILED');
            console.log('\n[4] Testing Create Notebook...');
            const notebook = yield prisma.notebook.create({
                data: {
                    title: 'Test Notebook',
                    description: 'Verification testing',
                    userId: user.id
                }
            });
            console.log('Result: CREATED', notebook.id);
            console.log('\n[5] Testing Create Resource...');
            const resource = yield prisma.resource.create({
                data: {
                    type: 'LINK',
                    url: 'https://example.com',
                    title: 'Test Resource',
                    notebookId: notebook.id,
                    userId: user.id
                }
            });
            console.log('Result: CREATED', resource.id);
            console.log('\n[6] Testing Cleanup (Delete User)...');
            // This should cascade delete notebook and resource
            yield prisma.user.delete({
                where: { id: user.id }
            });
            console.log('Result: DELETED');
            console.log('\n--- VERIFICATION SUCCESSFUL ---');
        }
        catch (error) {
            console.error('\n--- VERIFICATION FAILED ---');
            console.error('Error Message:', error.message);
            if (error.code)
                console.error('Error Code:', error.code);
            if (error.meta)
                console.error('Error Meta:', error.meta);
            process.exit(1);
        }
        finally {
            yield prisma.$disconnect();
        }
    });
}
main();
