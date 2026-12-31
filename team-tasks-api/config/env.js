// config/env.js: reads and checks every setting in one place
require("dotenv").config({ quiet: true });
function need(name, minLength = 1) {
const value = process.env[name];
if (!value || value.length < minLength) {
console.error(`Setting ${name} is missing or shorter than ${minLength} characters`);
process.exit(1);
}
return value;
}
module.exports = {
port: Number(process.env.PORT) || 3000,
isProd: process.env.NODE_ENV === "production",
trustProxy: Number(process.env.TRUST_PROXY ?? 1), // proxies in front of us when live
mongoUri: need("MONGO_URI"),
jwtSecret: need("JWT_SECRET", 32),
clientOrigins: (process.env.CLIENT_ORIGIN ?? "").split(",").filter(Boolean),
};