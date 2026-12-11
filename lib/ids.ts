import { randomBytes, randomUUID } from "node:crypto";

const REF_ALPHABET = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";

/** A short code customers can read out on the phone, without look-alike characters (0/O, 1/I). */
export function newRef(prefix: string, length = 8): string {
  const bytes = randomBytes(length);
  let code = "";
  for (const byte of bytes) {
    code += REF_ALPHABET[byte % REF_ALPHABET.length];
  }
  return `${prefix}-${code}`;
}

export function newId(): string {
  return randomUUID();
}
