import { serve } from "@hono/node-server";
import { Hono } from "hono";
import OpenAI from "openai";
import "dotenv/config";

const app = new Hono();

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

app.get("/", (c) => {
  const html = `
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Simple Whisper Transcription</title>
    <style>
        body { 
            font-family: "Times New Roman", serif; 
            max-width: 600px; 
            margin: 50px auto; 
            padding: 20px;
        }
        .upload-form { 
            border: 1px solid #ccc; 
            padding: 30px; 
            margin-bottom: 20px; 
        }
        input[type="file"] { 
            margin: 10px 0; 
        }
        button { 
            padding: 10px 20px; 
            font-size: 16px; 
        }
    </style>
</head>
<body>
    <h1>Audio Transcription</h1>
    <div class="upload-form">
        <p>Upload an audio file to transcribe it using OpenAI Whisper:</p>
        <form action="/upload" method="post" enctype="multipart/form-data" onsubmit="showLoading()">
            <input type="file" name="audio" accept="audio/*" required>
            <br>
            <button type="submit" id="submitBtn">Transcribe Audio</button>
        </form>
    </div>
    <script>
        function showLoading() {
            const btn = document.getElementById('submitBtn');
            btn.textContent = 'Transcribing...';
            btn.disabled = true;
        }
    </script>
    </div>
</body>
</html>
  `;
  return c.html(html);
});

app.post("/upload", async (c) => {
  try {
    const body = await c.req.parseBody();
    const audioFile = body["audio"] as File;

    if (!audioFile) {
      return c.html(
        `
        <h1>Error</h1>
        <p>No audio file uploaded.</p>
        <a href="/">Go back</a>
      `,
        400
      );
    }

    // Transcribe with OpenAI Whisper
    const transcription = await openai.audio.transcriptions.create({
      file: audioFile,
      model: "whisper-1",
    });

    const resultHtml = `
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Transcription Result</title>
    <style>
        body { 
            font-family: "Times New Roman", serif; 
            max-width: 600px; 
            margin: 50px auto; 
            padding: 20px;
        }
        .result-box { 
            border: 1px solid #ccc; 
            padding: 20px; 
            margin: 20px 0; 
            background-color: #f9f9f9;
        }
        textarea { 
            width: 100%; 
            height: 200px; 
            font-family: "Times New Roman", serif;
            margin: 10px 0;
        }
        button { 
            padding: 10px 20px; 
            font-size: 16px; 
            margin: 5px;
        }
    </style>
</head>
<body>
    <h1>Transcription Result</h1>
    <div class="result-box">
        <h3>Transcribed Text:</h3>
        <textarea readonly id="transcription">${transcription.text}</textarea>
        <br>
        <button onclick="copyToClipboard()" id="copyBtn">
            Copy to Clipboard
        </button>
        <button onclick="downloadText()">Download as Text File</button>
    </div>
    <a href="/">Transcribe Another File</a>

    <script>
        function copyToClipboard() {
            const text = document.getElementById('transcription').value;
            navigator.clipboard.writeText(text);
            const btn = document.getElementById('copyBtn');
            btn.textContent = 'Copied!';
            setTimeout(() => {
                btn.textContent = 'Copy to Clipboard';
            }, 2000);
        }

        function downloadText() {
            const text = document.getElementById('transcription').value;
            const blob = new Blob([text], { type: 'text/plain' });
            const url = window.URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url;
            a.download = 'transcription.txt';
            document.body.appendChild(a);
            a.click();
            window.URL.revokeObjectURL(url);
            document.body.removeChild(a);
        }
    </script>
</body>
</html>
    `;

    return c.html(resultHtml);
  } catch (error) {
    console.error("Transcription error:", error);
    return c.html(
      `
      <h1>Error</h1>
      <p>Failed to transcribe audio: ${
        error instanceof Error ? error.message : "Unknown error"
      }</p>
      <a href="/">Go back</a>
    `,
      500
    );
  }
});

app.post("/upload-api", async (c) => {
  try {
    const body = await c.req.parseBody();
    const audioFile = body["audio"] as File;
    
    if (!audioFile) {
      return c.text("No audio file uploaded", 400);
    }

    // Transcribe with OpenAI Whisper
    const transcription = await openai.audio.transcriptions.create({
      file: audioFile,
      model: "whisper-1",
    });

    return c.text(transcription.text);

  } catch (error) {
    console.error("Transcription error:", error);
    return c.text(`Failed to transcribe audio: ${error instanceof Error ? error.message : "Unknown error"}`, 500);
  }
});

const port = parseInt(process.env.PORT || "3000");

serve(
  {
    fetch: app.fetch,
    port: port,
  },
  (info) => {
    console.log(`Server is running on http://localhost:${info.port}`);
  }
);
