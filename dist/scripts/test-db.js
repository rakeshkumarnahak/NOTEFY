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
function main() {
    return __awaiter(this, void 0, void 0, function* () {
        try {
            const url = process.env.DATABASE_URL;
            console.log('DATABASE_URL is:', url ? 'defined' : 'undefined');
            if (url)
                console.log('URL starts with:', url.substring(0, 15));
            console.log('Connecting to DB...');
            yield prisma_1.default.$connect();
            console.log('Connected successfully.');
            const count = yield prisma_1.default.user.count();
            console.log(`User count: ${count}`);
            yield prisma_1.default.$disconnect();
        }
        catch (e) {
            console.error('DB Error:', e);
            process.exit(1);
        }
    });
}
main();
