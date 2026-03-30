/**
 * Denetim sonuçlarını birleştir → audit.json oluştur
 *
 * Bu script, agent çıktılarından JSON dizilerini parse eder ve
 * tek bir audit.json dosyasına birleştirir.
 *
 * Kullanım: npx tsx scripts/compile-audit.ts
 *   veya elle audit.json oluşturup rebuild-images.ts çalıştır
 */

import * as fs from "fs";
import * as path from "path";

const SCRIPTS_DIR = __dirname;
const AUDIT_FILE = path.join(SCRIPTS_DIR, "audit.json");

// Denetim verilerini buraya elle yapıştır veya dosyadan oku
// Aşağıdaki placeholder'ları agent sonuçlarıyla değiştirin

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

function main() {
  // Eğer partial audit dosyaları varsa birleştir
  const partials: { ai: AuditEntry[]; real: AuditEntry[] } = { ai: [], real: [] };

  // ai-audit-*.json dosyalarını oku
  const files = fs.readdirSync(SCRIPTS_DIR).filter(f => f.match(/^audit-(ai|real)-\d+\.json$/));

  for (const file of files) {
    const content = JSON.parse(fs.readFileSync(path.join(SCRIPTS_DIR, file), "utf-8"));
    if (file.startsWith("audit-ai-")) {
      partials.ai.push(...content);
    } else {
      partials.real.push(...content);
    }
  }

  if (partials.ai.length === 0 && partials.real.length === 0) {
    console.log("⚠ Denetim dosyası bulunamadı.");
    console.log("  Beklenen format: scripts/audit-ai-1.json, scripts/audit-ai-2.json, ...");
    console.log("  veya scripts/audit-real-1.json, scripts/audit-real-2.json, ...");
    console.log("\n  Her dosya bir JSON dizisi olmalı:");
    console.log('  [{"id": 1, "file": "ai_001.jpg", "quality": 4, ...}, ...]');
    return;
  }

  // Sort by id
  partials.ai.sort((a, b) => a.id - b.id);
  partials.real.sort((a, b) => a.id - b.id);

  // Remove duplicates by file
  const seen = new Set<string>();
  partials.ai = partials.ai.filter(e => { if (seen.has(e.file)) return false; seen.add(e.file); return true; });
  partials.real = partials.real.filter(e => { if (seen.has(e.file)) return false; seen.add(e.file); return true; });

  // Stats
  const aiGood = partials.ai.filter(e => e.quality >= 3).length;
  const realGood = partials.real.filter(e => e.quality >= 3).length;

  console.log("=== Denetim Sonuçları ===");
  console.log(`AI:   ${partials.ai.length} tarandı, ${aiGood} kaliteli (${partials.ai.length - aiGood} çıkarılacak)`);
  console.log(`Real: ${partials.real.length} tarandı, ${realGood} kaliteli (${partials.real.length - realGood} çıkarılacak)`);
  console.log(`Toplam kaliteli: ${aiGood + realGood}\n`);

  // Quality distribution
  for (const [label, arr] of [["AI", partials.ai], ["Real", partials.real]] as const) {
    const dist: Record<number, number> = { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 };
    for (const e of arr) { dist[e.quality] = (dist[e.quality] || 0) + 1; }
    console.log(`${label}: ` + Object.entries(dist).map(([k, v]) => `${k}★=${v}`).join("  "));
  }

  // Save
  fs.writeFileSync(AUDIT_FILE, JSON.stringify(partials, null, 2), "utf-8");
  console.log(`\n✓ audit.json kaydedildi (${partials.ai.length + partials.real.length} giriş)`);
  console.log("  Sonraki adım: npx tsx scripts/rebuild-images.ts");
}

main();
