export interface PreparedImage {
  base64: string;
  mimeType: string;
  dataUrl: string;
  sizeBytes: number;
}

const MAX_UPLOAD_BYTES = 950_000; // Strictly under 1 MB

function estimateDataUrlBytes(dataUrl: string): number {
  const base64 = dataUrl.split(",")[1] ?? "";
  return Math.round((base64.length * 3) / 4);
}

export async function prepareFileImage(
  file: File,
  options?: { maxEdge?: number; quality?: number }
): Promise<PreparedImage> {
  const maxEdge = options?.maxEdge ?? 1024;
  const quality = options?.quality ?? 0.78;
  const objectUrl = URL.createObjectURL(file);
  try {
    const img = await loadImage(objectUrl);
    return compressUnderLimit(img, maxEdge, quality);
  } finally {
    URL.revokeObjectURL(objectUrl);
  }
}

export function captureVideoFrame(
  video: HTMLVideoElement,
  options?: { maxEdge?: number; quality?: number }
): PreparedImage {
  const maxEdge = options?.maxEdge ?? 1024;
  const quality = options?.quality ?? 0.78;
  return compressUnderLimit(video, maxEdge, quality);
}

/**
 * Re-compresses an existing data URL tightly for low-bandwidth rural storage.
 */
export async function compressDataUrlForStorage(
  dataUrl: string,
  maxEdge = 800,
  quality = 0.65
): Promise<PreparedImage> {
  const img = await loadImage(dataUrl);
  return compressUnderLimit(img, maxEdge, quality);
}

/**
 * Converts a built-in SVG sample leaf preview into a real JPEG under 1 MB
 * so the "Test scan" button can run the full live Gemini vision pipeline.
 */
export async function svgDataUrlToJpeg(svgDataUrl: string): Promise<PreparedImage> {
  const img = await loadImage(svgDataUrl);
  const canvas = document.createElement("canvas");
  canvas.width = 640;
  canvas.height = 480;
  const ctx = canvas.getContext("2d");
  if (!ctx) {
    throw new Error("Could not prepare sample image on this device.");
  }
  ctx.fillStyle = "#0c1812";
  ctx.fillRect(0, 0, 640, 480);
  ctx.drawImage(img, 0, 0, 640, 480);
  const dataUrl = canvas.toDataURL("image/jpeg", 0.85);
  return {
    base64: dataUrl.split(",")[1] ?? "",
    mimeType: "image/jpeg",
    dataUrl,
    sizeBytes: estimateDataUrlBytes(dataUrl),
  };
}

function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error("Could not read selected image file."));
    img.src = src;
  });
}

function compressUnderLimit(
  source: HTMLImageElement | HTMLVideoElement,
  initialMaxEdge: number,
  initialQuality: number
): PreparedImage {
  const attempts: Array<{ maxEdge: number; quality: number }> = [
    { maxEdge: initialMaxEdge, quality: initialQuality },
    { maxEdge: 880, quality: 0.66 },
    { maxEdge: 720, quality: 0.56 },
    { maxEdge: 560, quality: 0.45 },
  ];

  let lastResult: PreparedImage | null = null;
  for (const step of attempts) {
    const res = compressImageElement(source, step.maxEdge, step.quality);
    lastResult = res;
    if (res.sizeBytes <= MAX_UPLOAD_BYTES) {
      return res;
    }
  }
  if (!lastResult) {
    throw new Error("Image processing failed.");
  }
  if (lastResult.sizeBytes > 1_048_576) {
    throw new Error("Image is too large (over 1 MB). Try taking a closer, simpler photo.");
  }
  return lastResult;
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
