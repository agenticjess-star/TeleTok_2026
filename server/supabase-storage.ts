import { 
  users, 
  type User, 
  type InsertUser, 
  transcriptions, 
  type Transcription, 
  type InsertTranscription 
} from "@shared/schema";
import { IStorage } from "./storage";
import { supabase } from "./supabase";

/**
 * Supabase storage implementation that maintains the same interface as MemStorage
 * This ensures we can swap storage implementations without changing any business logic
 */
export class SupabaseStorage implements IStorage {
  
  // Legacy method - will be deprecated
  async getUser(id: number): Promise<User | undefined> {
    console.warn("getUser(number) is deprecated, use getUserById(string) instead");
    return undefined;
  }

  async getUserById(id: string): Promise<User | undefined> {
    try {
      const { data, error } = await supabase
        .from('users')
        .select('*')
        .eq('id', id)
        .single();
      
      if (error) {
        // If the error is just that no rows were returned, don't log it as an error
        if (error.code !== 'PGRST116') {
          console.error("Error fetching user by ID:", error);
        }
        return undefined;
      }
      
      return {
        ...data,
        created_at: new Date(data.created_at)
      } as User;
    } catch (error) {
      console.error("Error in getUserById:", error);
      return undefined;
    }
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    try {
      const { data, error } = await supabase
        .from('users')
        .select('*')
        .eq('username', username)
        .single();
      
      if (error) {
        // If the error is just that no rows were returned, don't log it as an error
        if (error.code !== 'PGRST116') {
          console.error("Error fetching user by username:", error);
        }
        return undefined;
      }
      
      return {
        ...data,
        created_at: new Date(data.created_at)
      } as User;
    } catch (error) {
      console.error("Error in getUserByUsername:", error);
      return undefined;
    }
  }
  
  async getUserByEmail(email: string): Promise<User | undefined> {
    try {
      const { data, error } = await supabase
        .from('users')
        .select('*')
        .eq('email', email)
        .single();
      
      if (error) {
        // If the error is just that no rows were returned, don't log it as an error
        if (error.code !== 'PGRST116') {
          console.error("Error fetching user by email:", error);
        }
        return undefined;
      }
      
      return {
        ...data,
        created_at: new Date(data.created_at)
      } as User;
    } catch (error) {
      console.error("Error in getUserByEmail:", error);
      return undefined;
    }
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    try {
      const { data, error } = await supabase
        .from('users')
        .insert(insertUser)
        .select()
        .single();
      
      if (error) {
        console.error("Error creating user:", error);
        throw new Error(`Failed to create user: ${error.message}`);
      }
      
      return {
        ...data,
        created_at: new Date(data.created_at)
      } as User;
    } catch (error) {
      console.error("Error in createUser:", error);
      throw error;
    }
  }
  
  async updateUser(id: string, updates: Partial<InsertUser>): Promise<User | undefined> {
    try {
      const { data, error } = await supabase
        .from('users')
        .update(updates)
        .eq('id', id)
        .select()
        .single();
        
      if (error) {
        console.error("Error updating user:", error);
        return undefined;
      }
      
      return {
        ...data,
        created_at: new Date(data.created_at)
      } as User;
    } catch (error) {
      console.error("Error in updateUser:", error);
      return undefined;
    }
  }
  
  async getTranscription(id: number): Promise<Transcription | undefined> {
    try {
      const { data, error } = await supabase
        .from('transcriptions')
        .select('*')
        .eq('id', id)
        .single();
      
      if (error) {
        console.error("Error fetching transcription:", error);
        return undefined;
      }
      
      // Convert created_at string to Date object to match schema type
      if (data) {
        return {
          ...data,
          created_at: new Date(data.created_at),
          // Ensure content_tags is an array or null
          content_tags: data.content_tags || null
        } as Transcription;
      }
      
      return undefined;
    } catch (error) {
      console.error("Error in getTranscription:", error);
      return undefined;
    }
  }
  
  async getTranscriptionsByUrl(url: string): Promise<Transcription[]> {
    try {
      const { data, error } = await supabase
        .from('transcriptions')
        .select('*')
        .eq('tiktok_url', url);
      
      if (error) {
        console.error("Error fetching transcriptions by URL:", error);
        return [];
      }
      
      // Convert created_at strings to Date objects to match schema type
      return (data || []).map(item => ({
        ...item,
        created_at: new Date(item.created_at),
        // Ensure content_tags is an array or null
        content_tags: item.content_tags || null
      })) as Transcription[];
    } catch (error) {
      console.error("Error in getTranscriptionsByUrl:", error);
      return [];
    }
  }
  
  async getTranscriptionsByUserId(userId: string, limit: number = 10): Promise<Transcription[]> {
    try {
      const { data, error } = await supabase
        .from('transcriptions')
        .select('*')
        .eq('user_id', userId)
        .order('created_at', { ascending: false })
        .limit(limit);
      
      if (error) {
        console.error("Error fetching transcriptions by user ID:", error);
        return [];
      }
      
      // Convert created_at strings to Date objects to match schema type
      return (data || []).map(item => ({
        ...item,
        created_at: new Date(item.created_at),
        // Ensure content_tags is an array or null
        content_tags: item.content_tags || null
      })) as Transcription[];
    } catch (error) {
      console.error("Error in getTranscriptionsByUserId:", error);
      return [];
    }
  }
  
  async createTranscription(insertTranscription: InsertTranscription): Promise<Transcription> {
    try {
      // Ensure content_tags is not undefined
      const transcriptionToInsert = {
        ...insertTranscription,
        content_tags: insertTranscription.content_tags || null,
        created_at: new Date().toISOString()
      };
      
      const { data, error } = await supabase
        .from('transcriptions')
        .insert(transcriptionToInsert)
        .select()
        .single();
      
      if (error) {
        console.error("Error creating transcription:", error);
        throw new Error(`Failed to create transcription: ${error.message}`);
      }
      
      // Convert created_at string to Date object to match schema type
      return {
        ...data,
        created_at: new Date(data.created_at),
        // Ensure content_tags is an array or null
        content_tags: data.content_tags || null
      } as Transcription;
    } catch (error) {
      console.error("Error in createTranscription:", error);
      throw error;
    }
  }
  
  async getRecentTranscriptions(limit: number): Promise<Transcription[]> {
    try {
      const { data, error } = await supabase
        .from('transcriptions')
        .select('*')
        .order('created_at', { ascending: false })
        .limit(limit);
      
      if (error) {
        // If table doesn't exist, log a more helpful message
        if (error.code === '42P01') {
          console.error("Error fetching recent transcriptions: The transcriptions table doesn't exist yet. Please run the SQL setup script in the Supabase dashboard.");
          console.error("SQL to create table:", `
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
GRANT SELECT, INSERT ON public.transcriptions TO anon;
GRANT USAGE, SELECT ON SEQUENCE transcriptions_id_seq TO anon;
          `);
        } else {
          console.error("Error fetching recent transcriptions:", error);
        }
        return [];
      }
      
      // Convert created_at strings to Date objects to match schema type
      return (data || []).map(item => ({
        ...item,
        created_at: new Date(item.created_at),
        // Ensure content_tags is an array or null
        content_tags: item.content_tags || null
      })) as Transcription[];
    } catch (error) {
      console.error("Error in getRecentTranscriptions:", error);
      return [];
    }
  }
}

// Create an instance of the storage
export const supabaseStorage = new SupabaseStorage();