// src/queue/connection.js
// import { Queue, Worker } from "bullmq";
// import IORedis from "ioredis";

// export const connection = new IORedis({
//   // host: "127.0.0.1",
//   host: process.env.REDIS_HOST,
//   username: process.env.REDIS_USERNAME,
//   password: process.env.REDIS_PASSWORD,
//   maxRetriesPerRequest: null,
//   port: process.env.REDIS_PORT,
//   // host: process.env.REDIS_HOST // production (Railway)
//   // port: 6379,
// });




import Redis from "ioredis";
import dotenv from "dotenv";

dotenv.config();

// const connection = new Redis(process.env.REDIS_URL);
export const connection = new Redis({
    host: process.env.REDIS_HOST,
    username: process.env.REDIS_USERNAME,
    password: process.env.REDIS_PASSWORD,
    maxRetriesPerRequest: null,
    port: process.env.REDIS_PORT,

    // Upstash TCP requires TLS
    tls: {},

    // Connection settings
    connectTimeout: 10000,
    // commandTimeout: 5000,
    // maxRetriesPerRequest: 2,

    // retryStrategy(times) {
    //     return Math.min(times * 1000, 5000);
    // }
});

connection.on("connect", () => {
  console.log("Redis TCP connected");
});

connection.on("ready", () => {
  console.log("Redis ready to accept commands");
});

connection.on("reconnecting", (delay) => {
  console.log(`Redis reconnecting in ${delay}ms`);
});

connection.on("error", (err) => {
  console.error("Redis error:", err.message);
});

connection.on("close", () => {
  console.log("Redis connection closed");
});
