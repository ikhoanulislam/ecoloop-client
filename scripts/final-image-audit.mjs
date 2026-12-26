import fs from "node:fs/promises";
import path from "node:path";
import sharp from "sharp";

const images = [
  "hero/hero.webp",
  "categories/plastic.webp",
  "categories/paper.webp",
  "categories/glass.webp",
  "categories/metal.webp",
  "about/team.webp",
  "recycling/awareness.webp",
  "signature/request.webp",
  "signature/approval.webp",
  "signature/collection.webp",
  "signature/payment.webp",
  "signature/facility.webp"
];

let passed = 0;

for (const image of images) {
  const file = path.join("public/images", image);

  try {
    const stat = await fs.stat(file);
    const meta = await sharp(file).metadata();

    console.log(
      `PASS: ${image} | ${meta.width}x${meta.height} | ${(stat.size / 1024).toFixed(1)} KB`
    );

    passed++;
  } catch {
    console.error(`FAILED: ${image}`);
  }
}

console.log(`\nImage audit: ${passed}/${images.length}`);

if (passed !== images.length) {
  process.exitCode = 1;
}
