// middleware/limiters.js
const { rateLimit } = require("express-rate-limit");
const shared = { windowMs: 15 * 60 * 1000, standardHeaders: "draft-8", legacyHeaders: false };
// Every API route: 300 requests in 15 minutes for each visitor
const apiLimiter = rateLimit({
...shared,
limit: 300,
message: { error: "Too many requests. Please slow down." },
});
// Login: 10 failed tries in 15 minutes
const loginLimiter = rateLimit({
...shared,
limit: 10,
skipSuccessfulRequests: true,
message: { error: "Too many failed logins. Please wait 15 minutes." },
});
module.exports = { apiLimiter, loginLimiter };