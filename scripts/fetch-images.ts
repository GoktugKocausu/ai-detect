/**
 * AI mi Gercek mi? - Reddit Bulk Scraper v4
 *
 * Hedef: 500+ gorsel (250 AI + 250 Gercek)
 * Reddit JSON API + pagination (after) ile sayfa sayfa tarama
 * Sharp ile otomatik optimize (800px, JPEG 82)
 *
 * Kullanim:  npx tsx scripts/fetch-images.ts
 */

import * as fs from "fs";
import * as path from "path";
import * as https from "https";

// ─── Config ───────────────────────────────────────────────
const OUTPUT_DIR = path.join(__dirname, "..", "public", "images");
const DATA_FILE = path.join(__dirname, "..", "src", "data", "images.ts");
const USER_AGENT = "AI-Detect-Game/1.0 (educational project)";
const MIN_UPVOTES = 50;
const MAX_PAGES = 8; // Her subreddit icin max sayfa (8 x 100 = 800 post taranir)
const PAGE_SIZE = 100;
const SLEEP_PAGE = 2500; // Sayfalar arasi bekleme (ms) — Reddit rate limit
const SLEEP_DOWNLOAD = 300; // Indirmeler arasi bekleme (ms)

// ─── Subreddit tanimlari ─────────────────────────────────
interface SubConfig {
  sub: string;
  category: string;
  target: number; // Bu subreddit'ten hedef gorsel sayisi
  sort?: string; // top (default) | hot | new
  time?: string; // year (default) | all | month
}

const AI_SUBS: SubConfig[] = [
  { sub: "midjourney", category: "mixed", target: 60, time: "all" },
  { sub: "StableDiffusion", category: "mixed", target: 50, time: "all" },
  { sub: "aiArt", category: "mixed", target: 50, time: "all" },
  { sub: "AIGenArt", category: "mixed", target: 30, time: "all" },
  { sub: "dalle", category: "mixed", target: 25, time: "all" },
  { sub: "comfyui", category: "mixed", target: 20, time: "all" },
  { sub: "FluxAI", category: "mixed", target: 15, time: "all" },
];

const REAL_SUBS: SubConfig[] = [
  { sub: "itookapicture", category: "portrait", target: 50, time: "year" },
  { sub: "EarthPorn", category: "landscape", target: 50, time: "year" },
  { sub: "FoodPorn", category: "food", target: 30, time: "year" },
  { sub: "CityPorn", category: "city", target: 30, time: "year" },
  { sub: "Aww", category: "animal", target: 30, time: "year" },
  { sub: "NatureIsFuckingLit", category: "animal", target: 20, time: "year" },
  { sub: "AmateurPhotography", category: "mixed", target: 20, time: "all" },
  { sub: "photographs", category: "mixed", target: 20, time: "all" },
];

// ─── Helpers ──────────────────────────────────────────────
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

// ─── Reddit Paginated Scraper ────────────────────────────
interface RedditImage {
  url: string;
  title: string;
  ups: number;
}

function extractImageUrl(p: any): string {
  // 1) Direkt image post
  if (p.post_hint === "image" && p.url) return p.url;
  // 2) Gallery — ilk gorsel
  if (p.media_metadata) {
    const keys = Object.keys(p.media_metadata);
    if (keys.length > 0) {
      const first = p.media_metadata[keys[0]];
      if (first?.s?.u) return first.s.u.replace(/&amp;/g, "&");
    }
  }
  // 3) Preview fallback
  if (p.preview?.images?.[0]?.source?.url) {
    return p.preview.images[0].source.url.replace(/&amp;/g, "&");
  }
  return "";
}

async function scrapeSubreddit(config: SubConfig): Promise<RedditImage[]> {
  const { sub, target, sort = "top", time = "year" } = config;
  const results: RedditImage[] = [];
  const seenUrls = new Set<string>();
  let after: string | null = null;

  console.log(`\n  [r/${sub}] Hedef: ${target} gorsel (${sort}/${time})`);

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

      const pct = Math.min(100, Math.round((results.length / target) * 100));
      process.stdout.write(`    sayfa ${page + 1}: +${found} gorsel (toplam: ${results.length}/${target} — %${pct})\n`);

      if (!after) break; // Son sayfa
    } catch (err: any) {
      if (err.message === "RATE_LIMITED") {
        console.warn("    ⚠ Rate limited, 10sn bekleniyor...");
        await sleep(10000);
        page--; // Tekrar dene
      } else {
        console.warn(`    ✗ Hata: ${err.message}`);
      }
    }
    await sleep(SLEEP_PAGE);
  }

  // Upvote'a gore sirala
  results.sort((a, b) => b.ups - a.ups);
  console.log(`    → ${results.length} gorsel toplandı`);
  return results.slice(0, target);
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

