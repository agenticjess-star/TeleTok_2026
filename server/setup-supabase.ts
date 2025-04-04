import { supabase } from './supabase';
import { transcriptions } from '@shared/schema';

/**
 * Initialize Supabase database tables
 * Run this once to set up the database schema
 */
export async function setupSupabaseTables() {
  try {
    console.log('Setting up Supabase tables...');

    // Instead of using SQL directly, we'll check if the table exists by fetching from it
    const { error: checkTableError } = await supabase
      .from('transcriptions')
      .select('id')
      .limit(1);

    if (checkTableError) {
      if (checkTableError.code === '42P01') { // Table doesn't exist error
        console.log('Transcriptions table does not exist, attempting to create using SQL');
        
        // Try to create the table (this might still fail if permissions aren't set up correctly)
        try {
          const createTableRes = await fetch(`${process.env.SUPABASE_URL}/rest/v1/`, {
            method: 'POST',
            headers: {
              'apikey': process.env.SUPABASE_ANON_KEY || '',
              'Authorization': `Bearer ${process.env.SUPABASE_ANON_KEY || ''}`,
              'Content-Type': 'application/json',
              'Prefer': 'return=representation'
            },
            body: JSON.stringify({
              command: `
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
              `
            })
          });
          
          if (!createTableRes.ok) {
            const error = await createTableRes.json();
            console.error('Error creating transcriptions table:', error);
            console.warn('You may need to manually create the transcriptions table in the Supabase dashboard.');
          } else {
            console.log('Transcriptions table created successfully');
          }
        } catch (createError) {
          console.error('Error trying to create table:', createError);
          console.warn('You may need to manually create the transcriptions table in the Supabase dashboard.');
        }
      } else {
        console.error('Unexpected error checking transcriptions table:', checkTableError);
      }
    } else {
      console.log('Transcriptions table already exists');
    }

    console.log('Supabase tables setup complete!');
  } catch (error) {
    console.error('Error setting up Supabase tables:', error);
  }
}