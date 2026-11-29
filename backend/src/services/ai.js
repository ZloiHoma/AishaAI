import OpenAI from "openai";
import fs from "fs";
import dotenv from "dotenv";
dotenv.config();

const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });

export async function transcribe(filePath) {
  const resp = await openai.audio.transcriptions.create({
    file: fs.createReadStream(filePath),
    model: "whisper-1",
    language: "ru",
  });
  return resp.text;
}

export async function parseCommand(transcript) {
  const completion = await openai.chat.completions.create({
    model: "gpt-4o-mini",
    messages: [
      {
        role: "system",
        content:
          'Ты парсер строительных команд. Верни СТРОГО JSON: {"stage": "название этапа", "progress": число 0-100, "material": "название или null", "qty": число или null}. Никакого текста вокруг.',
      },
      { role: "user", content: transcript },
    ],
    response_format: { type: "json_object" },
  });
  return JSON.parse(completion.choices[0].message.content);
}