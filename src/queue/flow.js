// src/queue/flow.js
import { FlowProducer } from "bullmq";
import "../config/env.js"
import { connection } from "./connection.js";

const flow = new FlowProducer({ connection });

export const createFlow = async ({ jobId, r2Key, totalPages }) => {
  await flow.add({
    name: "merge-job",
    queueName: "pdf-processing",
    data: { jobId },
    children: Array.from({ length: totalPages }).map((_, i) => ({
      name: "page-job",
      queueName: "pdf-processing",
      data: {
        jobId,
        r2Key,
        page: i + 1,
      },
    })),
  });
};