import { apiUpload } from "./api";

export type UploadScope = "avatar" | "project" | "general";

export const MAX_IMAGE_BYTES = 5 * 1024 * 1024; // 5 MB

export const ACCEPTED_IMAGE_MIME_TYPES = [
  "image/png",
  "image/jpeg",
  "image/webp",
  "image/gif",
  "image/avif",
] as const;

export const IMAGE_INPUT_ACCEPT =
  "image/png,image/jpeg,image/webp,image/gif,image/avif";

export interface ImageUploadResult {
  url: string;
  key: string;
  content_type: string;
  size_bytes: number;
}

export function validateImageFile(file: File): string | null {
  if (!file || file.size === 0) {
    return "Image file is empty. Choose an image to upload.";
  }
  if (file.type === "image/svg+xml") {
    return "SVG uploads are not supported. Upload a PNG, JPG, WebP, GIF, or AVIF image.";
  }
  if (
    file.type &&
    !(ACCEPTED_IMAGE_MIME_TYPES as readonly string[]).includes(file.type)
  ) {
    return "Unsupported file format. Upload a PNG, JPG, WebP, GIF, or AVIF image.";
  }
  if (file.size > MAX_IMAGE_BYTES) {
    return "Image exceeds the 5 MB limit. Choose a smaller image.";
  }
  return null;
}

export async function uploadImage(
  file: File,
  scope: UploadScope = "general"
): Promise<ImageUploadResult> {
  const validationError = validateImageFile(file);
  if (validationError) {
    throw new Error(validationError);
  }

  const formData = new FormData();
  formData.append("file", file);
  formData.append("scope", scope);

  return apiUpload<ImageUploadResult>("/api/v1/uploads/image", formData);
}
