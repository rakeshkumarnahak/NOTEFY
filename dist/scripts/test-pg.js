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
const pg_1 = require("pg");
function main() {
    return __awaiter(this, void 0, void 0, function* () {
        console.log('Testing raw PG connection...');
        const connectionString = process.env.DATABASE_URL;
        if (!connectionString) {
            console.error('No DATABASE_URL found in env');
            process.exit(1);
        }
        const client = new pg_1.Client({
            connectionString,
            ssl: { rejectUnauthorized: false } // Typical for Neon/cloud DBs
        });
        try {
            yield client.connect();
            console.log('Successfully connected to PG!');
            const res = yield client.query('SELECT NOW()');
            console.log('Current time from DB:', res.rows[0]);
            yield client.end();
        }
        catch (err) {
            console.error('Connection error:', err);
            process.exit(1);
        }
    });
}
main();
