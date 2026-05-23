import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI } from "@google/genai";

// Lazy-initialize Gemini API client to prevent startup crashes if GEMINI_API_KEY is not defined yet
let aiClient: GoogleGenAI | null = null;

function getAiClient(): GoogleGenAI {
  if (!aiClient) {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      throw new Error("GEMINI_API_KEY environment variable is not configured. Please add it via the Secrets panel in AI Studio.");
    }
    aiClient = new GoogleGenAI({
      apiKey: apiKey,
      httpOptions: {
        headers: {
          "User-Agent": "aistudio-build",
        },
      },
    });
  }
  return aiClient;
}

async function startServer() {
  const app = express();
  const PORT = 3000;

  // Middleware to parse JSON headers
  app.use(express.json());

  // API Route: Smart Task Recommendations
  app.post("/api/ai/recommend-tasks", async (req, res) => {
    try {
      const { tasks, category } = req.body;
      const ai = getAiClient();
      
      const prompt = `You are a high-level creative director, executive editor, and elite academic coach.
Analyze the following personal dashboard tasks for a Creator, Video Editor, and Student.
Focus Category requested: ${category || "All categories"}
Current Tasks: ${JSON.stringify(tasks || [])}

Provide smart productivity insights and task recommendations. Output format MUST be valid JSON matching this schema:
{
  "recommendations": [
    {
      "title": "Task title suggested",
      "category": "YouTube | Editing | Study | Personal | Business",
      "priority": "High | Medium | Low",
      "reason": "Why this task is recommended for video editing, YouTube growth, or study flow",
      "estimatedMinutes": 45
    }
  ],
  "productivityInsight": "A sharp, cinematic, motivational insight for the day to supercharge focus.",
  "dailyFocusTip": "A tactile, practical workspace suggestion (e.g., color grade lighting, pomodoro interval)."
}`;

      const response = await ai.models.generateContent({
        model: "gemini-3.5-flash",
        contents: prompt,
        config: {
          responseMimeType: "application/json",
        },
      });

      const responseText = response.text || "{}";
      res.json(JSON.parse(responseText.trim()));
    } catch (error: any) {
      console.error("AI recommend-tasks error:", error);
      res.status(500).json({ error: error.message || "Failed to generate recommendations" });
    }
  });

  // API Route: AI Summarize Notes
  app.post("/api/ai/summarize-note", async (req, res) => {
    try {
      const { noteText, noteTitle } = req.body;
      if (!noteText) {
        return res.status(400).json({ error: "Note text is required" });
      }

      const ai = getAiClient();
      const prompt = `You are an elite research summarizer and synthesis engine. 
Analyze and summarize the following note.
Note Title: ${noteTitle || "Untitled Note"}
Note Content:
${noteText}

Extract crucial takeaways, key themes, and actionable items. Output format MUST be valid JSON matching this schema:
{
  "summary": "A concise, high-density, professional executive summary paragraph.",
  "takeaways": ["Takeaway 1", "Takeaway 2", "Takeaway 3"],
  "suggestedTags": ["tag1", "tag2", "tag3"],
  "readingTimeEstimate": "X min read"
}`;

      const response = await ai.models.generateContent({
        model: "gemini-3.5-flash",
        contents: prompt,
        config: {
          responseMimeType: "application/json",
        },
      });

      const responseText = response.text || "{}";
      res.json(JSON.parse(responseText.trim()));
    } catch (error: any) {
      console.error("AI summarize-note error:", error);
      res.status(500).json({ error: error.message || "Failed to summarize note" });
    }
  });

  // API Route: Schedule Optimizer
  app.post("/api/ai/optimize-schedule", async (req, res) => {
    try {
      const { events, tasks } = req.body;
      const ai = getAiClient();

      const prompt = `You are a legendary high-performance consultant for top YouTube creators, Netflix-grade video editors, and double-major students.
Optimize the following day's calendar schedule or tasks. Organize deep focus cycles.
Current Events: ${JSON.stringify(events || [])}
Urgent Tasks: ${JSON.stringify(tasks || [])}

Provide an optimized, high-density cinematic block schedule. Please output a valid JSON matching this schema:
{
  "timeline": [
    {
      "time": "09:00 - 10:30",
      "blockType": "Deep Work | Creative Flow | Study Block | Editing Sprint | Admin Chores",
      "activity": "Detailed activity descriptions, matching creator or student schedule goals",
      "energyLevel": "High | Medium | Low"
    }
  ],
  "rationale": "High-level strategic rationale for this sequencing (e.g. alignment with circadian flow).",
  "focusMusicSuggestion": "Lofi hiphop, synthwave coding playlists, cinematic orchestral, acoustic ambient piano, etc."
}`;

      const response = await ai.models.generateContent({
        model: "gemini-3.5-flash",
        contents: prompt,
        config: {
          responseMimeType: "application/json",
        },
      });

      const responseText = response.text || "{}";
      res.json(JSON.parse(responseText.trim()));
    } catch (error: any) {
      console.error("AI optimize-schedule error:", error);
      res.status(500).json({ error: error.message || "Failed to optimize schedule" });
    }
  });

  // API Route: Weekly Summary & Analytics Insights
  app.post("/api/ai/generate-insights", async (req, res) => {
    try {
      const { analyticsData, tasks } = req.body;
      const ai = getAiClient();

      const prompt = `You are a data-driven productivity analyst with an aesthetic eye.
Analyze the user's weekly metrics and tasks:
Analytics Metrics: ${JSON.stringify(analyticsData || {})}
Completed Tasks: ${JSON.stringify(tasks || [])}

Synthesize a comprehensive report of their current velocity. Provide feedback on project completion, habits, video editing pipeline bottlenecks, and academic workload balancing.
Please output valid JSON matching this schema:
{
  "weeklySummary": "A direct, powerful, highly scannable analysis of the week's accomplishments and challenges.",
  "streaksEvaluation": "Commentary on habit streaks and consistency.",
  "strategicSlogan": "A cinematic, motivational slogan for the next period.",
  "dailyTargetAdjustments": {
    "recommendedStudyHours": 4,
    "recommendedEditingHours": 5,
    "recommendedSleep": 7.5
  },
  "focusScore": 85
}`;

      const response = await ai.models.generateContent({
        model: "gemini-3.5-flash",
        contents: prompt,
        config: {
          responseMimeType: "application/json",
        },
      });

      const responseText = response.text || "{}";
      res.json(JSON.parse(responseText.trim()));
    } catch (error: any) {
      console.error("AI generate-insights error:", error);
      res.status(500).json({ error: error.message || "Failed to generate analytical insights" });
    }
  });

  // Integrate Vite for development, serve static client elements in production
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
    console.log(`[Aether OS Server] Full-stack server running successfully on http://0.0.0.0:${PORT}`);
  });
}

startServer();
