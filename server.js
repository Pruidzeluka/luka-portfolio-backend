import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import mongoose from "mongoose";

import authRoutes from "./routes/authRoutes.js";
import userRoutes from "./routes/userRoutes.js";
import projectRoutes from "./routes/projectRoutes.js";
import postRoutes from "./routes/postRoutes.js";
import aiRoutes from "./routes/aiRoutes.js";

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

app.use(
  cors({
    origin: process.env.CLIENT_URL ? process.env.CLIENT_URL.split(",").map((u) => u.trim()) : true,
    credentials: true,
  })
);
app.use(express.json());

app.get("/api/health", (req, res) => {
  res.json({
    status: "ok",
    message: "Luka Pruidze Portfolio API მუშაობს",
    timestamp: new Date().toISOString(),
  });
});

app.use("/api/auth", authRoutes);
app.use("/api/users", userRoutes);
app.use("/api/projects", projectRoutes);
app.use("/api/posts", postRoutes);
app.use("/api/ai", aiRoutes);

app.use((req, res) => {
  res.status(404).json({ message: `მისამართი ვერ მოიძებნა: ${req.originalUrl}` });
});

app.use((err, req, res, next) => {
  console.error("Server error:", err);
  res.status(err.status || 500).json({
    message: err.message || "სერვერის შიდა შეცდომა",
  });
});

async function startServer() {
  if (!process.env.MONGO_URI) {
    console.warn("გაფრთხილება: MONGO_URI არ არის მითითებული .env ფაილში.");
  } else {
    try {
      await mongoose.connect(process.env.MONGO_URI);
      console.log("MongoDB წარმატებით დაუკავშირდა.");
    } catch (error) {
      console.error("MongoDB კავშირის შეცდომა:", error.message);
      process.exit(1);
    }
  }

  app.listen(PORT, () => {
    console.log(`სერვერი გაშვებულია პორტზე: http://localhost:${PORT}`);
  });
}

startServer();
