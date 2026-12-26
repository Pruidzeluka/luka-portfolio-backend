import express from "express";
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import User from "../models/User.js";
import { authMiddleware } from "../middleware/authMiddleware.js";

const router = express.Router();

function createToken(user) {
  const secret = process.env.JWT_SECRET;
  if (!secret) {
    throw new Error("სერვერზე JWT_SECRET არ არის კონფიგურირებული.");
  }

  return jwt.sign(
    {
      id: user._id,
      email: user.email,
      name: user.name,
      role: user.role,
    },
    secret,
    { expiresIn: "7d" }
  );
}

// POST /api/auth/register
router.post("/register", async (req, res) => {
  try {
    const { name, email, password, bio } = req.body;

    if (!name || !email || !password) {
      return res.status(400).json({
        message: "გთხოვთ შეავსოთ სახელი, ელ-ფოსტა და პაროლი.",
      });
    }

    if (password.length < 6) {
      return res.status(400).json({
        message: "პაროლი უნდა შეიცავდეს მინიმუმ 6 სიმბოლოს.",
      });
    }

    const normalizedEmail = email.toLowerCase().trim();
    const existingUser = await User.findOne({ email: normalizedEmail });
    if (existingUser) {
      return res.status(409).json({
        message: "ამ ელ-ფოსტით მომხმარებელი უკვე რეგისტრირებულია.",
      });
    }

    const hashedPassword = await bcrypt.hash(password, 10);
    const user = await User.create({
      name: name.trim(),
      email: normalizedEmail,
      password: hashedPassword,
      bio: bio?.trim() || "",
    });

    const token = createToken(user);

    return res.status(201).json({
      message: "რეგისტრაცია წარმატებით დასრულდა.",
      token,
      user,
    });
  } catch (error) {
    console.error("Register error:", error);
    return res.status(500).json({
      message: error.message || "რეგისტრაციისას მოხდა შეცდომა.",
    });
  }
});

// POST /api/auth/login
router.post("/login", async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({
        message: "გთხოვთ შეიყვანოთ ელ-ფოსტა და პაროლი.",
      });
    }

    const user = await User.findOne({
      email: email.toLowerCase().trim(),
    }).select("+password");

    if (!user) {
      return res.status(401).json({
        message: "არასწორი ელ-ფოსტა ან პაროლი.",
      });
    }

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(401).json({
        message: "არასწორი ელ-ფოსტა ან პაროლი.",
      });
    }

    const token = createToken(user);

    return res.json({
      message: "შესვლა წარმატებულია.",
      token,
      user: user.toJSON(),
    });
  } catch (error) {
    console.error("Login error:", error);
    return res.status(500).json({
      message: error.message || "შესვლისას მოხდა შეცდომა.",
    });
  }
});

// GET /api/auth/me
router.get("/me", authMiddleware, async (req, res) => {
  try {
    const user = await User.findById(req.user.id);
    if (!user) {
      return res.status(404).json({ message: "მომხმარებელი ვერ მოიძებნა." });
    }
    return res.json({ user });
  } catch (error) {
    return res.status(500).json({ message: "მონაცემების მიღება ვერ მოხერხდა." });
  }
});

export default router;
