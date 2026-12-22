// worker.js
import { Worker } from "bullmq";
import "../config/env.js"
import { connection } from "./connection.js";
import { downloadFromR2 } from "../services/r2Download.js";
import { uploadToR2 } from "../services/r2Upload.js";
import { processBatch } from "../services/batchProcessor.js";
import { processPage } from "../services/pageProcessor.js";
import { generatePDF } from "../services/pdfGenerator.js";
import { getPublicUrl } from "../services/r2Upload.js";
import fs from "fs";

const worker = new Worker("pdf-processing", async (job) => {
  const { jobId, r2Key } = job.data;

  const input = `temp/${jobId}.pdf`;
  fs.mkdirSync(`temp/${jobId}`, { recursive: true });

  await downloadFromR2(r2Key, input);

  // 🔹 SINGLE JOB
  if (job.name === "single-job") {
    const result = await processBatch(input, jobId, 1, 30, 0);
    const output = await generatePDF(result, "A4", jobId);

    await uploadToR2(output, `output/${jobId}.pdf`);

    return { url: getPublicUrl(`output/${jobId}.pdf`) };
  }

  // 🔹 BATCH JOB
  if (job.name === "batch-job") {
    const totalPages = 100;
    const BATCH_SIZE = 10;

    const promises = [];

    for (let i = 0; i < totalPages; i += BATCH_SIZE) {
      promises.push(
        processBatch(input, jobId, i + 1, i + BATCH_SIZE, i)
      );
    }

    const results = (await Promise.all(promises)).flat();
    const output = await generatePDF(results, "A4", jobId);

    await uploadToR2(output, `output/${jobId}.pdf`);

    return { url: getPublicUrl(`output/${jobId}.pdf`) };
  }

  // 🔹 PAGE JOB (FlowProducer)
  if (job.name === "page-job") {
    const buffer = await processPage(input, job.data.page);

    const key = `temp/${jobId}/page-${job.data.page}.png`;
    await uploadToR2(buffer, key);

    return key;
  }

  // 🔹 MERGE JOB
  if (job.name === "merge-job") {
    const children = await job.getChildrenValues();

    const buffers = Object.values(children);

    const output = await generatePDF(buffers, "A4", jobId);

    await uploadToR2(output, `output/${jobId}.pdf`);

    return { url: getPublicUrl(`output/${jobId}.pdf`) };
  }

}, {
  connection,
  concurrency: 2, // 🔥 tune this based on CPU/RAM
  limiter: {
    max: 5,        // max jobs
    duration: 1000 // per second
  },
  // lockDuration: 10 * 60 * 1000, // ✅ 10 minutes
  // stalledInterval: 120000, // ✅ 2 min
});

worker.on("completed", (job, result) => {
  console.log(`✅ Job ${job.id} completed`);
  console.log("Result:", result);
});

worker.on("failed", (job, err) => {
  console.error(`❌ Job ${job?.id} failed`);
  console.error(err);
});

worker.on("progress", (job, progress) => {
  console.log(`📊 Job ${job.id} progress: ${progress}%`);
});

worker.on("active", (job) => {
  console.log(`⚡ Job ${job.id} started`);
});

worker.on("stalled", (jobId) => {
  console.warn(`⚠️ Job stalled: ${jobId}`);
});