// ─── Hint pools ──────────────────────────────────────────
const AI_HINTS = [
  "Cilt dokusu asiri puruzsuz ve isik gecisleri dogal degil — tipik AI izleri.",
  "Asiri simetrik yuz yapisi ve kusursuz ten — gercek insanlarda bu olmaz.",
  "Sac telleri fizik kurallarina aykiri sekilde akiyor.",
  "Parmak ve el detaylarinda anomaliler var.",
  "Goz bebegi yansimalari simetrik degil.",
  "Kulak ve taki detaylarinda bozulmalar mevcut.",
  "Dis ve dudak hatti tutarsiz.",
  "Detaylara yakindan bakildiginda tekrar eden desenler goruluyor.",
  "Arka plandaki nesneler birbirine karisiyor.",
  "Isik kaynagi yonu golgelerle uyusmuyor.",
  "Doku tekrari var — ayni pattern farkli bolgelerde.",
  "Bokeh efekti asiri duzgun — gercek lenslerde boyle olmaz.",
  "Tabaktaki yansimalar fizik kurallarina uymuyor.",
  "Nesnelerin kenarlari erimis gibi gorunuyor.",
  "Yazi ve tabelalar anlamsiz — AI metin uretmekte zorlanir.",
  "Bina pencerelerinde tekrar eden desenler ve perspektif hatalari.",
  "Tuy ve doku detaylari tekrar eden paternler iceriyor.",
  "Arka plan ile on plan arasindaki keskinlik gecisi dogal degil.",
  "Yuzey yansimalari fiziksel olarak imkansiz.",
  "Giysi detaylari ve desen surekliligi bozuk.",
];

const REAL_HINTS = [
  "Dogal cilt dokusu ve organik isik gecisleri gercek fotograf kaniti.",
  "Deri gozenekleri ve dogal kusurlar gercekligin en guclu kaniti.",
  "Cevre yansimalari goz bebeginde tutarli bir ortam gosteriyor.",
  "Rastgele unsurlar (sac, toz, kusur) dogal dagilim gosteriyor.",
  "Lens distorsiyonu ve dogal isik gradyanlari gerceklige isaret ediyor.",
  "Atmosferik perspektif ve dogal lens flare gercek fotografa isaret ediyor.",
  "Sensore ozgu gurultu deseni dijital kamera izi.",
  "Dogal depth-of-field gercek lens kullanildigini gosteriyor.",
  "Dogal golge gecisleri kamerayla cekildigini dogruluyor.",
  "Isik yansimalari ve doku tutarliligi gercekligin kaniti.",
  "JPEG sikistirma artefaktlari gercek fotograf isareti.",
  "Hareket bulanikligi dogal ve cevresel yansimalar tutarli.",
  "Tuy detaylari organik ve rastgele — tekrar eden patern yok.",
  "Dogal vignetting ve kromatik aberasyon lens isaretleri.",
  "Isik gecisleri fiziksel olarak dogru — golgeler tutarli.",
  "Dogal perspektif ve yansimalar fizik kurallarina uyuyor.",
  "Kumas kivrımlari yercekimine uygun.",
  "Ortam isigi ve yansimalar fiziksel olarak tutarli.",
  "Isik gecisleri yumusak — inverse square law'a uygun.",
  "Arka plandaki detaylar ve perspektif tamamen dogal.",
];

// ─── Generate images.ts ──────────────────────────────────
interface ImageEntry {
  id: number;
  src: string;
  isAI: boolean;
  explanation: string;
}

function generateImageData(entries: ImageEntry[]): string {
  const lines = entries.map(
    (e) =>
      `  { id: ${e.id}, src: "${e.src}", isAI: ${e.isAI}, explanation: "${e.explanation.replace(/"/g, '\\"')}" }`
  );

  return `export interface ImageItem {
  id: number;
  src: string;
  isAI: boolean;
  explanation: string;
}

export const images: ImageItem[] = [
${lines.join(",\n")}
];

export function getShuffledImages(count = 10): ImageItem[] {
  const shuffled = [...images];
  for (let i = shuffled.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
  }
  return shuffled.slice(0, count);
}
`;
}

