// pdfToImage.js
import { exec } from "child_process";

export const convertPDFRangeToImages = (inputPath, outputDir, from, to) => {
  return new Promise((resolve, reject) => {
    const cmd = `pdftoppm -png -f ${from} -l ${to} ${inputPath} ${outputDir}/page`;

    exec(cmd, (err) => {
      if (err) return reject(err);

      resolve();
    });
  });
};