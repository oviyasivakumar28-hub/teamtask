// server.js: connect, listen, and stop cleanly
const mongoose = require("mongoose");
const { port } = require("./config/env");
const connectDB = require("./config/db");
const User = require("./models/User");
const app = require("./app");
async function start() {
await connectDB();
await User.init(); // make sure the unique email index exists
const server = app.listen(port, (err) => {
if (err) {
console.error("Could not start:", err.code);
process.exit(1);
}
console.log(`Team Tasks: http://localhost:${port}`);
});
const stop = () => {
console.log("Stopping...");
server.close(async () => {
await mongoose.disconnect();
process.exit(0);
});
setTimeout(() => process.exit(1), 10000).unref();
};
process.on("SIGTERM", stop);
process.on("SIGINT", stop);
}
start().catch((err) => {
console.error("Could not start:", err.message);
process.exit(1);
});