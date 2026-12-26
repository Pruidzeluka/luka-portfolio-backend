import express from "express";
import mongoose from "mongoose";
import Project from "../models/Project.js";
import { authMiddleware } from "../middleware/authMiddleware.js";

const router = express.Router();

// Protect all /api/projects routes with JWT authMiddleware
router.use(authMiddleware);

function normalizeTechStack(techStack) {
  if (Array.isArray(techStack)) {
    return techStack.map((item) => String(item).trim()).filter(Boolean);
  }
  if (typeof techStack === "string") {
    return techStack
      .split(",")
      .map((item) => item.trim())
      .filter(Boolean);
  }
  return [];
}

// GET /api/projects
router.get("/", async (req, res) => {
  try {
    const projects = await Project.find()
      .populate("owner", "name email")
      .sort({ createdAt: -1 });
    res.json(projects);
  } catch (error) {
    res.status(500).json({ message: "პროექტების ჩატვირთვა ვერ მოხერხდა." });
  }
});

// GET /api/projects/:id
router.get("/:id", async (req, res) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({ message: "არავალიდური პროექტის ID." });
    }

    const project = await Project.findById(req.params.id).populate("owner", "name email");
    if (!project) {
      return res.status(404).json({ message: "პროექტი ვერ მოიძებნა." });
    }

    res.json(project);
  } catch (error) {
    res.status(500).json({ message: "პროექტის მიღება ვერ მოხერხდა." });
  }
});

// POST /api/projects
router.post("/", async (req, res) => {
  try {
    const { title, description, techStack, liveUrl, githubUrl } = req.body;

    if (!title || !description) {
      return res.status(400).json({
        message: "პროექტის სათაური და აღწერა აუცილებელია.",
      });
    }

    const project = await Project.create({
      title: title.trim(),
      description: description.trim(),
      techStack: normalizeTechStack(techStack),
      liveUrl: liveUrl?.trim() || "",
      githubUrl: githubUrl?.trim() || "",
      owner: req.user.id,
    });

    const populated = await project.populate("owner", "name email");
    res.status(201).json(populated);
  } catch (error) {
    res.status(400).json({ message: error.message || "პროექტის დამატება ვერ მოხერხდა." });
  }
});

async function updateProject(req, res) {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({ message: "არავალიდური პროექტის ID." });
    }

    const updates = { ...req.body };
    if ("techStack" in updates) {
      updates.techStack = normalizeTechStack(updates.techStack);
    }

    const project = await Project.findByIdAndUpdate(req.params.id, updates, {
      new: true,
      runValidators: true,
    }).populate("owner", "name email");

    if (!project) {
      return res.status(404).json({ message: "პროექტი ვერ მოიძებნა." });
    }

    res.json(project);
  } catch (error) {
    res.status(400).json({ message: error.message || "პროექტის განახლება ვერ მოხერხდა." });
  }
}

// PUT & PATCH /api/projects/:id
router.put("/:id", updateProject);
router.patch("/:id", updateProject);

// DELETE /api/projects/:id
router.delete("/:id", async (req, res) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({ message: "არავალიდური პროექტის ID." });
    }

    const deleted = await Project.findByIdAndDelete(req.params.id);
    if (!deleted) {
      return res.status(404).json({ message: "პროექტი ვერ მოიძებნა." });
    }

    res.json({ message: "პროექტი წარმატებით წაიშალა.", id: req.params.id });
  } catch (error) {
    res.status(500).json({ message: "პროექტის წაშლა ვერ მოხერხდა." });
  }
});

export default router;
