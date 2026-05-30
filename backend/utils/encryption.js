const crypto = require("crypto");

const ALGORITHM = "aes-256-cbc";
const KEY = (() => {
  if (!process.env.ENCRYPTION_KEY) return crypto.randomBytes(32);
  const hexKey = Buffer.from(process.env.ENCRYPTION_KEY, "hex");
  if (hexKey.length === 32) return hexKey;
  return crypto.createHash("sha256").update(process.env.ENCRYPTION_KEY).digest();
})();

function encrypt(text) {
  const iv = crypto.randomBytes(16);
  const cipher = crypto.createCipheriv(ALGORITHM, KEY, iv);
  let encrypted = cipher.update(text, "utf8", "hex");
  encrypted += cipher.final("hex");
  return { iv: iv.toString("hex"), data: encrypted };
}

function decrypt(iv, data) {
  const decipher = crypto.createDecipheriv(ALGORITHM, KEY, Buffer.from(iv, "hex"));
  let decrypted = decipher.update(data, "hex", "utf8");
  decrypted += decipher.final("utf8");
  return decrypted;
}

module.exports = { encrypt, decrypt };
