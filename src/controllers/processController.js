// processController.js
import { v4 as uuidv4 } from "uuid";
import { uploadToR2 } from "../services/r2Upload.js";
import { pdfQueue } from "../queue/pdfQueue.js";
import { getPDFPageCount } from "../services/pdfUtils.js";
import { downloadFromR2 } from "../services/r2Download.js";
import { createFlow } from "../queue/flow.js";

export const processPDF = async (req, res) => {
  const jobId = uuidv4();
  const filePath = req.file.path;

  const r2Key = `input/${jobId}.pdf`;
  await uploadToR2(filePath, r2Key);

  // download locally to inspect pages
  const localPath = `temp/${jobId}.pdf`;
  await downloadFromR2(r2Key, localPath);

  const pages = await getPDFPageCount(localPath);

  // 🔥 HYBRID DECISION
  if (pages < 30) {
    await pdfQueue.add("single-job", { r2Key, jobId });
  } 
  else if (pages <= 100) {
    await pdfQueue.add("batch-job", { r2Key, jobId });
  } 
  else {
    await createFlow({ r2Key, jobId, totalPages: pages });
  }

  res.json({ jobId, pages });
};