import fs from "node:fs";

let cachedSecret: Uint8Array | null = null;
export function getSecret(): Uint8Array {
  if (cachedSecret) return cachedSecret;

  let secret = process.env.HASH_SECRET;

  if (!secret && fs.existsSync("/run/secrets/hash_secret")) {
    try {
      secret = fs.readFileSync("/run/secrets/hash_secret", "utf8").trim();
    } catch (error) {
      console.error("Erro ao ler secret do Docker:", error);
    }
  }

  if (!secret || secret.length < 32) {
    throw new Error("Configuração incorreta: HASH_SECRET deve ter no mínimo 32 caracteres.");
  }

  cachedSecret = new TextEncoder().encode(secret);
  return cachedSecret;
}