const express = require("express");
const path = require("path");
const crypto = require("crypto");

const app = express();
const PORT = 3000;

app.use(express.json());
app.use(express.static(path.join(__dirname, "public")));

function sha256(text) {
  return crypto.createHash("sha256").update(text).digest("hex");
}

function* generatePasswords(charset, maxLength, current = "") {
  if (current.length > 0) {
    yield current;
  }

  if (current.length === maxLength) {
    return;
  }

  for (const ch of charset) {
    yield* generatePasswords(charset, maxLength, current + ch);
  }
}

app.get("/", (req, res) => {
  res.sendFile(path.join(__dirname, "public", "index.html"));
});

app.post("/api/hash", (req, res) => {
  const { password } = req.body;

  if (typeof password !== "string") {
    return res.status(400).json({ error: "Некоректний пароль." });
  }

  if (password.length === 0 || password.length > 4) {
    return res.status(400).json({
      error: "У демонстраційному режимі дозволено пароль від 1 до 4 символів."
    });
  }

  const hash = sha256(password);
  return res.json({ hash });
});

app.post("/api/bruteforce", (req, res) => {
  const { targetHash, charsetType, maxLength } = req.body;

  if (typeof targetHash !== "string" || targetHash.length !== 64) {
    return res.status(400).json({ error: "Некоректний SHA-256 хеш." });
  }

  const safeMaxLength = Number(maxLength);

  if (!Number.isInteger(safeMaxLength) || safeMaxLength < 1 || safeMaxLength > 4) {
    return res.status(400).json({
      error: "У демонстраційному режимі довжина повинна бути від 1 до 4."
    });
  }

  let charset = "";
  if (charsetType === "digits") charset = "0123456789";
  else if (charsetType === "lowercase") charset = "abcdefghijklmnopqrstuvwxyz";
  else if (charsetType === "alphanumeric") charset = "abcdefghijklmnopqrstuvwxyz0123456789";
  else {
    return res.status(400).json({ error: "Невідомий набір символів." });
  }

  const startedAt = Date.now();
  let attempts = 0;
  let foundPassword = null;

  for (const candidate of generatePasswords(charset, safeMaxLength)) {
    attempts++;
    const candidateHash = sha256(candidate);

    if (candidateHash === targetHash) {
      foundPassword = candidate;
      break;
    }
  }

  const elapsedMs = Date.now() - startedAt;

  return res.json({
    success: true,
    found: foundPassword !== null,
    password: foundPassword,
    attempts,
    elapsedMs,
    charset,
    maxLength: safeMaxLength
  });
});

app.listen(PORT, () => {
  console.log(`Сервер запущено: http://localhost:${PORT}`);
});