/**
 * AI mi Gerçek mi? — Image Rebuild Tool
 *
 * Denetim sonuçlarını (audit.json) alır, kaliteli görselleri filtreler,
 * dosyaları yeniden numaralandırır ve images.ts'i yeniden oluşturur.
 *
 * Kullanım: npx tsx scripts/rebuild-images.ts
 *
 * audit.json formatı:
 * {
 *   "ai": [ { "id": 1, "file": "ai_001.jpg", "quality": 4, "desc": "...", "actuallyAI": true, "explanation": "..." } ],
 *   "real": [ { "id": 1, "file": "real_001.jpg", "quality": 4, "desc": "...", "actuallyReal": true, "explanation": "..." } ]
 * }
 */

import * as fs from "fs";
import * as path from "path";

const AUDIT_FILE = path.join(__dirname, "audit.json");
const IMAGES_DIR = path.join(__dirname, "..", "public", "images");
const DATA_DIR = path.join(__dirname, "..", "src", "data");
const IMAGES_TS = path.join(DATA_DIR, "images.ts");
const CATEGORIES_TS = path.join(DATA_DIR, "imageCategories.ts");

const MIN_QUALITY = 3; // Minimum kalite skoru (3-5 arası tutulur)

interface AuditEntry {
  id: number;
  file: string;
  quality: number;
  desc: string;
  actuallyAI?: boolean;
  actuallyReal?: boolean;
  explanation: string;
  category?: string;
}

interface AuditData {
  ai: AuditEntry[];
  real: AuditEntry[];
}

