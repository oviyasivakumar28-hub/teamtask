// config/db.js
const mongoose = require("mongoose");
const { mongoUri } = require("./env");
mongoose.set("sanitizeFilter", true); // safety net against NoSQL injection
async function connectDB() {
await mongoose.connect(mongoUri, { dbName: "team_tasks", serverSelectionTimeoutMS: 8000 });
console.log("MongoDB connected");
}
module.exports = connectDB;