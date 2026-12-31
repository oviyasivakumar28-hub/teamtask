// routes/auth.routes.js
const express = require("express");
const bcrypt = require("bcryptjs");
const User = require("../models/User");
const AppError = require("../utils/AppError");
const { createToken } = require("../utils/token");
const { requireAuth } = require("../middleware/auth");
const { loginLimiter } = require("../middleware/limiters");
const router = express.Router();
const FAKE_HASH = bcrypt.hashSync("nobody has this password", 12);
// POST /api/auth/register
router.post("/register", async (req, res) => {
  const { name, email, password } = req.body ?? {};        // "role" is ignored on purpose
  const user = await User.create({ name, email, password });
  res.status(201).json({ token: createToken(user), user: user.toPublic() });
});
// POST /api/auth/login
router.post("/login", loginLimiter, async (req, res) => {
  const { email, password } = req.body ?? {};
  if (typeof email !== "string" || typeof password !== "string") {
    throw new AppError(400, "Email and password are required");
  }
  const user = await User.findOne({ email: email.trim().toLowerCase() }).select("+password");
  // Compare even when the user does not exist, so both cases take the same time
  const ok = await bcrypt.compare(password, user?.password ?? FAKE_HASH);
  if (!user || !ok) throw new AppError(401, "Wrong email or password");
  res.json({ token: createToken(user), user: user.toPublic() });
});
// GET /api/auth/me
router.get("/me", requireAuth, (req, res) => res.json(req.user.toPublic()));
// PATCH /api/auth/password
router.patch("/password", requireAuth, loginLimiter, async (req, res) => {
  const { oldPassword, newPassword } = req.body ?? {};
  const user = await User.findById(req.user.id).select("+password");
  if (typeof oldPassword !== "string" || !(await user.checkPassword(oldPassword))) {
    throw new AppError(400, "The old password is wrong");
  }
  user.password = newPassword;
  user.tokenVersion += 1;                                  // log out all other devices
  await user.save();
  res.json({ token: createToken(user) });
});
// POST /api/auth/logout-all
router.post("/logout-all", requireAuth, async (req, res) => {
  await User.updateOne({ _id: req.user.id }, { $inc: { tokenVersion: 1 } });
  res.json({ message: "Logged out on every device" });
});
module.exports = router;