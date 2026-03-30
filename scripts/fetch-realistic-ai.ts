/**
 * AI mi Gerçek mi? — Fotogerçekçi AI Görsel Çekici
 *
 * Sadece gerçek fotoğrafa benzeyen AI görselleri çeker.
 * Fantasy, anime, surreal, sanatsal içerikler filtrelenir.
 * Reddit arama API'si ile "photorealistic" anahtar kelimesi kullanılır.
 *
 * Önce mevcut cheesy görselleri temizler (ai_097+), sonra yeni çeker.
 *
 * Kullanım: npx tsx scripts/fetch-realistic-ai.ts
 */

import * as fs from "fs";
import * as path from "path";
import * as https from "https";

const OUTPUT_DIR = path.join(__dirname, "..", "public", "images", "ai");
const USER_AGENT = "AI-Detect-Game/1.0 (educational project)";
const MIN_UPVOTES = 20;
const MAX_PAGES = 10;
const PAGE_SIZE = 100;
const SLEEP_PAGE = 2500;
const SLEEP_DOWNLOAD = 300;

// ─── Fotogerçekçi AI kaynakları ─────────────────────────
// Strateji: Subreddit + arama terimi kombinasyonu
interface SourceConfig {
  sub: string;
  searchQuery?: string; // Reddit search query (sub içinde arama)
  target: number;
  sort?: string;
  time?: string;
}

const SOURCES: SourceConfig[] = [
  // Arama bazlı — "photorealistic" içerikler
  { sub: "midjourney", searchQuery: "photorealistic", target: 40, sort: "top", time: "all" },
  { sub: "midjourney", searchQuery: "realistic photo", target: 40, sort: "top", time: "all" },
  { sub: "midjourney", searchQuery: "photography", target: 30, sort: "top", time: "all" },
  { sub: "midjourney", searchQuery: "portrait photo", target: 30, sort: "top", time: "year" },
  { sub: "midjourney", searchQuery: "street photography", target: 20, sort: "top", time: "all" },
  { sub: "midjourney", searchQuery: "candid", target: 15, sort: "top", time: "all" },

  { sub: "StableDiffusion", searchQuery: "photorealistic", target: 40, sort: "top", time: "all" },
  { sub: "StableDiffusion", searchQuery: "realistic photo", target: 30, sort: "top", time: "all" },
  { sub: "StableDiffusion", searchQuery: "photography", target: 30, sort: "top", time: "all" },

  { sub: "FluxAI", searchQuery: "photorealistic", target: 30, sort: "top", time: "all" },
  { sub: "FluxAI", searchQuery: "photo", target: 25, sort: "top", time: "all" },
  { sub: "FluxAI", searchQuery: "realistic", target: 25, sort: "top", time: "all" },

  { sub: "comfyui", searchQuery: "photorealistic", target: 25, sort: "top", time: "all" },
  { sub: "comfyui", searchQuery: "realistic portrait", target: 20, sort: "top", time: "all" },

  // Fotogerçekçi AI'a özel subredditler
  { sub: "AIPhotography", target: 50, sort: "top", time: "all" },
  { sub: "AIPhotography", target: 30, sort: "hot" },
  { sub: "AIrealism", target: 40, sort: "top", time: "all" },
  { sub: "DefocusAI", target: 30, sort: "top", time: "all" },

  // Genel ama arama ile
  { sub: "dalle", searchQuery: "photorealistic", target: 20, sort: "top", time: "all" },
  { sub: "dalle", searchQuery: "realistic", target: 20, sort: "top", time: "all" },
];

