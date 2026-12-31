// models/User.js
const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");
const ROLES = ["user", "manager", "admin"];
const userSchema = new mongoose.Schema({
  name: { type: String, required: [true, "Name is required"], trim: true, maxlength: 50 },
  email: {
    type: String,
    required: [true, "Email is required"],
    unique: true,
    lowercase: true,
    trim: true,
    match: [/^\S+@\S+\.\S+$/, "Email is not valid"],
  },
  password: {
    type: String,
    required: [true, "Password is required"],
    minlength: [8, "Password needs at least 8 characters"],
    validate: {
      validator: (value) => Buffer.byteLength(value) <= 72, // the limit of bcrypt
      message: "Password can have at most 72 bytes",
    },
    select: false, // find() never returns it unless we ask
  },
  role: { type: String, enum: ROLES, default: "user" },
  tokenVersion: { type: Number, default: 0 }, // goes up = old tokens stop working
}, { timestamps: true });
// The rules above are checked first, then the password is hashed
userSchema.pre("save", async function () {
  if (this.isModified("password")) this.password = await bcrypt.hash(this.password, 12);
});
userSchema.methods.checkPassword = function (typed) {
  return bcrypt.compare(typed, this.password);
};
// What the outside world may see
userSchema.methods.toPublic = function () {
  return { id: this.id, name: this.name, email: this.email, role: this.role };
};
const User = mongoose.model("User", userSchema);
User.ROLES = ROLES;
module.exports = User;