-- Create tables for our schema
CREATE TABLE IF NOT EXISTS public.transcriptions (
    id SERIAL PRIMARY KEY,
    tiktok_url TEXT NOT NULL,
    transcription_text TEXT NOT NULL,
    formatted_text TEXT,
    video_type TEXT,
    key_takeaway TEXT,
    content_tags TEXT[],
    content_title TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW() NOT NULL
);