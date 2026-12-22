// src/services/r2Upload.js
import { PutObjectCommand } from "@aws-sdk/client-s3";
import fs from "fs";
import { r2 } from "../config/r2.js";

export const uploadToR2 = async (input, key) => {
  let body;

  // ✅ detect type
  if (Buffer.isBuffer(input) || input instanceof Uint8Array) {
    body = input; // 🔥 direct upload
  } else if (typeof input === "string") {
    body = fs.createReadStream(input); // file path
  } else {
    throw new Error("Invalid upload input type");
  }

  await r2.send(
    new PutObjectCommand({
      Bucket: process.env.R2_BUCKET,
      Key: key,
      Body: body,
      ContentType: "application/pdf",
    })
  );

  return key;
};

export const getPublicUrl = (key) => {
  return `${process.env.R2_PUBLIC_URL}/${key}`;
};