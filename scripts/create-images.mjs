import sharp from "sharp";
import fs from "node:fs/promises";
import path from "node:path";

const assets = [
  {
    file: "hero/hero.webp",
    bg: "#14532d",
    fg: "#dcfce7",
    art: `<rect x="180" y="180" width="410" height="230" rx="35"/>
          <path d="M590 250H700L790 340V410H590Z"/>
          <circle cx="300" cy="430" r="55" fill="#14291c"/>
          <circle cx="680" cy="430" r="55" fill="#14291c"/>
          <path d="M330 260L400 220L470 260L440 310H360Z" fill="#22c55e"/>`
  },
  {
    file: "categories/plastic.webp",
    bg: "#dcfce7",
    fg: "#34864a",
    art: `<rect x="220" y="220" width="130" height="290" rx="35"/>
          <rect x="250" y="140" width="70" height="100" rx="10"/>
          <rect x="440" y="180" width="150" height="330" rx="40"/>
          <rect x="480" y="100" width="70" height="100" rx="10"/>
          <rect x="660" y="270" width="100" height="240" rx="25"/>`
  },
  {
    file: "categories/paper.webp",
    bg: "#f5ead7",
    fg: "#ad8050",
    art: `<rect x="180" y="320" width="550" height="160" rx="12"/>
          <rect x="240" y="210" width="480" height="100" rx="8"/>
          <rect x="300" y="120" width="370" height="80" rx="8"/>
          <path d="M450 120V480" stroke="#e8d4b7" stroke-width="25"/>`
  },
  {
    file: "categories/glass.webp",
    bg: "#dcece8",
    fg: "#397d70",
    art: `<rect x="180" y="220" width="150" height="290" rx="45"/>
          <rect x="225" y="100" width="60" height="150" rx="10"/>
          <rect x="420" y="180" width="150" height="330" rx="45"/>
          <rect x="465" y="70" width="60" height="140" rx="10"/>
          <rect x="650" y="280" width="140" height="230" rx="25"/>`
  },
  {
    file: "categories/metal.webp",
    bg: "#e2e8f0",
    fg: "#8495a5",
    art: `<rect x="170" y="220" width="170" height="280" rx="30"/>
          <ellipse cx="255" cy="220" rx="85" ry="30" fill="#b8c5ce"/>
          <rect x="410" y="160" width="170" height="340" rx="30"/>
          <ellipse cx="495" cy="160" rx="85" ry="30" fill="#b8c5ce"/>
          <rect x="650" y="270" width="140" height="230" rx="25"/>`
  },
  {
    file: "recycling/awareness.webp",
    bg: "#edf4ea",
    fg: "#34864a",
    art: `<rect x="130" y="250" width="200" height="260" rx="20"/>
          <rect x="380" y="250" width="200" height="260" rx="20" fill="#5187a5"/>
          <rect x="630" y="250" width="200" height="260" rx="20" fill="#c5a45d"/>
          <path d="M480 210C350 140 420 30 560 60C590 160 530 200 480 210Z"/>
          <path d="M480 210L520 110" stroke="#14532d" stroke-width="10"/>`
  }
];

for (const asset of assets) {
  const output = path.resolve("public/images", asset.file);

  await fs.mkdir(path.dirname(output), { recursive: true });

  try {
    await fs.access(output);
    console.log(`SKIPPED: ${asset.file} already exists`);
    continue;
  } catch {}

  const svg = `
  <svg xmlns="http://www.w3.org/2000/svg"
       width="960" height="720" viewBox="0 0 960 720">
    <rect width="960" height="720" fill="${asset.bg}"/>
    <circle cx="480" cy="340" r="290" fill="#ffffff" opacity=".12"/>
    <ellipse cx="480" cy="550" rx="350" ry="35"
             fill="#000000" opacity=".08"/>
    <g fill="${asset.fg}">${asset.art}</g>
  </svg>`;

  await sharp(Buffer.from(svg))
    .webp({ quality: 90 })
    .toFile(output);

  console.log(`PASS: ${asset.file}`);
}

console.log("All EcoLoop image assets ready.");
