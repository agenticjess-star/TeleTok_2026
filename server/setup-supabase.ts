import { supabase } from './supabase';

/**
 * SQL Query for creating the Supabase tables
 */
const createTablesSQL = `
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
GRANT SELECT, INSERT ON public.transcriptions TO anon;
GRANT USAGE, SELECT ON SEQUENCE transcriptions_id_seq TO anon;
`;

/**
 * Initialize Supabase database tables
 * Run this once to set up the database schema
 */
export async function setupSupabaseTables() {
  try {
    console.log('Setting up Supabase tables...');
    
    // First check if the table exists by trying to select from it
    try {
      const { data, error } = await supabase
        .from('transcriptions')
        .select('id')
        .limit(1);
      
      if (error) {
        if (error.code === '42P01') {
          console.log('Transcriptions table doesn\'t exist, attempting to create it');
          throw new Error('Table does not exist');
        } else {
          console.error('Error checking if table exists:', error);
          console.log('Please run the SQL setup script in the Supabase dashboard:');
          console.log(createTablesSQL);
        }
      } else {
        console.log('Transcriptions table already exists');
        return; // Table exists, exit early
      }
    } catch (checkError) {
      console.log('Error checking table, will attempt to create it');
      
      // The table doesn't exist, try to create it with raw SQL
      try {
        const { error: sqlError } = await supabase.rpc('exec', { 
          sql: createTablesSQL 
        });
        
        if (sqlError) {
          console.error('Error creating table with SQL RPC:', sqlError);
          console.error('The transcriptions table doesn\'t exist yet. Please run the SQL setup script in the Supabase dashboard.');
          console.log('SQL to create table: ');
          console.log(createTablesSQL);
        } else {
          console.log('Successfully created transcriptions table');
        }
      } catch (sqlRpcError) {
        console.error('Error running SQL via RPC:', sqlRpcError);
        console.error('The transcriptions table doesn\'t exist yet. Please run the SQL setup script in the Supabase dashboard.');
        console.log('SQL to create table: ');
        console.log(createTablesSQL);
      }
    }
    
    console.log('Supabase tables setup attempt complete.');
  } catch (error) {
    console.error('Error setting up Supabase tables:', error);
    console.log('SQL to create table: ');
    console.log(createTablesSQL);
  }
}