// seed.js: creates the first admin. Safe to run again, it deletes nothing.
const mongoose = require("mongoose");
const connectDB = require("./config/db");
const User = require("./models/User");

async function addUser(name, email, password, role) {
  if (await User.exists({ email })) return console.log("Already there:", email);
  await User.create({ name, email, password, role });
  console.log("Created", role + ":", email);
}

async function seed() {
  const { ADMIN_EMAIL, ADMIN_PASSWORD } = process.env;
  if (!ADMIN_EMAIL || !ADMIN_PASSWORD) throw new Error("Set ADMIN_EMAIL and ADMIN_PASSWORD");
  await connectDB();
  await User.init();
  await addUser("Admin", ADMIN_EMAIL.toLowerCase(), ADMIN_PASSWORD, "admin");

  // Demo users for practice: node seed.js --demo
  if (process.argv.includes("--demo")) {
    await addUser("Meena", "meena@mail.com", "meena2026", "manager");
    await addUser("Ravi", "ravi@mail.com", "ravi2026", "user");
  }
}

seed()
  .catch((err) => { console.error("Seed failed:", err.message); process.exitCode = 1; })
  .finally(() => mongoose.disconnect());