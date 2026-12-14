import sharp from "sharp";
import { readFile, writeFile } from "node:fs/promises";

const files = [
  "public/images/hero.jpg",
  "public/images/about.jpg",
  "public/images/almond.jpg",
  "public/images/chocochip.jpg",
  "public/images/original.jpg",
  "public/images/foncup.jpg",
  "public/images/signature.jpg",
  "public/images/minibite.jpg",
];

for (const file of files) {
  const input = await readFile(file);
  const meta = await sharp(input).metadata();
  const output = await sharp(input)
    .rotate()
    .resize({ width: 1400, withoutEnlargement: true })
    .jpeg({ quality: 82, mozjpeg: true, progressive: true })
    .toBuffer();
  await writeFile(file, output);
  console.log(`${file}: ${meta.width}x${meta.height} -> ${(output.length / 1024).toFixed(0)} KB`);
}
