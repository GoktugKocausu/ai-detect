/**
 * AI mi Gerçek mi? — Ek AI Görsel Çekici
 *
 * Mevcut görselleri silmeden, yeni AI görselleri ekler.
 * Numaralama mevcut son dosyadan devam eder.
 * images.ts'e dokunmaz — sonra audit + rebuild yapılmalı.
 *
 * Kullanım: npx tsx scripts/fetch-more-ai.ts
 */

import * as fs from "fs";
import * as path from "path";
import * as https from "https";

const OUTPUT_DIR = path.join(__dirname, "..", "public", "images", "ai");
const USER_AGENT = "AI-Detect-Game/1.0 (educational project)";
const MIN_UPVOTES = 30; // Biraz düşürdük — daha fazla görsel yakalayalım
const MAX_PAGES = 10;
const PAGE_SIZE = 100;
const SLEEP_PAGE = 2500;
const SLEEP_DOWNLOAD = 300;

// Farklı sort/time kombinasyonlarıyla daha fazla görsel çekelim
interface SubConfig {
  sub: string;
  target: number;
  sort?: string;
  time?: string;
}

const AI_SUBS: SubConfig[] = [
  // Ana kaynaklar — "hot" ve "new" ile farklı görseller çekelim
  { sub: "midjourney", target: 50, sort: "hot" },
  { sub: "midjourney", target: 50, sort: "new" },
  { sub: "midjourney", target: 40, sort: "top", time: "month" },
  { sub: "StableDiffusion", target: 50, sort: "hot" },
  { sub: "StableDiffusion", target: 40, sort: "new" },
  { sub: "StableDiffusion", target: 40, sort: "top", time: "month" },
  { sub: "aiArt", target: 40, sort: "hot" },
  { sub: "aiArt", target: 40, sort: "top", time: "month" },
  { sub: "AIGenArt", target: 30, sort: "hot" },
  { sub: "AIGenArt", target: 30, sort: "top", time: "month" },
  { sub: "dalle", target: 30, sort: "hot" },
  { sub: "dalle", target: 20, sort: "top", time: "month" },
  { sub: "comfyui", target: 30, sort: "hot" },
  { sub: "FluxAI", target: 30, sort: "hot" },
  { sub: "FluxAI", target: 20, sort: "top", time: "month" },
  // Ek subredditler
  { sub: "aigenerated", target: 30, sort: "top", time: "all" },
  { sub: "ChatGPT", target: 20, sort: "top", time: "all" }, // DALL-E paylaşımları
  { sub: "singularity", target: 15, sort: "top", time: "all" },
];

// ─── Mevcut dosyaları tara ──────────────────────────────
function getExistingMaxIndex(): number {
  if (!fs.existsSync(OUTPUT_DIR)) {
    fs.mkdirSync(OUTPUT_DIR, { recursive: true });
    return 0;
  }
  const files = fs.readdirSync(OUTPUT_DIR).filter(f => f.match(/^ai_\d+\.jpg$/));
  if (files.length === 0) return 0;
  const nums = files.map(f => parseInt(f.match(/ai_(\d+)\.jpg/)![1], 10));
  return Math.max(...nums);
}

// Mevcut dosyaların hash'lerini al (duplicate kontrolü)
function getExistingFileSizes(): Set<number> {
  const sizes = new Set<number>();
  if (!fs.existsSync(OUTPUT_DIR)) return sizes;
  for (const f of fs.readdirSync(OUTPUT_DIR)) {
    const stat = fs.statSync(path.join(OUTPUT_DIR, f));
    sizes.add(stat.size);
  }
  return sizes;
}

