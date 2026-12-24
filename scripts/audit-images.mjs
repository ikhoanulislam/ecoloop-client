import sharp from "sharp";
import fs from "node:fs/promises";

const images = [
  "public/images/hero/hero.webp",
  "public/images/categories/plastic.webp",
  "public/images/categories/paper.webp",
  "public/images/categories/glass.webp",
  "public/images/categories/metal.webp",
  "public/images/recycling/awareness.webp",
  "public/images/about/team.webp"
];

let failed = 0;

for (const file of images) {
  try {
    const info = await sharp(file).metadata();
    const stats = await fs.stat(file);

    console.log(
      `${file} | ${info.width}x${info.height} | ${info.format} | ${Math.round(stats.size / 1024)} KB`
    );
  } catch (error) {
    failed++;
    console.error(`FAIL: ${file}`);
  }
}

if (failed) process.exitCode = 1;
