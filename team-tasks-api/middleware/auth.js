// middleware/auth.js
const User = require("../models/User");
const AppError = require("../utils/AppError");
const { readToken } = require("../utils/token");
// 401: who are you?
async function requireAuth(req, res, next) {
const [type, token] = (req.get("authorization") ?? "").split(" ");
if (type !== "Bearer" || !token) throw new AppError(401, "Please log in");
let payload;
try {
payload = readToken(token);
} catch {
throw new AppError(401, "Your session has ended. Please log in again");
}
// Read the user again, so a changed role or a deleted user counts at once
const user = await User.findById(payload.sub);
if (!user || user.tokenVersion !== payload.v) {
throw new AppError(401, "Your session has ended. Please log in again");
}
req.user = user;
next();
}
// 403: are you allowed to do this?
function requireRole(...roles) {
return (req, res, next) => {
if (!roles.includes(req.user.role)) throw new AppError(403, "You are not allowed to do this");
next();
};
}
module.exports = { requireAuth, requireRole };