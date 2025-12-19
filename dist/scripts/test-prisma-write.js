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
// Hack to relax SSL before Prisma loads
if (process.env.DATABASE_URL) {
    console.log('Original URL found. Modifying for loose SSL...');
    let url = process.env.DATABASE_URL;
    if (url.includes('sslmode=require')) {
        url = url.replace('sslmode=require', 'sslmode=no-verify');
        // Remove channel binding if present
        url = url.replace('&channel_binding=require', '');
        // Update env var so Prisma picks it up
        process.env.DATABASE_URL = url;
    }
}
// Now import prisma, which initializes the client using process.env
const prisma_1 = __importDefault(require("../config/prisma"));
function main() {
    return __awaiter(this, void 0, void 0, function* () {
        console.log('Testing Prisma Write Operation with modified Env...');
        try {
            const timestamp = new Date().getTime();
            console.log(`Attempting to create user 'write_test_${timestamp}'...`);
            // Check connection first
            yield prisma_1.default.$connect();
            console.log('Connected!');
            const user = yield prisma_1.default.user.create({
                data: {
                    username: `write_test_${timestamp}`,
                    email: `test_${timestamp}@example.com`,
                    password: 'hashed_dummy_password'
                }
            });
            console.log('Successfully created user!');
            console.log('User ID:', user.id);
            console.log('Username:', user.username);
            // Clean up
            console.log('Cleaning up...');
            yield prisma_1.default.user.delete({
                where: { id: user.id }
            });
            console.log('Cleanup successful.');
        }
        catch (error) {
            console.error('Prisma Write Error:', error);
            process.exit(1);
        }
        finally {
            yield prisma_1.default.$disconnect();
        }
    });
}
main();
