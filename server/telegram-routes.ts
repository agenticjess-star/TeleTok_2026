import { Router, Request, Response } from "express";
import { storage } from "./storage";
import { AssemblyAI } from "assemblyai";
import { formatTranscription } from "./ai-formatter";
import { fallbackFormatTranscription } from "./fallback-formatter";
import fs from "fs";
import os from "os";
import path from "path";
import { promisify } from "util";
import { exec } from "child_process";

const execAsync = promisify(exec);
const router = Router();

const TELEGRAM_API = "https://api.telegram.org/bot";

async function sendTelegramMessage(botToken: string, chatId: number | string, text: string) {
  const url = `${TELEGRAM_API}${botToken}/sendMessage`;
  const res = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ chat_id: chatId, text, parse_mode: "Markdown" }),
  });
  return res.json();
}

async function downloadTikTokVideo(tiktokUrl: string): Promise<string> {
  const cleanUrl = tiktokUrl.split("?")[0].split("#")[0];
  const encodedUrl = encodeURI(cleanUrl);
  const timestamp = Date.now();
  const tempDir = os.tmpdir();
  const outputPath = path.join(tempDir, `tiktok_tg_${timestamp}.mp4`);

  try {
    await execAsync(`yt-dlp --no-check-certificate --no-warnings -q --force-ipv4 --no-playlist -o "${outputPath}" "${encodedUrl}"`);
  } catch {
    await execAsync(`yt-dlp --format "best[ext=mp4]" --force-ipv4 -o "${outputPath}" "${encodedUrl}"`);
  }

  if (fs.existsSync(outputPath) && fs.statSync(outputPath).size > 0) return outputPath;
  throw new Error("Failed to download video");
}

async function extractAudio(videoPath: string): Promise<string> {
  const timestamp = Date.now();
  const outputPath = path.join(os.tmpdir(), `audio_tg_${timestamp}.mp3`);
  try {
    await execAsync(`ffmpeg -i "${videoPath}" -q:a 0 -map a "${outputPath}" -y`);
  } catch {
    await execAsync(`ffmpeg -i "${videoPath}" -vn -acodec libmp3lame -q:a 2 "${outputPath}" -y`);
  }
  if (fs.existsSync(outputPath) && fs.statSync(outputPath).size > 0) return outputPath;
  throw new Error("Failed to extract audio");
}

