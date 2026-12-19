const BIOMETRIC_CRED_KEY = "bee_v24_biometric_cred_id_v1";

export function isBiometricSupported(): boolean {
  return (
    typeof window !== "undefined" &&
    typeof window.PublicKeyCredential !== "undefined" &&
    typeof navigator !== "undefined" &&
    typeof navigator.credentials?.create === "function" &&
    typeof navigator.credentials?.get === "function"
  );
}

export function isBiometricEnabledOnDevice(): boolean {
  try {
    return Boolean(localStorage.getItem(BIOMETRIC_CRED_KEY));
  } catch {
    return false;
  }
}

function bufferToBase64(buf: ArrayBuffer): string {
  const bytes = new Uint8Array(buf);
  let bin = "";
  for (let i = 0; i < bytes.byteLength; i++) {
    bin += String.fromCharCode(bytes[i]);
  }
  return btoa(bin);
}

function base64ToBuffer(b64: string): ArrayBuffer {
  const bin = atob(b64);
  const bytes = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) {
    bytes[i] = bin.charCodeAt(i);
  }
  return bytes.buffer;
}

export async function registerDeviceBiometric(
  userLabel: string
): Promise<boolean> {
  if (!isBiometricSupported()) return false;
  try {
    const challenge = crypto.getRandomValues(new Uint8Array(32));
    const userId = crypto.getRandomValues(new Uint8Array(16));
    const cred = (await navigator.credentials.create({
      publicKey: {
        challenge,
        rp: { name: "BEE Crop Doctor" },
        user: {
          id: userId,
          name: userLabel || "bee-farmer",
          displayName: userLabel || "BEE Farmer",
        },
        pubKeyCredParams: [{ alg: -7, type: "public-key" }],
        authenticatorSelection: {
          authenticatorAttachment: "platform",
          userVerification: "required",
        },
        timeout: 45000,
      },
    })) as PublicKeyCredential | null;

    if (!cred?.rawId) return false;
    localStorage.setItem(BIOMETRIC_CRED_KEY, bufferToBase64(cred.rawId));
    return true;
  } catch {
    return false;
  }
}

export async function verifyDeviceBiometric(): Promise<boolean> {
  if (!isBiometricSupported()) return false;
  try {
    const stored = localStorage.getItem(BIOMETRIC_CRED_KEY);
    if (!stored) return false;
    const challenge = crypto.getRandomValues(new Uint8Array(32));
    const assertion = await navigator.credentials.get({
      publicKey: {
        challenge,
        allowCredentials: [
          {
            id: base64ToBuffer(stored),
            type: "public-key",
          },
        ],
        userVerification: "required",
        timeout: 45000,
      },
    });
    return Boolean(assertion);
  } catch {
    return false;
  }
}

export function clearDeviceBiometric(): void {
  try {
    localStorage.removeItem(BIOMETRIC_CRED_KEY);
  } catch {
    // Ignore
  }
}
