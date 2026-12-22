// pageProcessor.js
import { spawn } from "child_process";
import sharp from "sharp";

export const processPage = (inputPath, page) => {
  return new Promise((resolve, reject) => {
    const proc = spawn("pdftoppm", [
      "-png",
      "-f", page,
      "-l", page,
      inputPath
    ]);

    const chunks = [];

    proc.stdout.on("data", c => chunks.push(c));

    proc.on("close", async () => {
      try {
        const buffer = Buffer.concat(chunks);

        const cropped = await sharp(buffer)
          .extract({ left: 100, top: 50, width: 500, height: 300 })
          .toBuffer();

        resolve(cropped);
      } catch (err) {
        reject(err);
      }
    });

    proc.on("error", reject);
  });
};