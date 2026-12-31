// app.js: builds the Express app (server.js starts it)
const express = require("express");
const path = require("path");
const helmet = require("helmet");
const cors = require("cors");
const morgan = require("morgan");
const { isProd, trustProxy, clientOrigins } = require("./config/env");
const { apiLimiter } = require("./middleware/limiters");
const { notFound, errorHandler } = require("./middleware/errorHandler");
const app = express();
if (isProd) app.set("trust proxy", trustProxy); // so req.ip is the visitor, not the proxy
// 1. for every request
app.use(helmet());
app.use(cors({ origin: clientOrigins }));
app.use(morgan(isProd ? "combined" : "dev"));
app.use(express.json({ limit: "10kb" }));
app.use(express.static(path.join(__dirname, "public")));
// 2. routes
app.get("/health", (req, res) => res.json({ status: "ok" }));
app.use("/api", apiLimiter);
app.use("/api/auth", require("./routes/auth.routes"));
app.use("/api/tasks", require("./routes/tasks.routes"));
app.use("/api/admin", require("./routes/admin.routes"));
// 3. nothing matched, or something broke
app.use(notFound);
app.use(errorHandler);
module.exports = app;