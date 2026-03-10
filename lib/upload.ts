import { supabase } from "./supabase";

const BUCKET_NAME = "listing-images";
const MAX_FILE_SIZE = 5 * 1024 * 1024; // 5MB
const ALLOWED_MIME_TYPES = ["image/jpeg", "image/png", "image/webp", "image/gif"];
const ALLOWED_EXTENSIONS = [".jpg", ".jpeg", ".png", ".webp", ".gif"];

function validateImageFile(file: File): string | null {
  // Check MIME type
  if (!ALLOWED_MIME_TYPES.includes(file.type)) {
    return `Invalid file type: ${file.type}. Only JPG, PNG, WebP, and GIF allowed.`;
  }

  // Backup: check file extension
  const extension = file.name.substring(file.name.lastIndexOf(".")).toLowerCase();
  if (!ALLOWED_EXTENSIONS.includes(extension)) {
    return `Invalid file extension: ${extension}. Only ${ALLOWED_EXTENSIONS.join(", ")} allowed.`;
  }

  // Check file size
  if (file.size > MAX_FILE_SIZE) {
    return "Image must be smaller than 5MB";
  }

  return null;
}

export async function uploadListingImage(file: File): Promise<string | null> {
  try {
    // Validate file
    const validationError = validateImageFile(file);
    if (validationError) {
      throw new Error(validationError);
    }

    // Get current user
    const { data: { session } } = await supabase.auth.getSession();
    if (!session?.user) {
      throw new Error("Not authenticated");
    }

    // Create unique filename
    const timestamp = Date.now();
    const randomId = Math.random().toString(36).substring(7);
    const filename = `${session.user.id}/${timestamp}-${randomId}-${file.name}`;

    // Upload to Supabase storage
    const { data, error } = await supabase.storage
      .from(BUCKET_NAME)
      .upload(filename, file, {
        cacheControl: "3600",
        upsert: false,
      });

    if (error) {
      throw error;
    }

    // Get public URL
    const { data: urlData } = supabase.storage
      .from(BUCKET_NAME)
      .getPublicUrl(data.path);

    return urlData.publicUrl;
  } catch (err) {
    console.error("Error uploading image:", err);
    throw err;
  }
}

export async function uploadMultipleImages(files: File[]): Promise<string[]> {
  const urls: string[] = [];

  for (const file of files) {
    try {
      const url = await uploadListingImage(file);
      if (url) urls.push(url);
    } catch (err) {
      console.error(`Failed to upload ${file.name}:`, err);
    }
  }

  return urls;
}
