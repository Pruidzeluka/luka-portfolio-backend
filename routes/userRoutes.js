import express from "express";
import bcrypt from "bcrypt";
import mongoose from "mongoose";
import User from "../models/User.js";

const router = express.Router();

// GET /api/users
router.get("/", async (req, res) => {
  try {
    const users = await User.find().sort({ createdAt: -1 });
    res.json(users);
  } catch (error) {
    res.status(500).json({ message: "მომხმარებლების ჩატვირთვა ვერ მოხერხდა." });
  }
});

// GET /api/users/:id
router.get("/:id", async (req, res) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({ message: "არავალიდური მომხმარებლის ID." });
    }

    const user = await User.findById(req.params.id);
    if (!user) {
      return res.status(404).json({ message: "მომხმარებელი ვერ მოიძებნა." });
    }

    res.json(user);
  } catch (error) {
    res.status(500).json({ message: "მომხმარებლის მიღება ვერ მოხერხდა." });
  }
});

// POST /api/users
router.post("/", async (req, res) => {
  try {
    const { name, email, password, role, bio } = req.body;

    if (!name || !email || !password) {
      return res.status(400).json({
        message: "სახელი, ელ-ფოსტა და პაროლი აუცილებელია.",
      });
    }

    const existing = await User.findOne({ email: email.toLowerCase().trim() });
    if (existing) {
      return res.status(409).json({
        message: "ამ ელ-ფოსტით მომხმარებელი უკვე არსებობს.",
      });
    }

    const hashedPassword = await bcrypt.hash(password, 10);
    const user = await User.create({
      name: name.trim(),
      email: email.toLowerCase().trim(),
      password: hashedPassword,
      role: role || "user",
      bio: bio || "",
    });

    res.status(201).json(user);
  } catch (error) {
    res.status(400).json({ message: error.message || "მომხმარებლის შექმნა ვერ მოხერხდა." });
  }
});

async function updateUser(req, res) {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({ message: "არავალიდური მომხმარებლის ID." });
    }

    const updates = { ...req.body };
    if (updates.email) {
      updates.email = updates.email.toLowerCase().trim();
    }
    if (updates.password) {
      if (updates.password.length < 6) {
        return res.status(400).json({
          message: "პაროლი უნდა შეიცავდეს მინიმუმ 6 სიმბოლოს.",
        });
      }
      updates.password = await bcrypt.hash(updates.password, 10);
    } else {
      delete updates.password;
    }

    const user = await User.findByIdAndUpdate(req.params.id, updates, {
      new: true,
      runValidators: true,
    });

    if (!user) {
      return res.status(404).json({ message: "მომხმარებელი ვერ მოიძებნა." });
    }

    res.json(user);
  } catch (error) {
    res.status(400).json({ message: error.message || "მომხმარებლის განახლება ვერ მოხერხდა." });
  }
}

// PUT & PATCH /api/users/:id
router.put("/:id", updateUser);
router.patch("/:id", updateUser);

// DELETE /api/users/:id
router.delete("/:id", async (req, res) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({ message: "არავალიდური მომხმარებლის ID." });
    }

    const deleted = await User.findByIdAndDelete(req.params.id);
    if (!deleted) {
      return res.status(404).json({ message: "მომხმარებელი ვერ მოიძებნა." });
    }

    res.json({ message: "მომხმარებელი წარმატებით წაიშალა.", id: req.params.id });
  } catch (error) {
    res.status(500).json({ message: "მომხმარებლის წაშლა ვერ მოხერხდა." });
  }
});

export default router;
