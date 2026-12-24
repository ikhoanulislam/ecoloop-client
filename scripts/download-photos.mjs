import sharp from "sharp";
import fs from "node:fs/promises";
import path from "node:path";

const images = [
  {
    id: 18216395,
    output: "public/images/hero/hero.webp",
    width: 1600,
    height: 1200,
  },
  {
    id: 5355033,
    output: "public/images/categories/plastic.webp",
    width: 900,
    height: 650,
  },
  {
    id: 6591163,
    output: "public/images/categories/paper.webp",
    width: 900,
    height: 650,
  },
  {
    id: 7153002,
    output: "public/images/categories/glass.webp",
    width: 900,
    height: 650,
  },
  {
    id: 33304770,
    output: "public/images/categories/metal.webp",
    width: 900,
    height: 650,
  },
  {
    id: 10368942,
    output: "public/images/recycling/awareness.webp",
    width: 1400,
    height: 1000,
  },
  {
    id: 6591438,
    output: "public/images/about/team.webp",
    width: 1400,
    height: 1000,
  },
];

let failed = 0;

for (const image of images) {
  try {
    const url =
      `https://images.pexels.com/photos/${image.id}/pexels-photo-${image.id}.jpeg?auto=compress&cs=tinysrgb&w=1800`;

    const response = await fetch(url, {
      signal: AbortSignal.timeout(30000),
    });

    if (!response.ok) {
      throw new Error(`HTTP ${response.status}`);
    }

    const buffer = Buffer.from(
      await response.arrayBuffer()
    );

    const optimized = await sharp(buffer)
      .rotate()
      .resize(image.width, image.height, {
        fit: "cover",
        position: "attention",
      })
      .webp({ quality: 86 })
      .toBuffer();

    await fs.mkdir(path.dirname(image.output), {
      recursive: true,
    });

    try {
      await fs.copyFile(
        image.output,
        image.output + ".backup"
      );
    } catch (error) {
      if (error.code !== "ENOENT") throw error;
    }

    await fs.writeFile(image.output, optimized);

    console.log(
      `PASS: ${image.output} - ${Math.round(optimized.length / 1024)} KB`
    );

  } catch (error) {
    failed++;
    console.error(
      `FAILED: ${image.output}: ${error.message}`
    );
  }
}

if (failed) {
  process.exitCode = 1;
} else {
  console.log("\nALL PHOTOGRAPHIC ASSETS READY");
}