// ─── Helpers ─────────────────────────────────────────────
function fetchJSON(url: string): Promise<any> {
  return new Promise((resolve, reject) => {
    const req = https.get(url, { headers: { "User-Agent": USER_AGENT } }, (res) => {
      if (res.statusCode && res.statusCode >= 300 && res.statusCode < 400 && res.headers.location) {
        fetchJSON(res.headers.location).then(resolve).catch(reject);
        return;
      }
      if (res.statusCode === 429) {
        reject(new Error("RATE_LIMITED"));
        return;
      }
      let data = "";
      res.on("data", (chunk) => (data += chunk));
      res.on("end", () => {
        try { resolve(JSON.parse(data)); }
        catch { reject(new Error(`JSON parse error: ${data.slice(0, 200)}`)); }
      });
    });
    req.on("error", reject);
    req.setTimeout(20000, () => { req.destroy(); reject(new Error("Timeout")); });
  });
}

function downloadFile(url: string, dest: string): Promise<void> {
  return new Promise((resolve, reject) => {
    const req = https.get(url, { headers: { "User-Agent": USER_AGENT } }, (res) => {
      if (res.statusCode && res.statusCode >= 300 && res.statusCode < 400 && res.headers.location) {
        downloadFile(res.headers.location, dest).then(resolve).catch(reject);
        return;
      }
      if (res.statusCode !== 200) { reject(new Error(`HTTP ${res.statusCode}`)); return; }
      const stream = fs.createWriteStream(dest);
      res.pipe(stream);
      stream.on("finish", () => { stream.close(); resolve(); });
    });
    req.on("error", reject);
    req.setTimeout(30000, () => { req.destroy(); reject(new Error("Download timeout")); });
  });
}

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

function extractImageUrl(p: any): string {
  if (p.post_hint === "image" && p.url) return p.url;
  if (p.media_metadata) {
    const keys = Object.keys(p.media_metadata);
    if (keys.length > 0) {
      const first = p.media_metadata[keys[0]];
      if (first?.s?.u) return first.s.u.replace(/&amp;/g, "&");
    }
  }
  if (p.preview?.images?.[0]?.source?.url) {
    return p.preview.images[0].source.url.replace(/&amp;/g, "&");
  }
  return "";
}

// ─── Sharp Optimize ──────────────────────────────────────
let sharpLib: any;
try { sharpLib = require("sharp"); } catch {}

async function downloadAndOptimize(url: string, dest: string): Promise<boolean> {
  await downloadFile(url, dest);
  const stats = fs.statSync(dest);
  if (stats.size < 5000) { fs.unlinkSync(dest); return false; }

  if (sharpLib) {
    try {
      const input = fs.readFileSync(dest);
      const buffer = await sharpLib(input)
        .resize(800, undefined, { withoutEnlargement: true })
        .jpeg({ quality: 82, mozjpeg: true })
        .toBuffer();
      fs.writeFileSync(dest, buffer);
    } catch { /* orijinali koru */ }
  }
  return true;
}

// ─── Scraper ─────────────────────────────────────────────
interface RedditImage {
  url: string;
  title: string;
  ups: number;
}

async function scrapeSubreddit(config: SubConfig): Promise<RedditImage[]> {
  const { sub, target, sort = "top", time = "year" } = config;
  const results: RedditImage[] = [];
  const seenUrls = new Set<string>();
  let after: string | null = null;

  console.log(`\n  [r/${sub}] Hedef: ${target} (${sort}/${time})`);

  for (let page = 0; page < MAX_PAGES && results.length < target; page++) {
    let url = `https://www.reddit.com/r/${sub}/${sort}.json?t=${time}&limit=${PAGE_SIZE}`;
    if (after) url += `&after=${after}`;

    try {
      const data = await fetchJSON(url);
      const posts = data?.data?.children || [];
      after = data?.data?.after || null;

      let found = 0;
      for (const post of posts) {
        const p = post.data;
        if (p.over_18) continue;
        if (p.ups < MIN_UPVOTES) continue;

        const imgUrl = extractImageUrl(p);
        if (!imgUrl) continue;
        if (!imgUrl.match(/\.(jpg|jpeg|png|webp)(\?.*)?$/i) && !imgUrl.includes("redd.it")) continue;
        if (seenUrls.has(imgUrl)) continue;

        seenUrls.add(imgUrl);
        results.push({ url: imgUrl, title: p.title || "", ups: p.ups });
        found++;
      }

      process.stdout.write(`    sayfa ${page + 1}: +${found} (toplam: ${results.length}/${target})\n`);
      if (!after) break;
    } catch (err: any) {
      if (err.message === "RATE_LIMITED") {
        console.warn("    ⚠ Rate limited, 10sn bekleniyor...");
        await sleep(10000);
        page--;
      } else {
        console.warn(`    ✗ Hata: ${err.message}`);
      }
    }
    await sleep(SLEEP_PAGE);
  }

  results.sort((a, b) => b.ups - a.ups);
  console.log(`    → ${results.length} aday toplandı`);
  return results.slice(0, target);
}

