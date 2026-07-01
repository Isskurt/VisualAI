import { File } from 'expo-file-system';

export async function imageToBase64(uri) {
  // Expo SDK 54 moved the legacy readAsStringAsync/EncodingType API out of the
  // main module — importing them from 'expo-file-system' now throws at runtime.
  // The current API reads a file's base64 contents via the File class.
  return await new File(uri).base64();
}

const GEMINI_KEY = process.env.EXPO_PUBLIC_GEMINI_KEY;
// NOTE: Google retired gemini-2.0-flash on June 1, 2026. Using gemini-2.5-flash
// instead — same request/response shape, no other code changes needed.
const GEMINI_URL =
  `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${GEMINI_KEY}`;

export async function analyzeImage(base64Image, prompt) {
  const response = await fetch(GEMINI_URL, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      contents: [
        {
          parts: [
            { text: prompt },
            {
              inline_data: {
                mime_type: 'image/jpeg',
                data: base64Image,
              },
            },
          ],
        },
      ],
    }),
  });
  const json = await response.json();
  return json;
}

export const PROMPTS = {
  academic: `Act as a university professor. Looking at this image, provide an academic-style
analysis: identify the objects present, the educational context, and one piece of
constructive feedback.

Respond ONLY with valid JSON in this exact shape, no extra text:
{
  "objects": ["...", "..."],
  "context": "...",
  "activities": "...",
  "recommendations": "..."
}`,

  safety: `Act as a workplace safety inspector. Looking at this image, identify any visible
hazards, risks, or safety concerns. If none are visible, state that clearly.

Respond ONLY with valid JSON in this exact shape, no extra text:
{
  "objects": ["...", "..."],
  "context": "...",
  "activities": "...",
  "recommendations": "..."
}`,

  inventory: `Act as an asset management clerk. Looking at this image, list every visible
physical asset as a clean inventory list, with no extra commentary.

Respond ONLY with valid JSON in this exact shape, no extra text:
{
  "objects": ["...", "..."],
  "context": "...",
  "activities": "...",
  "recommendations": "..."
}`,
};