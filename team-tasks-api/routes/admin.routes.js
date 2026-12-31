// routes/admin.routes.js
const express = require("express");
const User = require("../models/User");
const Task = require("../models/Task");
const AppError = require("../utils/AppError");
const { requireAuth, requireRole } = require("../middleware/auth");
const router = express.Router();
router.use(requireAuth, requireRole("admin")); // one line guards the whole file
// An admin can't lock themselves out by mistake
function notMyself(req, res, next) {
if (req.params.id === req.user.id) throw new AppError(400, "You can't do this to yourself");
next();
}
// GET /api/admin/users
router.get("/users", async (req, res) => {
const users = await User.find().sort("name");
res.json(users.map((user) => user.toPublic()));
});
// PATCH /api/admin/users/:id/role
router.patch("/users/:id/role", notMyself, async (req, res) => {
const role = req.body?.role;
if (!User.ROLES.includes(role)) {
throw new AppError(400, `Role must be one of: ${User.ROLES.join(", ")}`);
}
const user = await User.findByIdAndUpdate(req.params.id, { role }, { returnDocument: "after" });
if (!user) throw new AppError(404, "User not found");
res.json(user.toPublic());
});
// DELETE /api/admin/users/:id: the user and all of their tasks
router.delete("/users/:id", notMyself, async (req, res) => {
const user = await User.findByIdAndDelete(req.params.id);
if (!user) throw new AppError(404, "User not found");
await Task.deleteMany({ owner: user._id });
res.sendStatus(204);
});
module.exports = router;