// ─── Main ────────────────────────────────────────────────
async function main() {
  const startTime = Date.now();
  const startIdx = getExistingMaxIndex();
  const existingSizes = getExistingFileSizes();

  console.log("=== Ek AI Görsel Çekici ===");
  console.log(`  Mevcut AI görseller: ${startIdx}`);
  console.log(`  Hedef: +200 yeni AI görseli\n`);

  // Tüm URL'leri topla (global dedup)
  const allImages: RedditImage[] = [];
  const globalUrls = new Set<string>();

  for (const config of AI_SUBS) {
    const images = await scrapeSubreddit(config);
    for (const img of images) {
      if (!globalUrls.has(img.url)) {
        globalUrls.add(img.url);
        allImages.push(img);
      }
    }
  }

  // Upvote'a göre sırala — en iyileri önce indir
  allImages.sort((a, b) => b.ups - a.ups);
  console.log(`\n  Toplam ${allImages.length} benzersiz aday URL toplandı`);
  console.log("  İndirme başlıyor...\n");

  let idx = startIdx;
  let downloaded = 0;
  let skipped = 0;
  let failed = 0;

  for (const img of allImages) {
    idx++;
    const filename = `ai_${String(idx).padStart(3, "0")}.jpg`;
    const destPath = path.join(OUTPUT_DIR, filename);

    try {
      const ok = await downloadAndOptimize(img.url, destPath);
      if (!ok) { idx--; failed++; continue; }

      // Duplicate kontrolü — aynı boyuttaki dosyayı atla
      const newSize = fs.statSync(destPath).size;
      if (existingSizes.has(newSize)) {
        fs.unlinkSync(destPath);
        idx--;
        skipped++;
        continue;
      }

      existingSizes.add(newSize);
      downloaded++;

      if (downloaded % 20 === 0) {
        console.log(`  ... ${downloaded} indirildi (${skipped} atlandı, ${failed} başarısız)`);
      }
    } catch {
      idx--;
      failed++;
    }
    await sleep(SLEEP_DOWNLOAD);
  }

  const elapsed = ((Date.now() - startTime) / 1000).toFixed(0);

  // Toplam boyut
  let totalSize = 0;
  for (const f of fs.readdirSync(OUTPUT_DIR)) {
    totalSize += fs.statSync(path.join(OUTPUT_DIR, f)).size;
  }

  const totalFiles = fs.readdirSync(OUTPUT_DIR).filter(f => f.endsWith(".jpg")).length;

  console.log("\n═══════════════════════════════════");
  console.log("  SONUÇ");
  console.log("═══════════════════════════════════");
  console.log(`  Yeni indirilen: ${downloaded}`);
  console.log(`  Atlanan (duplicate): ${skipped}`);
  console.log(`  Başarısız: ${failed}`);
  console.log(`  Toplam AI görseli: ${totalFiles}`);
  console.log(`  AI klasörü boyutu: ${(totalSize / 1024 / 1024).toFixed(1)}MB`);
  console.log(`  Süre: ${elapsed}sn`);
  console.log(`\n  ⚠ Sonraki adım: Yeni görselleri audit edin, sonra rebuild-images.ts çalıştırın.`);
}

main().catch(console.error);
