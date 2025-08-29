# TikTok Transcription Data Flow Documentation

## Overview
This document outlines the complete data flow for transcribing TikTok videos, from URL input to AI-formatted text output. This process is UI-agnostic and can be implemented in any application.

## Prerequisites
- **AssemblyAI API Key**: For speech-to-text transcription
- **Google Gemini AI API Key**: For content formatting and analysis (optional, has fallback)
- **yt-dlp**: Python tool for downloading TikTok videos
- **FFmpeg**: For audio extraction from video files
- **Temporary file storage**: For processing video/audio files

## Step-by-Step Data Flow

### 1. URL Input & Validation
```
Input: TikTok URL (e.g., https://vm.tiktok.com/ZNd4YnUVn/)
├── Validate URL format using regex pattern
├── Check for supported TikTok URL formats:
│   ├── vm.tiktok.com/*
│   ├── www.tiktok.com/@*/video/*
│   ├── tiktok.com/@*/video/*
│   └── m.tiktok.com/v/*
└── Return validation error if invalid format
```

### 2. Video Download Process
```
Valid TikTok URL
├── Generate unique filename: tiktok_{timestamp}.mp4
├── Use yt-dlp to download video:
│   ├── Command: yt-dlp -o "/tmp/{filename}" "{url}"
│   ├── Download to temporary directory (/tmp/)
│   └── Verify file size > 0 bytes
├── Store temporary file path for cleanup
└── Return download error if failed
```

### 3. Audio Extraction
```
Downloaded Video File
├── Generate unique audio filename: audio_{timestamp}.mp3
├── Use FFmpeg to extract audio:
│   ├── Command: ffmpeg -i "{video_path}" -q:a 0 -map a "{audio_path}" -y
│   ├── Extract to temporary directory (/tmp/)
│   └── Verify audio file size > 0 bytes
├── Clean up video file (delete)
└── Return extraction error if failed
```

### 4. Speech-to-Text Transcription (AssemblyAI)
```
Extracted Audio File
├── Initialize AssemblyAI client with API key
├── Upload audio file:
│   ├── Read audio file as buffer
│   ├── POST to AssemblyAI upload endpoint
│   └── Receive upload URL
├── Start transcription:
│   ├── POST to AssemblyAI transcription endpoint
│   ├── Include upload URL and config options
│   └── Receive transcription ID
├── Poll for completion:
│   ├── GET transcription status every 3-5 seconds
│   ├── Check status: queued → processing → completed
│   └── Retrieve transcription text when completed
├── Clean up audio file (delete)
└── Return transcription error if failed
```

### 5. AI Content Formatting (Google Gemini)
```
Raw Transcription Text
├── Initialize Google Gemini AI client
├── Send formatting prompt with transcription:
│   ├── Analyze content type (tutorial, review, entertainment, etc.)
│   ├── Extract key takeaways
│   ├── Generate content tags
│   ├── Create structured formatting
│   └── Generate content title
├── Parse AI response:
│   ├── Extract formatted_text
│   ├── Extract video_type
│   ├── Extract key_takeaway
│   ├── Extract content_tags (array)
│   └── Extract content_title
├── Fallback formatting if AI fails:
│   ├── Basic paragraph separation
│   ├── Sentence capitalization
│   └── Simple structure cleanup
└── Return both raw and formatted text
```

### 6. Data Storage (Optional)
```
Transcription Results
├── Store in database (if user authenticated):
│   ├── tiktok_url
│   ├── transcription_text (raw)
│   ├── formatted_text (AI processed)
│   ├── video_type
│   ├── key_takeaway
│   ├── content_tags
│   ├── content_title
│   ├── user_id
│   └── created_at
├── Store in session (if user not authenticated):
│   ├── Limited to 2 transcriptions
│   ├── Browser localStorage/sessionStorage
│   └── Temporary until session ends
└── Return storage error if failed (non-blocking)
```

## Response Data Structure

### Successful Response
```json
{
  "text": "Raw transcription text from AssemblyAI",
  "formatted_text": "AI-formatted and structured text",
  "video_type": "Entertainment/Tutorial/Review/etc",
  "key_takeaway": "Main point or summary",
  "content_tags": ["tag1", "tag2", "tag3"],
  "content_title": "Generated title for the content"
}
```

### Error Response
```json
{
  "error": "Detailed error message",
  "step": "download|extraction|transcription|formatting",
  "details": "Additional error context"
}
```

## File Cleanup Process
```
Throughout Process
├── Track all temporary files created
├── Delete video file after audio extraction
├── Delete audio file after transcription
├── Clean up on success completion
├── Clean up on error/failure
└── Ensure no orphaned temporary files
```

## Error Handling Strategy

### 1. URL Validation Errors
- Invalid format: Return user-friendly format guidance
- Network issues: Suggest checking URL and trying again

### 2. Download Errors
- Video not found: URL may be private or deleted
- Network timeout: Suggest trying again later
- File size too large: Implement size limits if needed

### 3. Audio Extraction Errors
- Corrupted video: Download may have failed
- No audio track: Video may be silent or corrupted
- FFmpeg issues: Check system dependencies

### 4. Transcription Errors
- API key invalid: Request user to provide valid key
- Rate limiting: Implement retry with backoff
- No speech detected: Video may be music-only or silent

### 5. AI Formatting Errors
- API unavailable: Fall back to basic formatting
- Invalid response: Use raw transcription
- Rate limiting: Skip formatting, return raw text

## Performance Considerations

### Typical Processing Times
- Download: 5-15 seconds (depends on video size)
- Audio extraction: 2-5 seconds
- Transcription: 10-30 seconds (depends on audio length)
- AI formatting: 3-8 seconds
- **Total: 20-60 seconds average**

### Optimization Strategies
- Parallel processing where possible
- Streaming responses for real-time updates
- Caching for repeated URLs
- Batch processing for multiple videos
- Progressive disclosure of results

## Implementation Requirements

### System Dependencies
```bash
# Python packages
pip install yt-dlp

# System packages
apt-get install ffmpeg

# Node.js packages (for web implementation)
npm install axios form-data
```

### Environment Variables
```bash
ASSEMBLYAI_API_KEY=your_assemblyai_key
GOOGLE_AI_API_KEY=your_gemini_key  # Optional
TEMP_DIR=/tmp/  # Temporary file directory
```

### API Endpoints

#### AssemblyAI
- Upload: `POST https://api.assemblyai.com/v2/upload`
- Transcribe: `POST https://api.assemblyai.com/v2/transcript`
- Status: `GET https://api.assemblyai.com/v2/transcript/{id}`

#### Google Gemini
- Generate: `POST https://generativelanguage.googleapis.com/v1beta/models/gemini-pro:generateContent`

## Security Considerations

### File Handling
- Use temporary directories with proper permissions
- Implement file size limits to prevent abuse
- Clean up files immediately after processing
- Validate file types and content

### API Security
- Store API keys securely (environment variables)
- Implement rate limiting to prevent abuse
- Validate all inputs before processing
- Log errors without exposing sensitive data

### Privacy
- Delete temporary files immediately
- Don't log video content or URLs
- Respect TikTok's terms of service
- Implement user consent for data processing

## Scaling Considerations

### High Volume Processing
- Implement job queues for async processing
- Use cloud storage for temporary files
- Load balance across multiple servers
- Cache frequently requested content

### Resource Management
- Monitor disk space for temporary files
- Implement cleanup jobs for orphaned files
- Set processing timeouts to prevent hanging
- Monitor API usage and costs

---

This data flow can be implemented in any backend technology (Node.js, Python, Go, etc.) and provides a complete, production-ready transcription pipeline for TikTok videos.