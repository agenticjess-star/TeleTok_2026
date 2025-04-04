-- Migration SQL for Supabase
-- Run this in the Supabase SQL Editor if the automated setup fails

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
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW() NOT NULL
);

-- Grant necessary permissions for the anon role
-- (You may need to adjust these permissions based on your security needs)
GRANT SELECT, INSERT ON public.transcriptions TO anon;
GRANT USAGE, SELECT ON SEQUENCE transcriptions_id_seq TO anon;