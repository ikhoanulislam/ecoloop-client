import sharp from "sharp";
import fs from "node:fs/promises";
import path from "node:path";

const output = "public/images/signature";

const photos = [
  { name: "request", id: 7262405 },
  { name: "collection", id: 37367091 },
  { name: "payment", id: 7821552 },
  { name: "facility", id: 36751337 }
];

await fs.mkdir(output, { recursive: true });

let failed = 0;

for (const photo of photos) {

  try {

    const url =
      `https://images.pexels.com/photos/${photo.id}/pexels-photo-${photo.id}.jpeg?auto=compress&cs=tinysrgb&w=1800`;

    const response = await fetch(url, {
      signal: AbortSignal.timeout(30000)
    });

    if (!response.ok) {
      throw new Error(`HTTP ${response.status}`);
    }

    const buffer = Buffer.from(
      await response.arrayBuffer()
    );

    const target = path.join(
      output,
      `${photo.name}.webp`
    );

    const optimized = await sharp(buffer)
      .rotate()
      .resize(1200, 900, {
        fit: "cover",
        position: "attention"
      })
      .webp({ quality: 88 })
      .toBuffer();

    try {
      await fs.copyFile(
        target,
        `${target}.${Date.now()}.backup`
      );
    } catch (error) {
      if (error.code !== "ENOENT") throw error;
    }

    await fs.writeFile(target, optimized);

    console.log(`PASS: ${photo.name}.webp`);

  } catch (error) {

    failed++;
    console.error(
      `FAILED: ${photo.name}`,
      error.message
    );

  }

}

if (failed) process.exitCode = 1;

