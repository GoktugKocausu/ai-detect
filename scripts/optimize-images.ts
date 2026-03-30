/**
 * Tum gorselleri web icin optimize et
 * Max 800px genislik, JPEG quality 82, max ~150KB
 */
import sharp from "sharp";
import * as fs from "fs";
import * as path from "path";

const IMAGES_DIR = path.join(__dirname, "..", "public", "images");
const MAX_WIDTH = 800;
const QUALITY = 82;

async function optimizeDir(dir: string) {
  const files = fs.readdirSync(dir).filter((f) => /\.(jpg|jpeg|png|webp)$/i.test(f));

  for (const file of files) {
    const filePath = path.join(dir, file);
    const sizeBefore = fs.statSync(filePath).size;

    try {
      // Read into buffer first to avoid Windows file lock issues
      const input = fs.readFileSync(filePath);
      const buffer = await sharp(input)
        .resize(MAX_WIDTH, undefined, { withoutEnlargement: true })
        .jpeg({ quality: QUALITY, mozjpeg: true })
        .toBuffer();

      fs.writeFileSync(filePath, buffer);
      const sizeAfter = buffer.length;
      const saved = (((sizeBefore - sizeAfter) / sizeBefore) * 100).toFixed(0);
      console.log(
        `  ${file}: ${(sizeBefore / 1024).toFixed(0)}KB → ${(sizeAfter / 1024).toFixed(0)}KB (-%${saved})`
      );
    } catch (err: any) {
      console.warn(`  ✗ ${file}: ${err.message}`);
    }
  }
}

async function main() {
  console.log("=== Gorsel Optimizasyonu ===\n");

  console.log("AI gorseller:");
  await optimizeDir(path.join(IMAGES_DIR, "ai"));

  console.log("\nGercek gorseller:");
  await optimizeDir(path.join(IMAGES_DIR, "real"));

  // Summary
  let totalSize = 0;
  for (const sub of ["ai", "real"]) {
    const dir = path.join(IMAGES_DIR, sub);
    const files = fs.readdirSync(dir);
    for (const f of files) {
      totalSize += fs.statSync(path.join(dir, f)).size;
    }
  }
  console.log(`\nToplam: ${(totalSize / 1024 / 1024).toFixed(1)}MB`);
}

main().catch(console.error);
