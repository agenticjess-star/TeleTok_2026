import { supabase } from './supabase';

/**
 * SQL Query for creating the Supabase tables
 */
const createTablesSQL = `
-- Migration SQL for Supabase
-- Run this in the Supabase SQL Editor if the automated setup fails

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

-- Grant necessary permissions
GRANT SELECT, INSERT, UPDATE ON public.users TO anon;
GRANT SELECT, INSERT, UPDATE ON public.transcriptions TO anon;
GRANT USAGE, SELECT ON SEQUENCE transcriptions_id_seq TO anon;`;

/**
 * Initialize Supabase database tables
 * Run this once to set up the database schema
 */
export async function setupSupabaseTables() {
  try {
    console.log('Setting up Supabase tables...');
    
    // Check if both tables exist
    let needToCreateTables = false;
    
    // First check if the users table exists
    try {
      const { data: userData, error: userError } = await supabase
        .from('users')
        .select('id')
        .limit(1);
      
      if (userError) {
        if (userError.code === '42P01') {
          console.log('Users table doesn\'t exist, will need to create it');
          needToCreateTables = true;
        } else {
          console.error('Error checking if users table exists:', userError);
        }
      } else {
        console.log('Users table already exists');
        
        // Also check transcriptions table
        const { data: transcriptionsData, error: transcriptionsError } = await supabase
          .from('transcriptions')
          .select('id')
          .limit(1);
          
        if (transcriptionsError) {
          if (transcriptionsError.code === '42P01') {
            console.log('Transcriptions table doesn\'t exist, will need to create it');
            needToCreateTables = true;
          } else {
            console.error('Error checking if transcriptions table exists:', transcriptionsError);
          }
        } else {
          console.log('Transcriptions table already exists');
        }
      }
    } catch (checkError) {
      console.error('Error checking tables:', checkError);
      needToCreateTables = true;
    }
    
    // If either table doesn't exist, create both
    if (needToCreateTables) {
      console.log('Creating tables...');
      
      try {
        const { error: sqlError } = await supabase.rpc('exec', { 
          sql: createTablesSQL 
        });
        
        if (sqlError) {
          console.error('Error creating tables with SQL RPC:', sqlError);
          console.error('Tables don\'t exist or have wrong schema. Please run the SQL setup script in the Supabase dashboard:');
          console.log(createTablesSQL);
        } else {
          console.log('Successfully created tables');
        }
      } catch (sqlRpcError) {
        console.error('Error running SQL via RPC:', sqlRpcError);
        console.error('Tables don\'t exist or have wrong schema. Please run the SQL setup script in the Supabase dashboard:');
        console.log(createTablesSQL);
      }
    }
    
    console.log('Supabase tables setup attempt complete.');
  } catch (error) {
    console.error('Error setting up Supabase tables:', error);
    console.log('SQL to create tables: ');
    console.log(createTablesSQL);
  }
}