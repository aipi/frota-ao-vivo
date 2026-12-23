import { createServer } from "node:http";
import express from "express";
import pg from "pg";

export const db = new pg.Pool();
export const app = express();
export const server = createServer(app);

server.listen(process.env.PORT ?? 3000);
