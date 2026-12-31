// make-secret.js: prints a strong secret for .env
console.log("JWT_SECRET=" + require("crypto").randomBytes(48).toString("base64url"));