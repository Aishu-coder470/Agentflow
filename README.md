# AgentFlow — Multi-Agent Research Pipeline

A multi-agent AI research pipeline powered by the **Groq API** (llama-3.3-70b-versatile).

## How it works

Four specialized agents run sequentially, each passing context to the next:

1. **Planner** — Breaks your topic into 4-5 focused research sub-questions
2. **Researcher** — Answers each sub-question with factual findings
3. **Analyst** — Extracts insights, tensions, and real-world implications
4. **Writer** — Synthesizes everything into a polished research report

## Setup

### 1. Install dependencies
```bash
npm install
```

### 2. Configure your Groq API key
```bash
cp .env.example .env
```
Then edit `.env` and replace `your_groq_api_key_here` with your actual key from https://console.groq.com

### 3. Start the server
```bash
npm start
```

### 4. Open the app
Visit http://localhost:3000 in your browser.

## Model

This project uses **llama-3.3-70b-versatile** via the Groq API.  
You can change the model in `server.js` (the `model` field in `callGroq`) to any model supported by Groq, e.g.:
- `llama-3.1-8b-instant` (faster, lighter)
- `mixtral-8x7b-32768` (larger context)
- `gemma2-9b-it`

## Project structure

```
agentflow/
├── server.js          # Express server + Groq API calls + agent pipeline
├── public/
│   └── index.html     # Frontend UI
├── .env.example       # Environment variable template
├── package.json
└── README.md
```
