import sharp from "sharp";
import fs from "node:fs/promises";
import path from "node:path";

const assets = [
  ["hero", "hero/hero.webp", 1600, 1200],
  ["plastic", "categories/plastic.webp", 800, 600],
  ["paper", "categories/paper.webp", 800, 600],
  ["glass", "categories/glass.webp", 800, 600],
  ["metal", "categories/metal.webp", 800, 600],
  ["awareness", "recycling/awareness.webp", 1200, 900]
];

let failed = 0;

for (const [name, destination, width, height] of assets) {
  try {
    const input = path.resolve("../assets", `${name}.jpg`);
    const output = path.resolve("public/images", destination);

    await fs.mkdir(path.dirname(output), { recursive: true });

    await sharp(input)
      .rotate()
      .resize(width, height, {
        fit: "cover",
        position: "attention"
      })
      .webp({ quality: 85 })
      .toFile(output);

    console.log(`PASS: ${destination}`);
  } catch (error) {
    failed++;
    console.error(`FAILED: ${name} - ${error.message}`);
  }
}

if (failed) process.exitCode = 1;