// Telegram bot webhook — called by Telegram when someone messages the bot
router.post("/webhook/:userId", async (req: Request, res: Response) => {
  // Acknowledge immediately so Telegram doesn't retry
  res.status(200).json({ ok: true });

  try {
    const { userId } = req.params;
    const update = req.body;

    const message = update.message || update.channel_post;
    if (!message || !message.text) return;

    const chatId = message.chat.id;
    const text: string = message.text;

    // Find TikTok URLs in the message
    const urlRegex = /https?:\/\/(?:www\.|vm\.|m\.)?tiktok\.com\/\S+/gi;
    const urls = text.match(urlRegex);
    if (!urls || urls.length === 0) return;

    // Get user profile for API keys and bot token
    const userProfile = await storage.getUserById(userId);
    if (!userProfile || !userProfile.telegram_bot_token) return;

    const botToken = userProfile.telegram_bot_token;

    for (const rawUrl of urls) {
      const url = rawUrl.replace(/[.,!?\s]+$/, "");

      await sendTelegramMessage(botToken, chatId, `⏳ Processing: ${url}\n\nTranscribing your TikTok...`);

      try {
        // Resolve API keys: user's own > system fallback
        const rawAssemblyKey = userProfile.assemblyai_api_key || process.env.ASSEMBLYAI_API_KEY || process.env.ASSEMBLYAI_KEY || "";
        const assemblyApiKey = rawAssemblyKey.includes("=") ? rawAssemblyKey.split("=").pop()?.trim().split(" ")[0] : rawAssemblyKey.trim();
        const rawGeminiKey = userProfile.google_ai_api_key || process.env.GEMINI_API_KEY || process.env.GOOGLE_GEMINI_API_KEY || "";
        const geminiApiKey = rawGeminiKey.includes("=") ? rawGeminiKey.split("=").pop()?.trim().split(" ")[0] : rawGeminiKey.trim();

        if (!assemblyApiKey) {
          await sendTelegramMessage(botToken, chatId, "❌ No AssemblyAI API key configured. Please add one in your TTT account settings.");
          continue;
        }

        const videoPath = await downloadTikTokVideo(url);
        const audioPath = await extractAudio(videoPath);

        // Transcribe
        const client = new AssemblyAI({ apiKey: assemblyApiKey });
        const transcript = await client.transcripts.transcribe({ audio: audioPath, language_code: "en_us" });

        // Cleanup
        try { fs.existsSync(videoPath) && fs.unlinkSync(videoPath); } catch {}
        try { fs.existsSync(audioPath) && fs.unlinkSync(audioPath); } catch {}

        if (transcript.status !== "completed" || !transcript.text) {
          await sendTelegramMessage(botToken, chatId, "❌ Transcription failed. Please try again.");
          continue;
        }

        const transcriptionText = transcript.text;

        // Format with AI
        let formattedText = "", videoType = "", keyTakeaway = "", contentTags: string[] = [], contentTitle = "";
        if (geminiApiKey) {
          try {
            const result = await formatTranscription(transcriptionText, geminiApiKey);
            formattedText = result.formatted_text;
            videoType = result.video_type;
            keyTakeaway = result.key_takeaway || "";
            contentTags = result.content_tags || [];
            contentTitle = result.content_title || "";
          } catch {
            const fallback = fallbackFormatTranscription(transcriptionText);
            formattedText = fallback.formatted_text;
            videoType = fallback.video_type;
            keyTakeaway = fallback.key_takeaway || "";
            contentTags = fallback.content_tags || [];
            contentTitle = fallback.content_title || "";
          }
        } else {
          const fallback = fallbackFormatTranscription(transcriptionText);
          formattedText = fallback.formatted_text;
          videoType = fallback.video_type;
          keyTakeaway = fallback.key_takeaway || "";
          contentTags = fallback.content_tags || [];
          contentTitle = fallback.content_title || "";
        }

        // Save to database under user's account
        await storage.createTranscription({
          tiktok_url: url,
          transcription_text: transcriptionText,
          formatted_text: formattedText || null,
          video_type: videoType || null,
          key_takeaway: keyTakeaway || null,
          content_tags: contentTags || [],
          content_title: contentTitle || null,
          user_id: userId,
          source: "telegram",
        });

        // Send result back to Telegram
        const title = contentTitle || "Transcription";
        const takeaway = keyTakeaway ? `\n\n💡 *Key Takeaway:* ${keyTakeaway}` : "";
        const preview = transcriptionText.length > 800 ? transcriptionText.slice(0, 800) + "..." : transcriptionText;
        const reply = `✅ *${title}*${takeaway}\n\n📝 *Transcript:*\n${preview}\n\n_Saved to your TTT history._`;

        await sendTelegramMessage(botToken, chatId, reply);
      } catch (err) {
        const msg = err instanceof Error ? err.message : "Unknown error";
        await sendTelegramMessage(botToken, chatId, `❌ Error processing this video: ${msg}`);
      }
    }
  } catch (err) {
    console.error("Telegram webhook handler error:", err);
  }
});

// Validate and set up a Telegram bot webhook
router.post("/setup", async (req: Request, res: Response) => {
  try {
    const { userId, botToken } = req.body as { userId: string; botToken: string };
    if (!userId || !botToken) {
      return res.status(400).json({ error: "userId and botToken are required" });
    }

    // Validate the token with Telegram
    const getMeRes = await fetch(`${TELEGRAM_API}${botToken}/getMe`);
    const getMeData = await getMeRes.json() as any;
    if (!getMeData.ok) {
      return res.status(400).json({ error: "Invalid Telegram bot token. Make sure you copied it correctly from @BotFather." });
    }

    // Register the webhook with Telegram
    const domain = process.env.REPLIT_DOMAINS?.split(",")[0] || "";
    if (!domain) {
      return res.status(500).json({ error: "Could not determine server domain for webhook URL." });
    }
    const webhookUrl = `https://${domain}/api/telegram/webhook/${userId}`;

    const setWebhookRes = await fetch(`${TELEGRAM_API}${botToken}/setWebhook`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ url: webhookUrl, allowed_updates: ["message", "channel_post"] }),
    });
    const setWebhookData = await setWebhookRes.json() as any;
    if (!setWebhookData.ok) {
      return res.status(500).json({ error: `Failed to register webhook: ${setWebhookData.description}` });
    }

    return res.status(200).json({
      ok: true,
      botUsername: getMeData.result.username,
      webhookUrl,
    });
  } catch (err) {
    const msg = err instanceof Error ? err.message : "Unknown error";
    return res.status(500).json({ error: msg });
  }
});

export default router;