function main() {
  if (!fs.existsSync(AUDIT_FILE)) {
    console.error("❌ audit.json bulunamadı! Önce denetimi tamamlayın.");
    process.exit(1);
  }

  const audit: AuditData = JSON.parse(fs.readFileSync(AUDIT_FILE, "utf-8"));

  // Filter quality images
  const goodAI = audit.ai
    .filter((e) => e.quality >= MIN_QUALITY && e.actuallyAI !== false && e.explanation !== "REMOVE");
  const goodReal = audit.real
    .filter((e) => e.quality >= MIN_QUALITY && e.actuallyReal !== false && e.explanation !== "REMOVE");

  console.log("=== Denetim Sonuçları ===");
  console.log(`AI:   ${goodAI.length}/${audit.ai.length} kaliteli (${audit.ai.length - goodAI.length} çıkarıldı)`);
  console.log(`Real: ${goodReal.length}/${audit.real.length} kaliteli (${audit.real.length - goodReal.length} çıkarıldı)`);
  console.log(`Toplam: ${goodAI.length + goodReal.length} görsel\n`);

  // Quality distribution
  for (const [label, arr] of [["AI", goodAI], ["Real", goodReal]] as const) {
    const dist: Record<number, number> = {};
    for (const e of arr) { dist[e.quality] = (dist[e.quality] || 0) + 1; }
    console.log(`${label} kalite dağılımı:`, Object.entries(dist).sort().map(([k, v]) => `${k}★: ${v}`).join(", "));
  }
  console.log();

  // Rename files: ai_001.jpg, ai_002.jpg, ...
  const aiDir = path.join(IMAGES_DIR, "ai");
  const realDir = path.join(IMAGES_DIR, "real");
  const tempDir = path.join(IMAGES_DIR, "_temp");

  // Create temp dir for safe renaming
  fs.mkdirSync(path.join(tempDir, "ai"), { recursive: true });
  fs.mkdirSync(path.join(tempDir, "real"), { recursive: true });

  // Copy good AI images to temp with new names
  let aiCount = 0;
  const aiEntries: { newFile: string; entry: AuditEntry }[] = [];
  for (const entry of goodAI) {
    const src = path.join(aiDir, entry.file);
    if (!fs.existsSync(src)) {
      console.warn(`⚠ Dosya bulunamadı: ${entry.file}`);
      continue;
    }
    aiCount++;
    const newFile = `ai_${String(aiCount).padStart(3, "0")}.jpg`;
    fs.copyFileSync(src, path.join(tempDir, "ai", newFile));
    aiEntries.push({ newFile, entry });
  }

  // Copy good real images to temp with new names
  let realCount = 0;
  const realEntries: { newFile: string; entry: AuditEntry }[] = [];
  for (const entry of goodReal) {
    const src = path.join(realDir, entry.file);
    if (!fs.existsSync(src)) {
      console.warn(`⚠ Dosya bulunamadı: ${entry.file}`);
      continue;
    }
    realCount++;
    const newFile = `real_${String(realCount).padStart(3, "0")}.jpg`;
    fs.copyFileSync(src, path.join(tempDir, "real", newFile));
    realEntries.push({ newFile, entry });
  }

  // Replace original dirs with temp
  fs.rmSync(aiDir, { recursive: true });
  fs.rmSync(realDir, { recursive: true });
  fs.renameSync(path.join(tempDir, "ai"), aiDir);
  fs.renameSync(path.join(tempDir, "real"), realDir);
  fs.rmSync(tempDir, { recursive: true, force: true });

  console.log(`\n✓ Dosyalar yeniden numaralandırıldı: ${aiCount} AI + ${realCount} Real`);

  // Generate images.ts
  let id = 1;
  const imageLines: string[] = [];

  for (const { newFile, entry } of aiEntries) {
    const exp = entry.explanation.replace(/"/g, '\\"');
    imageLines.push(`  { id: ${id++}, src: "/images/ai/${newFile}", isAI: true, explanation: "${exp}" }`);
  }

  for (const { newFile, entry } of realEntries) {
    const exp = entry.explanation.replace(/"/g, '\\"');
    imageLines.push(`  { id: ${id++}, src: "/images/real/${newFile}", isAI: false, explanation: "${exp}" }`);
  }

  const imagesTs = `export type ImageCategory = "portre" | "manzara" | "hayvan" | "mimari" | "sanat";

export interface CategoryDef {
  id: ImageCategory | "karisik";
  label: string;
  icon: string;
  color: string;
}

export const CATEGORIES: CategoryDef[] = [
  { id: "karisik",  label: "Karışık",  icon: "🎲", color: "var(--accent-teal)" },
  { id: "portre",   label: "Portre",   icon: "🧑", color: "var(--accent-purple)" },
  { id: "manzara",  label: "Manzara",  icon: "🏔️", color: "var(--accent-teal)" },
  { id: "hayvan",   label: "Hayvan",   icon: "🐾", color: "var(--accent-pink)" },
  { id: "mimari",   label: "Mimari",   icon: "🏛️", color: "var(--accent-gold)" },
  { id: "sanat",    label: "Sanat",    icon: "🎨", color: "var(--accent-purple)" },
];

export interface ImageItem {
  id: number;
  src: string;
  isAI: boolean;
  explanation: string;
}

export const images: ImageItem[] = [
${imageLines.join(",\n")}
];

export function getShuffledImages(count = 10, category?: ImageCategory | "karisik"): ImageItem[] {
  let pool = images;

  // Category filter
  if (category && category !== "karisik") {
    const { getImageCategory } = require("./imageCategories");
    pool = images.filter((img) => getImageCategory(img.id) === category);
    if (pool.length < count * 2) pool = images; // fallback if not enough
  }

  const aiPool = pool.filter((img) => img.isAI);
  const realPool = pool.filter((img) => !img.isAI);

  // Balanced selection: ~half AI, ~half real
  const half = Math.floor(count / 2);
  const shuffledAI = [...aiPool].sort(() => Math.random() - 0.5).slice(0, half);
  const shuffledReal = [...realPool].sort(() => Math.random() - 0.5).slice(0, count - half);

  return [...shuffledAI, ...shuffledReal].sort(() => Math.random() - 0.5);
}
`;

  fs.writeFileSync(IMAGES_TS, imagesTs, "utf-8");
  console.log(`✓ images.ts güncellendi (${id - 1} görsel)`);

  // Generate imageCategories.ts based on descriptions
  const categoryMap: Record<number, string> = {};
  id = 1;

  for (const { entry } of aiEntries) {
    const cat = guessCategory(entry.desc, entry.category);
    categoryMap[id++] = cat;
  }
  for (const { entry } of realEntries) {
    const cat = guessCategory(entry.desc, entry.category);
    categoryMap[id++] = cat;
  }

  const catLines = Object.entries(categoryMap)
    .map(([k, v]) => `  ${k}: "${v}"`)
    .join(",\n");

  const categoriesTs = `import type { ImageCategory } from "./images";

const categoryMap: Record<number, ImageCategory> = {
${catLines}
};

export function getImageCategory(id: number): ImageCategory {
  return categoryMap[id] || "portre";
}
`;

  fs.writeFileSync(CATEGORIES_TS, categoriesTs, "utf-8");
  console.log(`✓ imageCategories.ts güncellendi`);

  // Summary
  const totalSize = getDirSize(aiDir) + getDirSize(realDir);
  console.log(`\n=== SONUÇ ===`);
  console.log(`AI: ${aiCount} | Real: ${realCount} | Toplam: ${aiCount + realCount}`);
  console.log(`Boyut: ${(totalSize / 1024 / 1024).toFixed(1)}MB`);
}

function guessCategory(desc: string, explicit?: string): string {
  if (explicit && ["portre", "manzara", "hayvan", "mimari", "sanat"].includes(explicit)) {
    return explicit;
  }

  const d = desc.toLowerCase();
  if (d.match(/person|woman|man|girl|boy|portrait|face|selfie|people|child|baby|elderly|model|headshot/)) return "portre";
  if (d.match(/landscape|mountain|ocean|sea|lake|river|forest|sunset|sunrise|sky|field|nature|waterfall|valley|beach|snow|desert/)) return "manzara";
  if (d.match(/cat|dog|bird|animal|pet|horse|fox|deer|fish|bear|lion|tiger|owl|butterfly|insect|wildlife/)) return "hayvan";
  if (d.match(/building|architecture|city|street|bridge|tower|church|mosque|castle|house|skyline|urban|interior|room|stair/)) return "mimari";
  if (d.match(/art|paint|surreal|abstract|fantasy|digital|illustration|sculpture|statue|museum|creative/)) return "sanat";

  return "portre"; // default
}

function getDirSize(dir: string): number {
  let total = 0;
  for (const f of fs.readdirSync(dir)) {
    total += fs.statSync(path.join(dir, f)).size;
  }
  return total;
}

main();
