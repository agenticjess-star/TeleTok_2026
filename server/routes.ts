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
import { formatTranscription } from "./ai-formatter";
import { fallbackFormatTranscription } from './fallback-formatter';
import authRoutes from "./auth-routes";

const execAsync = promisify(exec);

export async function registerRoutes(app: Express): Promise<Server> {
  // Register authentication routes
  app.use('/api/auth', authRoutes);
  // Endpoint to get SQL for table creation
  app.get("/api/supabase-setup", (req: Request, res: Response) => {
    const sql = `
-- Migration SQL for Supabase
-- Run this in the Supabase SQL Editor

-- Create users table
CREATE TABLE IF NOT EXISTS public.users (
  id TEXT PRIMARY KEY,
  email TEXT NOT NULL UNIQUE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW() NOT NULL,
  is_onboarded BOOLEAN DEFAULT FALSE NOT NULL,
  is_premium BOOLEAN DEFAULT FALSE NOT NULL,
  first_transcription_completed BOOLEAN DEFAULT FALSE NOT NULL
);

-- Create transcriptions table
CREATE TABLE IF NOT EXISTS public.transcriptions (
  id SERIAL PRIMARY KEY,
  tiktok_url TEXT NOT NULL,
  transcription_text TEXT NOT NULL,
  formatted_text TEXT,
  video_type TEXT,
  key_takeaway TEXT,
  content_tags TEXT[],
  content_title TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW() NOT NULL,
  user_id TEXT REFERENCES public.users(id) ON DELETE CASCADE
);

-- Grant necessary permissions for the anon role
GRANT SELECT, INSERT, UPDATE ON public.users TO anon;
GRANT SELECT, INSERT, UPDATE ON public.transcriptions TO anon;
GRANT USAGE, SELECT ON SEQUENCE transcriptions_id_seq TO anon;
    `;
    
    res.setHeader('Content-Type', 'text/html');
    return res.status(200).send(`
      <html>
        <head>
          <title>Supabase Setup</title>
          <style>
            body { font-family: sans-serif; padding: 40px; line-height: 1.6; color: #333; max-width: 800px; mx-auto; }
            pre { background: #f4f4f4; padding: 20px; border-radius: 8px; overflow-x: auto; border: 1px solid #ddd; }
            h1 { color: #000; }
            .copy-btn { background: #000; color: #fff; border: none; padding: 10px 20px; border-radius: 6px; cursor: pointer; font-weight: bold; }
          </style>
        </head>
        <body>
          <h1>Supabase Database Setup</h1>
          <p>Copy and run the following SQL in your Supabase SQL Editor to initialize your database tables:</p>
          <button class="copy-btn" onclick="copySql()">Copy SQL</button>
          <pre id="sql-code">${sql}</pre>
          <script>
            function copySql() {
              const text = document.getElementById('sql-code').innerText;
              navigator.clipboard.writeText(text);
              alert('SQL copied to clipboard!');
            }
          </script>
        </body>
      </html>
    `);
  });
  
  // Get transcription history
  app.get("/api/transcriptions", async (req: Request, res: Response) => {
    try {
      // Get limit from query parameters, default to 10 if not specified
      const limit = parseInt(req.query.limit as string) || 10;
      
      // Get recent transcriptions
      const transcriptions = await storage.getRecentTranscriptions(limit);
      
      return res.status(200).json({ transcriptions });
    } catch (error) {
      console.error("Failed to fetch transcription history:", error);
      return res.status(500).json({ error: "Failed to fetch transcription history" });
    }
  });

  // Transcribe TikTok video route
  app.post("/api/transcribe", async (req: Request, res: Response) => {
    try {
      console.log("Transcription request received:", { body: req.body });
      const { url } = req.body;

      // Resolve user-specific API keys if signed in
      let userAssemblyKey: string | null = null;
      let userGeminiKey: string | null = null;
      let userId: string | null = null;
      try {
        const { data: sessionData } = await (await import("./supabase")).supabase.auth.getSession();
        if (sessionData?.session?.user?.id) {
          userId = sessionData.session.user.id;
          const userProfile = await storage.getUserById(userId);
          if (userProfile?.assemblyai_api_key) userAssemblyKey = userProfile.assemblyai_api_key;
          if (userProfile?.google_ai_api_key) userGeminiKey = userProfile.google_ai_api_key;
        }
      } catch { /* non-fatal, fall back to system keys */ }

      if (!url) {
        console.log("Error: URL is required");
        return res.status(400).json({ error: "URL is required" });
      }

      // Extract TikTok URL from the input (user may paste full share text)
      const urlExtractRegex = /https?:\/\/(?:www\.|vm\.|m\.)?tiktok\.com\/\S+/i;
      const urlMatch = url.match(urlExtractRegex);
      
      // Validate TikTok URL - accept a wide range of TikTok URL formats
      const tiktokRegex = /https?:\/\/(www\.|vm\.)?tiktok\.com\/(@?[\w.-]+\/?(video\/\d+)?|[\w]+\/|v\/[\w]+)/i;
      if (!urlMatch || !tiktokRegex.test(urlMatch[0])) {
        console.log("Error: Invalid TikTok URL format:", url);
        return res.status(400).json({ error: "Invalid TikTok URL format. Please use the direct link from TikTok's share button." });
      }
      
      // Use just the extracted URL (strip surrounding share text)
      const cleanedUrl = urlMatch[0].replace(/[.,!?\s]+$/, '');
      console.log("Valid TikTok URL format detected:", cleanedUrl);

      // Get the AssemblyAI API key — user's own key takes priority over system key
      const rawAssemblyKey = userAssemblyKey || process.env.ASSEMBLYAI_API_KEY || process.env.ASSEMBLYAI_KEY || '';
      const assemblyApiKey = rawAssemblyKey.includes('=') ? rawAssemblyKey.split('=').pop()?.trim().split(' ')[0] : rawAssemblyKey.trim();
      
      if (!assemblyApiKey) {
        console.log("Error: AssemblyAI API key is not configured. Please check environment variables.");
        return res.status(500).json({ error: "AssemblyAI API key is not configured. Please add ASSEMBLYAI_API_KEY to your secrets." });
      }
      console.log("AssemblyAI API key found");

      // Download TikTok video and extract audio
      console.log("Downloading TikTok video:", cleanedUrl);
      const videoPath = await downloadTikTokVideo(cleanedUrl);
      if (!videoPath) {
        console.log("Error: Failed to download TikTok video");
        return res.status(500).json({ error: "Failed to download TikTok video" });
      }
      console.log("Video downloaded successfully to:", videoPath);

      // Extract audio from video
      console.log("Extracting audio from video");
      const audioPath = await extractAudioFromVideo(videoPath);
      if (!audioPath) {
        console.log("Error: Failed to extract audio from video");
        fs.existsSync(videoPath) && fs.unlinkSync(videoPath); // Clean up video file if extraction fails
        return res.status(500).json({ error: "Failed to extract audio from video" });
      }
      console.log("Audio extracted successfully to:", audioPath);

      // Transcribe audio using AssemblyAI
      console.log("Transcribing audio with AssemblyAI");
      const transcriptionText = await transcribeAudio(audioPath, assemblyApiKey);
      console.log("Transcription completed successfully");
      
      // Clean up temporary files
      try {
        fs.existsSync(videoPath) && fs.unlinkSync(videoPath);
        fs.existsSync(audioPath) && fs.unlinkSync(audioPath);
        console.log("Temporary files cleaned up");
      } catch (cleanupError) {
        console.error("Error cleaning up temporary files:", cleanupError);
        // Continue despite cleanup errors
      }
      
      // Use the fallback formatter if needed
      
      // Format the transcription with AI
      let formattedText = "";
      let videoType = "";
      let keyTakeaway = "";
      let contentTags: string[] = [];
      let contentTitle = "";
      try {
        // Get the Gemini API key — user's own key takes priority over system key
        const rawGeminiKey = userGeminiKey || process.env.GEMINI_API_KEY || process.env.GOOGLE_GEMINI_API_KEY || '';
        const geminiApiKey = rawGeminiKey.includes('=') ? rawGeminiKey.split('=').pop()?.trim().split(' ')[0] : rawGeminiKey.trim();
        
        if (geminiApiKey) {
          console.log("Formatting transcription with Google Gemini");
          try {
            const formattingResult = await formatTranscription(transcriptionText, geminiApiKey);
            formattedText = formattingResult.formatted_text;
            videoType = formattingResult.video_type;
            keyTakeaway = formattingResult.key_takeaway || "";
            contentTags = formattingResult.content_tags || [];
            contentTitle = formattingResult.content_title || "";
            console.log(`Transcription formatted successfully. Detected video type: ${videoType}`);
            
            // Validate the returned formatting
            if (!formattedText || formattedText.trim() === '') {
              console.log("Gemini returned empty formatting, falling back to local formatter");
              const fallbackResult = fallbackFormatTranscription(transcriptionText);
              formattedText = fallbackResult.formatted_text;
              videoType = fallbackResult.video_type + " (Fallback)";
              keyTakeaway = fallbackResult.key_takeaway || "";
              contentTags = fallbackResult.content_tags || [];
              contentTitle = fallbackResult.content_title || "";
            }
          } catch (aiError) {
            console.error("AI formatting error:", aiError);
            console.log("Falling back to local formatter");
            const fallbackResult = fallbackFormatTranscription(transcriptionText);
            formattedText = fallbackResult.formatted_text;
            videoType = fallbackResult.video_type + " (Fallback)";
            keyTakeaway = fallbackResult.key_takeaway || "";
            contentTags = fallbackResult.content_tags || [];
            contentTitle = fallbackResult.content_title || "";
          }
        } else {
          console.log("Gemini API key not found, using local formatter");
          const fallbackResult = fallbackFormatTranscription(transcriptionText);
          formattedText = fallbackResult.formatted_text;
          videoType = fallbackResult.video_type + " (Local)";
          keyTakeaway = fallbackResult.key_takeaway || "";
          contentTags = fallbackResult.content_tags || [];
          contentTitle = fallbackResult.content_title || "";
        }
      } catch (formattingError) {
        console.error("Error in transcription formatting process:", formattingError);
        // Use original text if all formatting fails
        formattedText = transcriptionText;
        videoType = "Formatting Error";
        keyTakeaway = "Unable to format transcript";
        contentTags = ["Error"];
        contentTitle = "Formatting Error";
      }

      // Store transcription in database
      try {
        const savedTranscription = await storage.createTranscription({
          tiktok_url: cleanedUrl,
          transcription_text: transcriptionText,
          formatted_text: formattedText || null,
          video_type: videoType || null,
          key_takeaway: keyTakeaway || null,
          content_tags: contentTags || [],
          content_title: contentTitle || null
        });
        console.log("Transcription saved to database with ID:", savedTranscription.id);
      } catch (storageError) {
        console.error("Failed to store transcription:", storageError);
        // Continue with the response even if storage fails
      }

      console.log("Sending successful transcription response");
      return res.status(200).json({ 
        text: transcriptionText, 
        url: cleanedUrl,
        formatted_text: formattedText || null,
        video_type: videoType || null,
        key_takeaway: keyTakeaway || null,
        content_tags: contentTags || [],
        content_title: contentTitle || null
      });
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : "Failed to transcribe video";
      console.error("Transcription error:", error);
      return res.status(500).json({ error: errorMessage });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}

async function downloadTikTokVideo(tiktokUrl: string): Promise<string> {
  try {
    // Clean and validate the URL before proceeding
    // Remove any query parameters and fragments that might cause issues
    const cleanUrl = tiktokUrl.split('?')[0].split('#')[0];
    
    // Make sure URL is properly encoded
    const encodedUrl = encodeURI(cleanUrl);
    
    console.log(`Original URL: ${tiktokUrl}`);
    console.log(`Cleaned URL: ${cleanUrl}`);
    console.log(`Encoded URL: ${encodedUrl}`);
    
    // Create unique file for this download
    const timestamp = Date.now();
    const tempDir = os.tmpdir();
    const outputPath = path.join(tempDir, `tiktok_${timestamp}.mp4`);
    
    console.log(`Attempting to download video from: ${encodedUrl}`);
    console.log(`Download destination: ${outputPath}`);
    
    // Using yt-dlp to download TikTok videos with more options for reliability
    // --no-check-certificate: Skip HTTPS certificate validation
    // --no-warnings: Don't show warnings
    // -q: Quiet mode (less output)
    // --force-ipv4: Force IPv4 connection to avoid IPv6 issues
    // --no-playlist: Download only the video, even if URL points to a playlist
    try {
      const downloadCommand = `yt-dlp --no-check-certificate --no-warnings -q --force-ipv4 --no-playlist -o "${outputPath}" "${encodedUrl}"`;
      console.log(`Running download command: ${downloadCommand}`);
      await execAsync(downloadCommand);
    } catch (downloadError) {
      console.error("Initial download attempt failed:", downloadError);
      
      // Try an alternative approach if the first one fails
      console.log("Trying alternative download approach...");
      const altCommand = `yt-dlp --format "best[ext=mp4]" --force-ipv4 -o "${outputPath}" "${encodedUrl}"`;
      console.log(`Running alternative command: ${altCommand}`);
      await execAsync(altCommand);
    }
    
    // Verify the file exists and has a non-zero size
    if (fs.existsSync(outputPath)) {
      const stats = fs.statSync(outputPath);
      if (stats.size > 0) {
        console.log(`Download successful. File size: ${stats.size} bytes`);
        return outputPath;
      } else {
        console.error("Downloaded file exists but is empty");
        fs.unlinkSync(outputPath); // Remove empty file
      }
    }
    
    throw new Error("Failed to download video or video file is empty");
  } catch (error) {
    console.error("Error downloading TikTok video:", error);
    throw new Error(`Failed to download TikTok video: ${error instanceof Error ? error.message : 'Unknown error'}`);
  }
}

async function extractAudioFromVideo(videoPath: string): Promise<string> {
  try {
    const tempDir = os.tmpdir();
    const timestamp = Date.now();
    const outputPath = path.join(tempDir, `audio_${timestamp}.mp3`);
    
    console.log(`Extracting audio from video: ${videoPath}`);
    console.log(`Audio output path: ${outputPath}`);
    
    // Using ffmpeg to extract audio with better error handling
    try {
      // First attempt with standard options
      const ffmpegCommand = `ffmpeg -i "${videoPath}" -q:a 0 -map a "${outputPath}" -y`;
      console.log(`Running ffmpeg command: ${ffmpegCommand}`);
      await execAsync(ffmpegCommand);
    } catch (extractError) {
      console.error("Initial audio extraction failed:", extractError);
      
      // Second attempt with different options
      console.log("Trying alternative audio extraction approach...");
      const altFfmpegCommand = `ffmpeg -i "${videoPath}" -vn -acodec libmp3lame -q:a 2 "${outputPath}" -y`;
      console.log(`Running alternative ffmpeg command: ${altFfmpegCommand}`);
      await execAsync(altFfmpegCommand);
    }
    
    // Verify the audio file exists and has a non-zero size
    if (fs.existsSync(outputPath)) {
      const stats = fs.statSync(outputPath);
      if (stats.size > 0) {
        console.log(`Audio extraction successful. File size: ${stats.size} bytes`);
        return outputPath;
      } else {
        console.error("Extracted audio file exists but is empty");
        fs.unlinkSync(outputPath); // Remove empty file
      }
    }
    
    throw new Error("Failed to extract audio or audio file is empty");
  } catch (error) {
    console.error("Error extracting audio:", error);
    throw new Error(`Failed to extract audio from video: ${error instanceof Error ? error.message : 'Unknown error'}`);
  }
}

async function transcribeAudio(audioPath: string, apiKey: string): Promise<string> {
  try {
    console.log("Creating AssemblyAI client with API key");
    // Create AssemblyAI client with the provided API key
    const client = new AssemblyAI({ apiKey });
    
    // Check audio file details
    const fileStats = fs.statSync(audioPath);
    console.log(`Audio file size: ${fileStats.size} bytes`);
    
    console.log("Starting transcription process");
    
    // Based on the AssemblyAI v4.9.0 documentation, we can pass the file path directly
    // This simplifies the process as the SDK handles file reading and uploading
    try {
      console.log(`Transcribing audio file from path: ${audioPath}`);
      const transcript = await client.transcripts.transcribe({
        audio: audioPath,  // Pass the file path directly
        language_code: "en_us"
      });
      
      console.log(`Transcription completed with status: ${transcript.status}`);
      
      if (transcript.status === "completed" && transcript.text) {
        console.log(`Transcription successful, length: ${transcript.text.length} characters`);
        return transcript.text;
      } else if (transcript.status === "error") {
        console.error("Transcription error:", transcript.error);
        throw new Error(`AssemblyAI transcription error: ${transcript.error || 'Unknown error'}`);
      } else {
        console.error("Transcription failed or returned empty text", transcript);
        throw new Error("Transcription failed or returned empty text");
      }
    } catch (pathError) {
      // If path-based transcription fails, try with buffer
      console.error("Path-based transcription failed, trying with buffer:", pathError);
      
      // Read the file into a buffer
      console.log("Reading audio file into buffer");
      const audioBuffer = fs.readFileSync(audioPath);
      
      // Transcribe using the buffer directly
      console.log("Transcribing with audio buffer");
      const transcript = await client.transcripts.transcribe({
        audio: audioBuffer,
        language_code: "en_us"
      });
      
      console.log(`Buffer transcription completed with status: ${transcript.status}`);
      
      if (transcript.status === "completed" && transcript.text) {
        console.log(`Transcription successful, length: ${transcript.text.length} characters`);
        return transcript.text;
      } else {
        console.error("Buffer transcription failed or returned empty text", transcript);
        throw new Error("Transcription failed or returned empty text");
      }
    }
  } catch (error) {
    console.error("Error transcribing audio with AssemblyAI:", error);
    throw new Error(`Failed to transcribe audio: ${error instanceof Error ? error.message : 'Unknown error'}`);
  }
}