// ─── Başlık filtreleri ───────────────────────────────────
// Bu kelimeler başlıkta varsa ATLA (cheesy/sanatsal içerik)
const TITLE_BLACKLIST = [
  /\banime\b/i,
  /\bcartoon\b/i,
  /\bfantasy\b/i,
  /\bsurreal\b/i,
  /\babstract\b/i,
  /\bpainting\b/i,
  /\billustration\b/i,
  /\bcomic\b/i,
  /\bpixel\b/i,
  /\b3d render\b/i,
  /\bconcept art\b/i,
  /\blogo\b/i,
  /\bposter\b/i,
  /\bwallpaper\b/i,
  /\bmeme\b/i,
  /\bfunny\b/i,
  /\bgta\b/i,
  /\bvideo game\b/i,
  /\bgame\b/i,
  /\bminecraft\b/i,
  /\bdragon\b/i,
  /\bmagic\b/i,
  /\bwizard\b/i,
  /\bmonster\b/i,
  /\brobot\b/i,
  /\bcyberpunk\b/i,
  /\bsteampunk\b/i,
  /\bsci-?fi\b/i,
  /\bspace\b/i,
  /\balien\b/i,
  /\bskeleton\b/i,
  /\bskull\b/i,
  /\bzombie\b/i,
  /\bhorror\b/i,
  /\bnightmare\b/i,
  /\btext\b/i,
  /\btypography\b/i,
  /\bicon\b/i,
  /\bsticker\b/i,
  /\bchibi\b/i,
  /\bvoxel\b/i,
  /\blow poly\b/i,
  /\bstylized\b/i,
  /\bdream\b/i,
  /\bpsychedelic\b/i,
  /\bsurrealism\b/i,
  /\boil paint/i,
  /\bwatercolor/i,
  /\bdigital art\b/i,
];

// Bu kelimeler varsa BONUS puan (daha gerçekçi olma ihtimali yüksek)
const TITLE_WHITELIST = [
  /\bphoto\b/i,
  /\bphotorealistic\b/i,
  /\brealistic\b/i,
  /\bphotography\b/i,
  /\bportrait\b/i,
  /\bcandid\b/i,
  /\bstreet\b/i,
  /\bnature\b/i,
  /\blandscape\b/i,
  /\bcity\b/i,
  /\bfood\b/i,
  /\banimal\b/i,
  /\bcat\b/i,
  /\bdog\b/i,
  /\bperson\b/i,
  /\bwoman\b/i,
  /\bman\b/i,
  /\bface\b/i,
  /\bshot on\b/i,
  /\b35mm\b/i,
  /\b50mm\b/i,
  /\b85mm\b/i,
  /\bcanon\b/i,
  /\bnikon\b/i,
  /\bsony\b/i,
  /\bfuji/i,
  /\bleica\b/i,
  /\bbokeh\b/i,
  /\bdepth of field\b/i,
  /\braw\b/i,
  /\bhyperrealistic\b/i,
];

function titleScore(title: string): number {
  // Kara listede varsa -1 (atla)
  for (const rx of TITLE_BLACKLIST) {
    if (rx.test(title)) return -1;
  }
  // Beyaz liste puanı
  let score = 0;
  for (const rx of TITLE_WHITELIST) {
    if (rx.test(title)) score++;
  }
  return score;
}

