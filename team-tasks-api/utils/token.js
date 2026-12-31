// utils/token.js: the only file that creates or reads tokens
const jwt = require("jsonwebtoken");
const { jwtSecret } = require("../config/env");
function createToken(user) {
const payload = { sub: user.id, v: user.tokenVersion };
return jwt.sign(payload, jwtSecret, { algorithm: "HS256", expiresIn: "1h" });
}
function readToken(token) {
return jwt.verify(token, jwtSecret, { algorithms: ["HS256"] });
}
module.exports = { createToken, readToken };