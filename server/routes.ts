import type { Express, Request, Response } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import axios from "axios";
import fs from "fs";
import os from "os";
import path from "path";
import { promisify } from "util";
import { exec } from "child_process";
import { AssemblyAI } from "assemblyai";

const execAsync = promisify(exec);

export async function registerRoutes(app: Express): Promise<Server> {
  // Transcribe TikTok video route
  app.post("/api/transcribe", async (req: Request, res: Response) => {
    try {
      const { url } = req.body;

      if (!url) {
        return res.status(400).json({ error: "URL is required" });
      }

      // Validate TikTok URL
      const tiktokRegex = /https?:\/\/(www\.|vm\.)?tiktok\.com\/.+/i;
      if (!tiktokRegex.test(url)) {
        return res.status(400).json({ error: "Invalid TikTok URL format" });
      }

      // Get the AssemblyAI API key from environment variables
      const assemblyApiKey = process.env.ASSEMBLYAI_API_KEY;
      if (!assemblyApiKey) {
        return res.status(500).json({ error: "AssemblyAI API key is not configured" });
      }

      // Download TikTok video and extract audio
      const videoPath = await downloadTikTokVideo(url);
      if (!videoPath) {
        return res.status(500).json({ error: "Failed to download TikTok video" });
      }

      // Extract audio from video
      const audioPath = await extractAudioFromVideo(videoPath);
      if (!audioPath) {
        return res.status(500).json({ error: "Failed to extract audio from video" });
      }

      // Transcribe audio using AssemblyAI
      const transcriptionText = await transcribeAudio(audioPath, assemblyApiKey);

      // Clean up temporary files
      fs.unlinkSync(videoPath);
      fs.unlinkSync(audioPath);

      // Store transcription in database
      try {
        await storage.createTranscription({
          tiktok_url: url,
          transcription_text: transcriptionText,
        });
      } catch (error) {
        console.error("Failed to store transcription:", error);
        // Continue with the response even if storage fails
      }

      return res.status(200).json({ text: transcriptionText, url });
    } catch (error) {
      console.error("Transcription error:", error);
      return res.status(500).json({ 
        error: error instanceof Error ? error.message : "Failed to transcribe video" 
      });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}

async function downloadTikTokVideo(tiktokUrl: string): Promise<string> {
  try {
    const tempDir = os.tmpdir();
    const outputPath = path.join(tempDir, `tiktok_${Date.now()}.mp4`);
    
    // Using yt-dlp to download TikTok videos (it handles TikTok's protections)
    await execAsync(`yt-dlp -o "${outputPath}" "${tiktokUrl}"`);
    
    if (fs.existsSync(outputPath)) {
      return outputPath;
    }
    throw new Error("Failed to download video");
  } catch (error) {
    console.error("Error downloading TikTok video:", error);
    throw new Error("Failed to download TikTok video");
  }
}

async function extractAudioFromVideo(videoPath: string): Promise<string> {
  try {
    const tempDir = os.tmpdir();
    const outputPath = path.join(tempDir, `audio_${Date.now()}.mp3`);
    
    // Using ffmpeg to extract audio
    await execAsync(`ffmpeg -i "${videoPath}" -q:a 0 -map a "${outputPath}"`);
    
    if (fs.existsSync(outputPath)) {
      return outputPath;
    }
    throw new Error("Failed to extract audio");
  } catch (error) {
    console.error("Error extracting audio:", error);
    throw new Error("Failed to extract audio from video");
  }
}

async function transcribeAudio(audioPath: string, apiKey: string): Promise<string> {
  try {
    // Create AssemblyAI client
    const client = new AssemblyAI({ apiKey });
    
    // Read audio file as buffer
    const audioBuffer = fs.readFileSync(audioPath);
    
    // Upload the audio file
    const uploadResponse = await client.transcripts.upload(audioBuffer);
    
    // Start transcription
    const transcript = await client.transcripts.transcribe({
      audio: uploadResponse.upload_url,
      language_code: "en_us"
    });
    
    // Check if transcription was successful
    if (transcript.status === "completed" && transcript.text) {
      return transcript.text;
    } else {
      throw new Error("Transcription failed or returned empty text");
    }
  } catch (error) {
    console.error("Error transcribing audio with AssemblyAI:", error);
    throw new Error("Failed to transcribe audio");
  }
}
