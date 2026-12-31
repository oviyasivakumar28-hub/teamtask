// routes/tasks.routes.js
const express = require("express");
const Task = require("../models/Task");
const AppError = require("../utils/AppError");
const { requireAuth, requireRole } = require("../middleware/auth");
const router = express.Router();
router.use(requireAuth); // every route below needs a login
// Find a task that this user may change: the owner, or an admin
async function findMyTask(req) {
const filter = { _id: String(req.params.id) };
if (req.user.role !== "admin") filter.owner = req.user._id;
const task = await Task.findOne(filter);
if (!task) throw new AppError(404, "Task not found");
return task;
}
// GET /api/tasks: my own tasks
router.get("/", async (req, res) => {
res.json(await Task.find({ owner: req.user._id }).sort("-createdAt"));
});
// GET /api/tasks/all: everybody's tasks, for managers and admins
router.get("/all", requireRole("manager", "admin"), async (req, res) => {
res.json(await Task.find().sort("-createdAt").limit(100).populate("owner", "name"));
});
// POST /api/tasks: the owner comes from the token, never from the body
router.post("/", async (req, res) => {
const task = await Task.create({ title: req.body?.title, owner: req.user._id });
res.status(201).json(task);
});
// PATCH /api/tasks/:id
router.patch("/:id", async (req, res) => {
const task = await findMyTask(req);
const { title, done } = req.body ?? {};
if (title !== undefined) task.title = title;
if (done !== undefined) task.done = done;
res.json(await task.save());
});
// DELETE /api/tasks/:id
router.delete("/:id", async (req, res) => {
const task = await findMyTask(req);
await task.deleteOne();
res.sendStatus(204);
});
module.exports = router;