// ─── Main ─────────────────────────────────────────────────
async function main() {
  const startTime = Date.now();
  console.log("=== AI mi Gercek mi? — Reddit Bulk Scraper v4 ===");
  console.log(`    Hedef: ${AI_SUBS.reduce((s, c) => s + c.target, 0)} AI + ${REAL_SUBS.reduce((s, c) => s + c.target, 0)} Gercek\n`);

  // Temizle
  for (const sub of ["ai", "real"]) {
    const dir = path.join(OUTPUT_DIR, sub);
    if (fs.existsSync(dir)) fs.rmSync(dir, { recursive: true });
    fs.mkdirSync(dir, { recursive: true });
  }

  const entries: ImageEntry[] = [];
  let idCounter = 1;
  const downloadedUrls = new Set<string>();

  // ── AI Gorseller ──
  console.log("═══════════════════════════════════");
  console.log("  AI GORSELLER");
  console.log("═══════════════════════════════════");

  let aiIdx = 0;
  for (const config of AI_SUBS) {
    const images = await scrapeSubreddit(config);

    let downloaded = 0;
    for (const img of images) {
      if (downloadedUrls.has(img.url)) continue;

      aiIdx++;
      const filename = `ai_${String(aiIdx).padStart(3, "0")}.jpg`;
      const destPath = path.join(OUTPUT_DIR, "ai", filename);

      try {
        const ok = await downloadAndOptimize(img.url, destPath);
        if (!ok) { aiIdx--; continue; }

        downloadedUrls.add(img.url);
        downloaded++;
        const size = fs.statSync(destPath).size;

        entries.push({
          id: idCounter++,
          src: `/images/ai/${filename}`,
          isAI: true,
          explanation: AI_HINTS[(aiIdx - 1) % AI_HINTS.length],
        });

        // Her 10 indirmede progress
        if (downloaded % 10 === 0) {
          console.log(`    ... ${downloaded}/${images.length} indirildi`);
        }
      } catch {
        aiIdx--;
      }
      await sleep(SLEEP_DOWNLOAD);
    }
    console.log(`    ✓ r/${config.sub}: ${downloaded} gorsel indirildi`);
  }

  // ── Gercek Gorseller ──
  console.log("\n═══════════════════════════════════");
  console.log("  GERCEK GORSELLER");
  console.log("═══════════════════════════════════");

  let realIdx = 0;
  for (const config of REAL_SUBS) {
    const images = await scrapeSubreddit(config);

    let downloaded = 0;
    for (const img of images) {
      if (downloadedUrls.has(img.url)) continue;

      realIdx++;
      const filename = `real_${String(realIdx).padStart(3, "0")}.jpg`;
      const destPath = path.join(OUTPUT_DIR, "real", filename);

      try {
        const ok = await downloadAndOptimize(img.url, destPath);
        if (!ok) { realIdx--; continue; }

        downloadedUrls.add(img.url);
        downloaded++;
        const size = fs.statSync(destPath).size;

        entries.push({
          id: idCounter++,
          src: `/images/real/${filename}`,
          isAI: false,
          explanation: REAL_HINTS[(realIdx - 1) % REAL_HINTS.length],
        });

        if (downloaded % 10 === 0) {
          console.log(`    ... ${downloaded}/${images.length} indirildi`);
        }
      } catch {
        realIdx--;
      }
      await sleep(SLEEP_DOWNLOAD);
    }
    console.log(`    ✓ r/${config.sub}: ${downloaded} gorsel indirildi`);
  }

  // ── Sonuc ──
  const aiCount = entries.filter((e) => e.isAI).length;
  const realCount = entries.filter((e) => !e.isAI).length;
  const elapsed = ((Date.now() - startTime) / 1000).toFixed(0);

  if (entries.length > 0) {
    fs.writeFileSync(DATA_FILE, generateImageData(entries), "utf-8");
  }

  let totalSize = 0;
  for (const sub of ["ai", "real"]) {
    const dir = path.join(OUTPUT_DIR, sub);
    if (fs.existsSync(dir)) {
      for (const f of fs.readdirSync(dir)) totalSize += fs.statSync(path.join(dir, f)).size;
    }
  }

  console.log("\n═══════════════════════════════════");
  console.log("  SONUC");
  console.log("═══════════════════════════════════");
  console.log(`  Toplam: ${entries.length} gorsel`);
  console.log(`  AI: ${aiCount} | Gercek: ${realCount}`);
  console.log(`  Boyut: ${(totalSize / 1024 / 1024).toFixed(1)}MB`);
  console.log(`  Sure: ${elapsed}sn`);
  console.log(`  images.ts guncellendi.`);
}

main().catch(console.error);
