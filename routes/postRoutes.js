import express from "express";
import mongoose from "mongoose";
import Post from "../models/Post.js";

const router = express.Router();

function normalizeTags(tags) {
  if (Array.isArray(tags)) {
    return tags.map((tag) => String(tag).trim()).filter(Boolean);
  }
  if (typeof tags === "string") {
    return tags
      .split(",")
      .map((tag) => tag.trim())
      .filter(Boolean);
  }
  return [];
}

// GET /api/posts
router.get("/", async (req, res) => {
  try {
    const posts = await Post.find()
      .populate("author", "name email")
      .sort({ createdAt: -1 });
    res.json(posts);
  } catch (error) {
    res.status(500).json({ message: "პოსტების ჩატვირთვა ვერ მოხერხდა." });
  }
});

// GET /api/posts/:id
router.get("/:id", async (req, res) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({ message: "არავალიდური პოსტის ID." });
    }

    const post = await Post.findById(req.params.id).populate("author", "name email");
    if (!post) {
      return res.status(404).json({ message: "პოსტი ვერ მოიძებნა." });
    }

    res.json(post);
  } catch (error) {
    res.status(500).json({ message: "პოსტის მიღება ვერ მოხერხდა." });
  }
});

// POST /api/posts
router.post("/", async (req, res) => {
  try {
    const { title, content, author, authorName, tags, published } = req.body;

    if (!title || !content) {
      return res.status(400).json({
        message: "პოსტის სათაური და შინაარსი აუცილებელია.",
      });
    }

    const post = await Post.create({
      title: title.trim(),
      content: content.trim(),
      author: author || undefined,
      authorName: authorName?.trim() || "ლუკა ფრუიძე",
      tags: normalizeTags(tags),
      published: typeof published === "boolean" ? published : true,
    });

    res.status(201).json(post);
  } catch (error) {
    res.status(400).json({ message: error.message || "პოსტის შექმნა ვერ მოხერხდა." });
  }
});

async function updatePost(req, res) {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({ message: "არავალიდური პოსტის ID." });
    }

    const updates = { ...req.body };
    if ("tags" in updates) {
      updates.tags = normalizeTags(updates.tags);
    }

    const post = await Post.findByIdAndUpdate(req.params.id, updates, {
      new: true,
      runValidators: true,
    }).populate("author", "name email");

    if (!post) {
      return res.status(404).json({ message: "პოსტი ვერ მოიძებნა." });
    }

    res.json(post);
  } catch (error) {
    res.status(400).json({ message: error.message || "პოსტის განახლება ვერ მოხერხდა." });
  }
}

// PUT & PATCH /api/posts/:id
router.put("/:id", updatePost);
router.patch("/:id", updatePost);

// DELETE /api/posts/:id
router.delete("/:id", async (req, res) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({ message: "არავალიდური პოსტის ID." });
    }

    const deleted = await Post.findByIdAndDelete(req.params.id);
    if (!deleted) {
      return res.status(404).json({ message: "პოსტი ვერ მოიძებნა." });
    }

    res.json({ message: "პოსტი წარმატებით წაიშალა.", id: req.params.id });
  } catch (error) {
    res.status(500).json({ message: "პოსტის წაშლა ვერ მოხერხდა." });
  }
});

export default router;
