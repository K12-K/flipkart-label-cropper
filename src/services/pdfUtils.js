// src/services/pdfUtils.js
import { exec } from "child_process";

export const getPDFPageCount = (filePath) => {
  return new Promise((resolve, reject) => {
    exec(`pdfinfo ${filePath}`, (err, stdout) => {
      if (err) return reject(err);

      const match = stdout.match(/Pages:\s+(\d+)/);
      resolve(parseInt(match[1], 10));
    });
  });
};