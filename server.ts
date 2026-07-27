import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI } from "@google/genai";
import dotenv from "dotenv";

dotenv.config();

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json({ limit: "5mb" }));

  // API endpoint for AI generated MDM inspection summary / report remarks
  app.post("/api/generate-remark", async (req, res) => {
    try {
      const apiKey = process.env.GEMINI_API_KEY;
      if (!apiKey) {
        return res.status(400).json({ error: "GEMINI_API_KEY is not configured" });
      }

      const { monthName, year, totalWorkingDays, totalMealsServed, avgAttendance, schoolName } = req.body;

      const ai = new GoogleGenAI({ apiKey });
      const prompt = `You are a primary school education and Midday Meal (MDM) inspector in Gujarat. Write an official, concise, encouraging inspection remark/summary in Gujarati for ${schoolName || "ભીખાપુરા પ્રાથમિક શાળા"}.
      Month: ${monthName} ${year}
      Total Working Days: ${totalWorkingDays}
      Total Midday Meals Served: ${totalMealsServed}
      Average Daily Attendance: ${avgAttendance}
      Include positive feedback on food quality, hygienic distribution of Alpahar (morning snack) & MDM, and compliance with PM POSHAN guidelines. Keep it around 3-4 bullet points in formal Gujarati.`;

      const response = await ai.models.generateContent({
        model: "gemini-2.5-flash",
        contents: prompt,
      });

      const text = response.text || "મધ્યાહન ભોજન અને અલ્પહાર વિતરણ નિયમિત અને સ્વચ્છતાપૂર્વક થયેલ છે.";
      res.json({ remark: text });
    } catch (err: any) {
      console.error("Gemini API Error:", err);
      res.status(500).json({ error: err.message || "Failed to generate report remark" });
    }
  });

  // Vite middleware for development vs static production
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Bhikhapura MDM App server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
