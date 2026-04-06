// AgentFlow - Multi-Agent Research Pipeline
// Backend server: handles Groq API calls safely

const express = require("express");
const cors = require("cors");
const path = require("path");
require("dotenv").config();

const app = express();
app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, "public")));

// ─── Agent Definitions ────────────────────────────────────────────────────────
const AGENTS = {
  planner: {
    name: "Planner",
    system: `You are a research Planner agent. Given a topic, output a concise numbered list (4-5 items) of specific research sub-questions or focus areas that would give a thorough understanding of the topic. Be concrete and specific. Format: just the numbered list, no preamble. Keep each item to one sentence.`,
  },
  researcher: {
    name: "Researcher",
    system: `You are a Researcher agent. Given a research plan (list of sub-questions), provide brief but substantive findings for each item. Use your knowledge. Format each finding as: "[Question number]: [2-3 sentence finding]". Be factual and informative.`,
  },
  analyst: {
    name: "Analyst",
    system: `You are an Analyst agent. Given research findings, identify: 1) The 2-3 most important insights, 2) Any tensions or open debates, 3) Real-world implications. Be analytical and concise. Format with clear labels for each section.`,
  },
  writer: {
    name: "Writer",
    system: `You are a Writer agent. Given a research plan, findings, and analysis, write a clean structured research report. Use sections with headers like "## Overview". Include: Overview, Key Findings, Analysis, Implications, Conclusion. Around 350-450 words. Just the report, no meta-commentary.`,
  },
};

// ─── Helper: Call Groq API ────────────────────────────────────────────────────
async function callGroq(systemPrompt, userContent) {
  const response = await fetch("https://api.groq.com/openai/v1/chat/completions", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "Authorization": `Bearer ${process.env.GROQ_API_KEY}`,
    },
    body: JSON.stringify({
      model: "llama-3.3-70b-versatile",
      max_tokens: 1000,
      messages: [
        { role: "system", content: systemPrompt },
        { role: "user", content: userContent },
      ],
    }),
  });

  if (!response.ok) {
    const err = await response.json().catch(() => ({}));
    throw new Error(err.error?.message || `API error ${response.status}`);
  }

  const data = await response.json();
  return data.choices[0]?.message?.content || "";
}

// ─── Main Pipeline Route ───────────────────────────────────────────────────────
app.post("/api/run", async (req, res) => {
  const { topic } = req.body;

  if (!topic || topic.trim().length < 3) {
    return res.status(400).json({ error: "Please provide a valid topic." });
  }

  console.log(`\n🚀 Starting pipeline for: "${topic}"`);

  try {
    console.log("🗂️  Planner running...");
    const plan = await callGroq(AGENTS.planner.system, `Topic: ${topic}`);
    console.log("✅ Planner done");

    console.log("🔍 Researcher running...");
    const research = await callGroq(
      AGENTS.researcher.system,
      `Topic: ${topic}\n\nResearch Plan:\n${plan}`
    );
    console.log("✅ Researcher done");

    console.log("🧠 Analyst running...");
    const analysis = await callGroq(
      AGENTS.analyst.system,
      `Topic: ${topic}\n\nResearch Plan:\n${plan}\n\nResearch Findings:\n${research}`
    );
    console.log("✅ Analyst done");

    console.log("✍️  Writer running...");
    const report = await callGroq(
      AGENTS.writer.system,
      `Topic: ${topic}\n\nResearch Plan:\n${plan}\n\nResearch Findings:\n${research}\n\nAnalysis:\n${analysis}`
    );
    console.log("✅ Writer done — pipeline complete!\n");

    res.json({ plan, research, analysis, report });

  } catch (err) {
    console.error("❌ Pipeline error:", err.message);
    res.status(500).json({ error: err.message });
  }
});

// ─── Start Server ─────────────────────────────────────────────────────────────
const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`\n✅ AgentFlow server running at http://localhost:${PORT}`);
  console.log(`   API key loaded: ${process.env.GROQ_API_KEY ? "YES ✓" : "NO ✗ — set GROQ_API_KEY in .env"}\n`);
});
