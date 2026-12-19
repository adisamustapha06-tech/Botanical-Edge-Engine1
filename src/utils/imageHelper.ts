export interface PreparedImage {
  base64: string;
  mimeType: string;
  dataUrl: string;
  sizeBytes: number;
}

function estimateDataUrlBytes(dataUrl: string): number {
  const base64 = dataUrl.split(",")[1] ?? "";
  return Math.round((base64.length * 3) / 4);
}

export async function prepareFileImage(
  file: File,
  options?: { maxEdge?: number; quality?: number }
): Promise<PreparedImage> {
  const maxEdge = options?.maxEdge ?? 960;
  const quality = options?.quality ?? 0.72;
  const objectUrl = URL.createObjectURL(file);
  try {
    const img = await loadImage(objectUrl);
    return compressImageElement(img, maxEdge, quality);
  } finally {
    URL.revokeObjectURL(objectUrl);
  }
}

export function captureVideoFrame(
  video: HTMLVideoElement,
  options?: { maxEdge?: number; quality?: number }
): PreparedImage {
  const maxEdge = options?.maxEdge ?? 960;
  const quality = options?.quality ?? 0.72;
  return compressImageElement(video, maxEdge, quality);
}

/**
 * Re-compresses an existing data URL tightly for low-bandwidth rural uploads.
 */
export async function compressDataUrlForStorage(
  dataUrl: string,
  maxEdge = 800,
  quality = 0.65
): Promise<PreparedImage> {
  const img = await loadImage(dataUrl);
  return compressImageElement(img, maxEdge, quality);
}

function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error("Could not read selected image file."));
    img.src = src;
  });
}

function compressImageElement(
  source: HTMLImageElement | HTMLVideoElement,
  maxEdge: number,
  quality: number
): PreparedImage {
  const rawW =
    source instanceof HTMLVideoElement ? source.videoWidth : source.naturalWidth;
  const rawH =
    source instanceof HTMLVideoElement ? source.videoHeight : source.naturalHeight;

  if (!rawW || !rawH) {
    throw new Error("Image dimensions are empty. Try capturing again.");
  }

  const scale = Math.min(1, maxEdge / Math.max(rawW, rawH));
  const width = Math.max(1, Math.round(rawW * scale));
  const height = Math.max(1, Math.round(rawH * scale));

  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext("2d");
  if (!ctx) {
    throw new Error("Canvas context unavailable for image processing.");
  }
  ctx.drawImage(source, 0, 0, width, height);
  const dataUrl = canvas.toDataURL("image/jpeg", quality);
  const base64 = dataUrl.split(",")[1] ?? "";
  return {
    base64,
    mimeType: "image/jpeg",
    dataUrl,
    sizeBytes: estimateDataUrlBytes(dataUrl),
  };
}
