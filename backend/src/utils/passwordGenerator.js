import crypto from "crypto";

export const generateTemporaryPassword = (length = 10) => {
  const upper = "ABCDEFGHJKLMNPQRSTUVWXYZ";
  const lower = "abcdefghijkmnopqrstuvwxyz";
  const digits = "23456789";
  const symbols = "@#$!&*";
  const allChars = upper + lower + digits + symbols;

  const getRandomChar = (charset) =>
    charset[crypto.randomInt(0, charset.length)];

  // Guarantee at least one character from each required category
  const requiredChars = [
    getRandomChar(upper),
    getRandomChar(lower),
    getRandomChar(digits),
    getRandomChar(symbols),
  ];

  const remainingLength = Math.max(length - requiredChars.length, 4);
  const remainingChars = Array.from({ length: remainingLength }, () =>
    getRandomChar(allChars)
  );

  // Shuffle characters securely using Fisher-Yates algorithm
  const combined = [...requiredChars, ...remainingChars];
  for (let i = combined.length - 1; i > 0; i--) {
    const j = crypto.randomInt(0, i + 1);
    [combined[i], combined[j]] = [combined[j], combined[i]];
  }

  return combined.join("");
};