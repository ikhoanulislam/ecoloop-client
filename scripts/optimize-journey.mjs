import sharp from "sharp";
import fs from "node:fs/promises";
import path from "node:path";

const names = [
  "request",
  "approval",
  "collection",
  "payment",
  "facility"
];

const source = "E:/EcoLoop/assets/signature";
const destination = "public/images/signature";

await fs.mkdir(destination, { recursive: true });

for (const name of names) {

  let input;

  for (const ext of ["jpg", "jpeg", "png", "webp"]) {

    const candidate = path.join(source, `${name}.${ext}`);

    try {
      await fs.access(candidate);
      input = candidate;
      break;
    } catch {}
  }

  if (!input) {

    console.log(`SKIPPED: ${name} - source photo missing`);
    continue;

  }

  try {

    await sharp(input)
      .rotate()
      .resize(1200, 900, {
        fit: "cover",
        position: "attention"
      })
      .webp({ quality: 85 })
      .toFile(path.join(destination, `${name}.webp`));

    console.log(`PASS: ${name}`);

  } catch (error) {

    console.error(`FAILED: ${name}`, error.message);
    process.exitCode = 1;

  }

}
