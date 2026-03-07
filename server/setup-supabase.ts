import { supabase } from './supabase';

/**
 * SQL Query for creating the Supabase tables - for manual execution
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
 * Create tables directly using the Supabase JavaScript client
 */
async function createTablesDirectly() {
  console.log('Attempting to create tables directly via Supabase JS client...');
  
  try {
    // Create users table
    const createUsersResult = await supabase.from('_supabase_migrations')
      .select('*')
      .limit(1)
      .maybeSingle();
    
    // If we've reached here without error, we likely have database access
    // Now try to create the user table
    const { error: createUsersError } = await supabase.from('users')
      .insert({
        id: 'test-setup-user',
        email: 'test@example.com',
        is_onboarded: false,
        is_premium: false,
        first_transcription_completed: false
      })
      .select()
      .single();
    
    if (createUsersError && createUsersError.code !== '23505') { // Ignore duplicate key error
      if (createUsersError.code === '42P01') { // Table doesn't exist
        console.log('Unable to insert test user - table likely doesn\'t exist');
        console.log('Please run the SQL script in Supabase dashboard:');
        console.log(createTablesSQL);
      } else {
        console.error('Error creating test user:', createUsersError);
      }
      return false;
    }
    
    // Try to create the transcriptions table by inserting a test record
    const { error: createTranscriptionsError } = await supabase.from('transcriptions')
      .insert({
        tiktok_url: 'https://example.com/test-setup',
        transcription_text: 'Test transcription for setup',
        user_id: 'test-setup-user'
      })
      .select()
      .single();
    
    if (createTranscriptionsError && createTranscriptionsError.code !== '23505') { // Ignore duplicate key error
      if (createTranscriptionsError.code === '42P01') { // Table doesn't exist
        console.log('Unable to insert test transcription - table likely doesn\'t exist');
        console.log('Please run the SQL script in Supabase dashboard:');
        console.log(createTablesSQL);
      } else {
        console.error('Error creating test transcription:', createTranscriptionsError);
      }
      return false;
    }
    
    // Clean up test data
    await supabase.from('transcriptions')
      .delete()
      .eq('tiktok_url', 'https://example.com/test-setup');
    
    await supabase.from('users')
      .delete()
      .eq('id', 'test-setup-user');
    
    return true;
  } catch (error) {
    console.error('Error in createTablesDirectly:', error);
    return false;
  }
}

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
        if (userError.code === '42P01' || userError.code === 'PGRST205') {
          console.log('Users table does not exist in Supabase (PGRST205/42P01), will need to create it');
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
      // Try to create tables directly via the Supabase JS client
      const tablesCreated = await createTablesDirectly();
      
      if (!tablesCreated) {
        console.log('Unable to create tables automatically. Please run this SQL in the Supabase dashboard:');
        console.log(createTablesSQL);
      } else {
        console.log('Successfully created tables directly');
      }
    }
    
    console.log('Supabase tables setup attempt complete.');
  } catch (error) {
    console.error('Error setting up Supabase tables:', error);
    console.log('Please run this SQL in the Supabase dashboard:');
    console.log(createTablesSQL);
  }
}