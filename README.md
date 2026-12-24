# TRACE AI — Visual Evidence Lab

A small, runnable AI web app for analyzing uploaded images or sampled video frames for **public landmark clues and broad-area estimates**. It does not identify people, locate private homes, or track anyone.

## Requirements
- Node.js 18+ (uses built-in `fetch`)
- An OpenAI API key with access to a vision-capable model

## Run it
1. Open a terminal in this folder.
2. Install dependencies: `npm install`
3. Copy `.env.example` to `.env` and add your API key to `OPENAI_API_KEY`.
4. Start: `npm start`
5. Visit `http://localhost:3000`.

Keep `.env` private. The API key stays on the server and is never sent to the browser. Uploaded frames are sent to the configured AI provider only after you press **Analyze source**. The app samples up to six frames locally in the browser and sends those frames for analysis.

## What the progress means
1. Load and validate the source.
2. Sample up to six evenly spaced video frames (or use the uploaded image).
3. Ask the vision model to inspect public visual clues.
4. Require the model to distinguish visible observations from interpretations.
5. Render the report, confidence labels, limitations, and a broad-area map search link when a supported area estimate exists.

The progress display describes app stages; it is not a display of hidden model reasoning. The report shows concise evidence summaries, not private chain-of-thought. AI results can be wrong and should be independently verified.
