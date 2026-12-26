import express from "express";
import { GoogleGenAI } from "@google/genai";

const router = express.Router();

// POST /api/ai/chat
router.post("/chat", async (req, res) => {
  try {
    const prompt = (req.body?.prompt || req.body?.message || "").trim();

    if (!prompt) {
      return res.status(400).json({
        message: "გთხოვთ, შეიყვანოთ შეტყობინება.",
      });
    }

    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      return res.status(500).json({
        message: "სერვერზე GEMINI_API_KEY არ არის მითითებული (.env ფაილში).",
      });
    }

    const ai = new GoogleGenAI({ apiKey });
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: prompt,
      config: {
        systemInstruction:
          "შენ ხარ ლუკა ფრუიძის Full-Stack პორტფოლიოს AI ასისტენტი (TBC Full-Stack კურსის ფინალური პროექტი). უპასუხე მოკლედ, გასაგებად, პროფესიონალურად და ქართულ ენაზე, თუ მომხმარებელი სხვა ენას არ მოითხოვს.",
      },
    });

    return res.json({
      reply: response.text || "პასუხი ვერ გენერირდა.",
    });
  } catch (error) {
    console.error("Gemini AI error:", error);
    return res.status(500).json({
      message: error.message || "AI ასისტენტთან დაკავშირებისას მოხდა შეცდომა.",
    });
  }
});

export default router;
