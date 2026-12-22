// batchProcessor.js
import { convertPDFRangeToImages } from "./pdfToImage.js";
import { cropLabels } from "./cropService.js";
import fs from "fs";
import path from "path";

export const processBatch = async (inputPath, jobId, from, to, index) => {
  const dir = `temp/${jobId}/batch-${index}`;
  fs.mkdirSync(dir, { recursive: true });

  await convertPDFRangeToImages(inputPath, dir, from, to);

  const images = fs.readdirSync(dir)
    .map(f => path.join(dir, f));

  return await cropLabels(images, jobId);
};