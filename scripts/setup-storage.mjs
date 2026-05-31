#!/usr/bin/env node
/**
 * scripts/setup-storage.mjs
 * 
 * Crée le bucket Supabase Storage "product-images" et "site-images",
 * puis uploade les images du site (hero, market, etc.).
 * 
 * Usage:
 *   SUPABASE_SERVICE_ROLE_KEY=<service_role_key> node scripts/setup-storage.mjs
 * 
 * La service_role key se trouve dans:
 *   Supabase Dashboard → Project Settings → API → service_role (secret)
 */

import { createClient } from "@supabase/supabase-js";
import { readFileSync } from "fs";
import { join, dirname } from "path";
import { fileURLToPath } from "url";

const __dirname = dirname(fileURLToPath(import.meta.url));

const SUPABASE_URL = "https://zdnpqawjkxtcqstdvenz.supabase.co";
const SERVICE_ROLE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY;

if (!SERVICE_ROLE_KEY) {
  console.error("❌ Manque: SUPABASE_SERVICE_ROLE_KEY");
  console.error("   Usage: SUPABASE_SERVICE_ROLE_KEY=<key> node scripts/setup-storage.mjs");
  process.exit(1);
}

const supabase = createClient(SUPABASE_URL, SERVICE_ROLE_KEY, {
  auth: { persistSession: false },
});

// Images site → bucket "site-images"
const SITE_IMAGES = [
  { localPath: "../frontend/public/hero-spices.jpg",    storagePath: "hero-spices.jpg" },
  { localPath: "../frontend/public/spices-market.jpg",  storagePath: "spices-market.jpg" },
  { localPath: "../frontend/public/spices-bottles.jpg", storagePath: "spices-bottles.jpg" },
  { localPath: "../frontend/public/spices-action.jpg",  storagePath: "spices-action.jpg" },
  { localPath: "../frontend/public/spices-souk.jpg",    storagePath: "spices-souk.jpg" },
];

async function ensureBucket(name, isPublic = true) {
  const { data: existing } = await supabase.storage.getBucket(name);
  if (existing) {
    console.log(`✓ Bucket "${name}" existe déjà`);
    return;
  }
  const { error } = await supabase.storage.createBucket(name, {
    public: isPublic,
    fileSizeLimit: 10485760, // 10 MB
    allowedMimeTypes: ["image/jpeg", "image/jpg", "image/png", "image/webp", "image/svg+xml"],
  });
  if (error) throw new Error(`Création bucket "${name}": ${error.message}`);
  console.log(`✓ Bucket "${name}" créé (public: ${isPublic})`);
}

async function uploadFile(bucket, localPath, storagePath) {
  const absPath = join(__dirname, localPath);
  let file;
  try {
    file = readFileSync(absPath);
  } catch {
    console.warn(`  ⚠ Fichier non trouvé: ${absPath}`);
    return null;
  }

  const contentType = storagePath.endsWith(".svg") ? "image/svg+xml" : "image/jpeg";

  const { error } = await supabase.storage
    .from(bucket)
    .upload(storagePath, file, {
      contentType,
      upsert: true,
    });

  if (error) throw new Error(`Upload "${storagePath}": ${error.message}`);

  const { data } = supabase.storage.from(bucket).getPublicUrl(storagePath);
  console.log(`  ✓ ${storagePath}`);
  console.log(`    → ${data.publicUrl}`);
  return data.publicUrl;
}

async function main() {
  console.log("🚀 Configuration Supabase Storage\n");

  // 1. Créer les buckets
  console.log("── Buckets ──────────────────────────────");
  await ensureBucket("site-images", true);
  await ensureBucket("product-images", true);

  // 2. Uploader les images du site
  console.log("\n── Upload images site → site-images ─────");
  const urls = {};
  for (const img of SITE_IMAGES) {
    const url = await uploadFile("site-images", img.localPath, img.storagePath);
    if (url) urls[img.storagePath] = url;
  }

  console.log("\n── URLs à copier dans .env.local ─────────");
  console.log("NEXT_PUBLIC_IMG_HERO=" + (urls["hero-spices.jpg"] ?? ""));
  console.log("NEXT_PUBLIC_IMG_MARKET=" + (urls["spices-market.jpg"] ?? ""));
  console.log("NEXT_PUBLIC_IMG_BOTTLES=" + (urls["spices-bottles.jpg"] ?? ""));
  console.log("NEXT_PUBLIC_IMG_ACTION=" + (urls["spices-action.jpg"] ?? ""));
  console.log("NEXT_PUBLIC_IMG_SOUK=" + (urls["spices-souk.jpg"] ?? ""));

  console.log("\n✅ Terminé !");
}

main().catch((err) => {
  console.error("❌", err.message);
  process.exit(1);
});
