const express = require("express");
const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");
const { UserModal } = require("../model/user.model");

const userRouter = express.Router();

/* ================= REGISTER ================= */
userRouter.post("/register", async (req, res) => {
  const { name, email, password, registerAs } = req.body;

  try {
    const existingUser = await UserModal.findOne({ email });
    if (existingUser) {
      return res.status(400).json({ msg: "User already exists" });
    }

    bcrypt.hash(password, 8, async (err, hash) => {
      if (err) {
        return res.status(500).json({ error: err.message });
      }

      const user = new UserModal({
        name,
        email,
        registerAs,
        password: hash
      });

      await user.save();

      return res.status(201).json({
        msg: "User registered successfully!",
        user
      });
    });

  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
});

/* ================= LOGIN ================= */
userRouter.post("/login", async (req, res) => {
  const { email, password } = req.body;

  try {
    const user = await UserModal.findOne({ email });

    if (!user) {
      return res.status(400).json({ msg: "User does not exist" });
    }

    bcrypt.compare(password, user.password, (err, result) => {
      if (err) {
        return res.status(500).json({ error: err.message });
      }

      if (!result) {
        return res.status(400).json({ msg: "Password incorrect" });
      }

      const token = jwt.sign(
        { userID: user._id, name: user.name, role: user.registerAs },
        process.env.JWT_SECRET,
        { expiresIn: "1d" }
      );

      return res.status(200).json({
        msg: "Logged In!",
        token,
        name: user.name,
        role: user.registerAs
      });
    });

  } catch (error) {
    return res.status(500).json({ error: error.message });
  }
});

module.exports = { userRouter };