// ─── Helpers ─────────────────────────────────────────────
function fetchJSON(url: string): Promise<any> {
  return new Promise((resolve, reject) => {
    const req = https.get(url, { headers: { "User-Agent": USER_AGENT } }, (res) => {
      if (res.statusCode && res.statusCode >= 300 && res.statusCode < 400 && res.headers.location) {
        fetchJSON(res.headers.location).then(resolve).catch(reject);
        return;
      }
      if (res.statusCode === 429) { reject(new Error("RATE_LIMITED")); return; }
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

// ─── Sharp ───────────────────────────────────────────────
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
  realisticScore: number;
}

async function scrapeSource(config: SourceConfig): Promise<RedditImage[]> {
  const { sub, searchQuery, target, sort = "top", time = "all" } = config;
  const results: RedditImage[] = [];
  const seenUrls = new Set<string>();
  let after: string | null = null;

  const label = searchQuery ? `r/${sub} [${searchQuery}]` : `r/${sub}`;
  console.log(`\n  [${label}] Hedef: ${target} (${sort}/${time})`);

  for (let page = 0; page < MAX_PAGES && results.length < target * 2; page++) {
    let url: string;
    if (searchQuery) {
      url = `https://www.reddit.com/r/${sub}/search.json?q=${encodeURIComponent(searchQuery)}&restrict_sr=on&sort=${sort}&t=${time}&limit=${PAGE_SIZE}`;
    } else {
      url = `https://www.reddit.com/r/${sub}/${sort}.json?t=${time}&limit=${PAGE_SIZE}`;
    }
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

        const score = titleScore(p.title || "");
        if (score < 0) continue; // Kara listede

        seenUrls.add(imgUrl);
        results.push({ url: imgUrl, title: p.title || "", ups: p.ups, realisticScore: score });
        found++;
      }

      process.stdout.write(`    sayfa ${page + 1}: +${found} (toplam: ${results.length})\n`);
      if (!after) break;
    } catch (err: any) {
      if (err.message === "RATE_LIMITED") {
        console.warn("    rate limited, 10sn bekleniyor...");
        await sleep(10000);
        page--;
      } else {
        console.warn(`    hata: ${err.message}`);
      }
    }
    await sleep(SLEEP_PAGE);
  }

  // Gerçekçilik skoru + upvote'a göre sırala
  results.sort((a, b) => {
    const scoreDiff = b.realisticScore - a.realisticScore;
    if (scoreDiff !== 0) return scoreDiff;
    return b.ups - a.ups;
  });

  console.log(`    -> ${Math.min(results.length, target)} secildi (${results.length} adaydan)`);
  return results.slice(0, target);
}

// ─── Main ────────────────────────────────────────────────
async function main() {
  const startTime = Date.now();

  // Önce eski cheesy görselleri temizle (ai_097+)
  console.log("=== Fotogercekcisi AI Gorsel Cekici ===\n");
  console.log("Eski gorseller temizleniyor (ai_097+)...");
  const existingFiles = fs.readdirSync(OUTPUT_DIR).filter(f => f.match(/^ai_\d+\.jpg$/));
  let removed = 0;
  for (const f of existingFiles) {
    const num = parseInt(f.match(/ai_(\d+)\.jpg/)![1], 10);
    if (num > 96) {
      fs.unlinkSync(path.join(OUTPUT_DIR, f));
      removed++;
    }
  }
  console.log(`  ${removed} eski gorsel silindi\n`);

  // Tüm URL'leri topla
  const allImages: RedditImage[] = [];
  const globalUrls = new Set<string>();

  for (const config of SOURCES) {
    const images = await scrapeSource(config);
    for (const img of images) {
      if (!globalUrls.has(img.url)) {
        globalUrls.add(img.url);
        allImages.push(img);
      }
    }
  }

  // Gerçekçilik skoruna göre sırala
  allImages.sort((a, b) => {
    const scoreDiff = b.realisticScore - a.realisticScore;
    if (scoreDiff !== 0) return scoreDiff;
    return b.ups - a.ups;
  });

  console.log(`\n  Toplam ${allImages.length} benzersiz aday (blacklist sonrasi)`);
  console.log("  Indirme basliyor...\n");

  // Mevcut dosya boyutları (duplicate kontrolü)
  const existingSizes = new Set<number>();
  for (const f of fs.readdirSync(OUTPUT_DIR)) {
    existingSizes.add(fs.statSync(path.join(OUTPUT_DIR, f)).size);
  }

  let idx = 96; // ai_097'den başla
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

      const newSize = fs.statSync(destPath).size;
      if (existingSizes.has(newSize)) {
        fs.unlinkSync(destPath);
        idx--;
        skipped++;
        continue;
      }

      existingSizes.add(newSize);
      downloaded++;

      if (downloaded % 25 === 0) {
        console.log(`  ... ${downloaded} indirildi (${skipped} atl., ${failed} basarisiz) | son: "${img.title.slice(0, 50)}"`);
      }
    } catch {
      idx--;
      failed++;
    }
    await sleep(SLEEP_DOWNLOAD);
  }

  const elapsed = ((Date.now() - startTime) / 1000).toFixed(0);
  let totalSize = 0;
  for (const f of fs.readdirSync(OUTPUT_DIR)) {
    totalSize += fs.statSync(path.join(OUTPUT_DIR, f)).size;
  }
  const totalFiles = fs.readdirSync(OUTPUT_DIR).filter(f => f.endsWith(".jpg")).length;

  console.log("\n===================================");
  console.log("  SONUC");
  console.log("===================================");
  console.log(`  Yeni indirilen: ${downloaded}`);
  console.log(`  Atlanan (duplicate): ${skipped}`);
  console.log(`  Basarisiz: ${failed}`);
  console.log(`  Toplam AI gorseli: ${totalFiles} (96 eski + ${downloaded} yeni)`);
  console.log(`  AI klasoru boyutu: ${(totalSize / 1024 / 1024).toFixed(1)}MB`);
  console.log(`  Sure: ${elapsed}sn`);
  console.log(`\n  Sonraki adim: Yeni gorselleri audit edin.`);
}

main().catch(console.error);
