/**
 * npm run photos:grade -- <input-image> <output-name> [max-edge]
 *
 * Applies the house grade to one photo and writes public/images/gym/<output-name>.jpg:
 * longest edge capped (default 1600, use 2400 for the hero), slightly desaturated,
 * high contrast with neutral to slightly warm shadows (they sit with the green
 * and saffron palette; never a blue cast), progressive mozjpeg. Crop before grading.
 *
 * npm run photos:grade -- --rebalance
 *
 * Checks every graded photo in public/images/gym and removes a blue cast from
 * the shadows in place (only when the shadows lean blue by more than 4 levels),
 * leaving them neutral with a slight warmth. Use it when the originals are gone.
 */
import sharp from "sharp";
import { mkdir, readdir, readFile, writeFile } from "node:fs/promises";
import { join } from "node:path";

const outDir = join(process.cwd(), "public", "images", "gym");

// Windows keeps a file locked while libvips caches it; rebalancing rewrites files in place.
sharp.cache(false);

/** Mean red, green and blue of the shadows (luma under 80), sampled small. */
async function shadowMean(file: string): Promise<[number, number, number]> {
  const { data, info } = await sharp(await readFile(file)).resize(200).raw().toBuffer({ resolveWithObject: true });
  const sum = [0, 0, 0];
  let count = 0;
  for (let i = 0; i < data.length; i += info.channels) {
    const [r, g, b] = [data[i], data[i + 1], data[i + 2]];
    if (0.2126 * r + 0.7152 * g + 0.0722 * b < 80) {
      sum[0] += r;
      sum[1] += g;
      sum[2] += b;
      count++;
    }
  }
  return count ? [sum[0] / count, sum[1] / count, sum[2] / count] : [0, 0, 0];
}

async function rebalance() {
  const files = (await readdir(outDir)).filter((file) => file.endsWith(".jpg"));
  for (const file of files) {
    const path = join(outDir, file);
    const [r, g, b] = await shadowMean(path);
    const blueBias = b - (r + g) / 2;
    if (blueBias <= 4) {
      console.log(`${file}: shadows ${r.toFixed(0)},${g.toFixed(0)},${b.toFixed(0)}, no blue cast, unchanged`);
      continue;
    }
    // Move each channel's shadow mean to the shared luma, then add a slight warmth (+1 red, -1 blue).
    const luma = 0.2126 * r + 0.7152 * g + 0.0722 * b;
    const offsets = [luma - r + 1, luma - g, luma - b - 1].map((value) => Math.round(value));
    const buffer = await sharp(await readFile(path))
      .linear([1, 1, 1], offsets)
      .jpeg({ quality: 82, mozjpeg: true, progressive: true })
      .toBuffer();
    await writeFile(path, buffer);
    console.log(`${file}: blue bias ${blueBias.toFixed(1)}, offsets ${offsets.join(",")}, rebalanced`);
  }
}

async function grade(input: string, name: string, maxEdge: string) {
  const max = Number(maxEdge);
  await mkdir(outDir, { recursive: true });
  const output = join(outDir, `${name}.jpg`);

  const info = await sharp(input)
    .rotate()
    .resize({ width: max, height: max, fit: "inside", withoutEnlargement: true })
    .modulate({ saturation: 0.7 })
    // Lifted contrast; red lifted slightly more than blue, so shadows read neutral to warm.
    .linear([1.13, 1.12, 1.1], [-13, -15, -18])
    .jpeg({ quality: 80, mozjpeg: true, progressive: true })
    .toFile(output);

  console.log(`${output}: ${info.width}x${info.height}, ${Math.round(info.size / 1024)} KB`);
}

async function main() {
  const args = process.argv.slice(2);
  if (args[0] === "--rebalance") return rebalance();
  const [input, name, maxEdge = "1600"] = args;
  if (!input || !name) {
    throw new Error("Usage: npm run photos:grade -- <input-image> <output-name> [max-edge]  |  npm run photos:grade -- --rebalance");
  }
  return grade(input, name, maxEdge);
}

main().catch((error: unknown) => {
  console.error(error instanceof Error ? error.message : error);
  process.exitCode = 1;
});
