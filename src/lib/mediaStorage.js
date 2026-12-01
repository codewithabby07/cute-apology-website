import { supabase, isConfigured } from "./supabase.js";

const BUCKET_NAME = "client-media";

/**
 * Compresses an image File to a lightweight WebP/JPEG Blob + DataURL fallback.
 */
export function compressImageFile(file, maxWidth = 850, quality = 0.75) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      const img = new Image();
      img.onload = () => {
        const canvas = document.createElement("canvas");
        let w = img.width;
        let h = img.height;
        if (w > maxWidth) {
          h = Math.round((h * maxWidth) / w);
          w = maxWidth;
        }
        canvas.width = w;
        canvas.height = h;
        const ctx = canvas.getContext("2d");
        ctx.drawImage(img, 0, 0, w, h);

        const dataUrl = canvas.toDataURL("image/jpeg", quality);
        canvas.toBlob(
          (blob) => {
            resolve({ blob, dataUrl });
          },
          "image/jpeg",
          quality
        );
      };
      img.onerror = reject;
      img.src = e.target.result;
    };
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}

/**
 * Uploads image to Supabase Storage CDN bucket ('client-media') if available,
 * and gracefully falls back to compressed Base64 DataURL so uploads never fail.
 */
export async function uploadImageSmart(file) {
  const { blob, dataUrl } = await compressImageFile(file);

  if (isConfigured && supabase && blob) {
    try {
      const ext = "jpg";
      const filePath = `photos/${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${ext}`;
      const { error } = await supabase.storage
        .from(BUCKET_NAME)
        .upload(filePath, blob, { contentType: "image/jpeg", upsert: true });

      if (!error) {
        const { data: urlData } = supabase.storage.from(BUCKET_NAME).getPublicUrl(filePath);
        if (urlData && urlData.publicUrl) {
          return { url: urlData.publicUrl, mode: "cdn" };
        }
      }
    } catch (e) {}
  }

  return { url: dataUrl, mode: "compressed-inline" };
}

/**
 * Uploads audio file to Supabase Storage CDN if available, else returns DataURL.
 */
export async function uploadAudioSmart(file) {
  if (isConfigured && supabase && file) {
    try {
      const ext = (file.name.split(".").pop() || "mp3").toLowerCase().replace(/[^a-z0-9]/g, "");
      const filePath = `audio/${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${ext}`;
      const { error } = await supabase.storage
        .from(BUCKET_NAME)
        .upload(filePath, file, { contentType: file.type || "audio/mpeg", upsert: true });

      if (!error) {
        const { data: urlData } = supabase.storage.from(BUCKET_NAME).getPublicUrl(filePath);
        if (urlData && urlData.publicUrl) {
          return { url: urlData.publicUrl, mode: "cdn" };
        }
      }
    } catch (e) {}
  }

  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = (e) => resolve({ url: e.target.result, mode: "inline" });
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}

/**
 * Checks if the 'client-media' Supabase Storage bucket is active.
 */
export async function checkStorageCdnStatus() {
  if (!isConfigured || !supabase) return { ready: false, reason: "Supabase not configured" };
  try {
    const { data, error } = await supabase.storage.listBuckets();
    if (!error && Array.isArray(data)) {
      const found = data.some((b) => b.name === BUCKET_NAME);
      return { ready: found, reason: found ? "CDN Bucket Active" : "Bucket 'client-media' not created yet (using compressed fallback)" };
    }
  } catch (e) {}
  return { ready: false, reason: "Using compressed fallback" };
}
