import { users, type User, type InsertUser, transcriptions, type Transcription, type InsertTranscription } from "@shared/schema";
import { supabaseStorage } from "./supabase-storage";
import { supabaseConfigured } from "./supabase";

// Extend the storage interface with transcription methods
export interface IStorage {
  getUser(id: number): Promise<User | undefined>;
  getUserById(id: string): Promise<User | undefined>;
  getUserByUsername(username: string): Promise<User | undefined>;
  getUserByEmail(email: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;
  updateUser(id: string, updates: Partial<InsertUser>): Promise<User | undefined>;
  
  getTranscription(id: number): Promise<Transcription | undefined>;
  getTranscriptionsByUrl(url: string): Promise<Transcription[]>;
  getTranscriptionsByUserId(userId: string, limit?: number): Promise<Transcription[]>;
  createTranscription(transcription: InsertTranscription): Promise<Transcription>;
  getRecentTranscriptions(limit: number): Promise<Transcription[]>;
}

export class MemStorage implements IStorage {
  private users: Map<string, User>;
  private transcriptionsMap: Map<number, Transcription>;
  private transcriptionCurrentId: number;

  constructor() {
    this.users = new Map();
    this.transcriptionsMap = new Map();
    this.transcriptionCurrentId = 1;
  }

  // Legacy method - will be removed in future
  async getUser(id: number): Promise<User | undefined> {
    // Not supported in this version, return undefined
    return undefined;
  }

  async getUserById(id: string): Promise<User | undefined> {
    return this.users.get(id);
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    return Array.from(this.users.values()).find(
      (user) => "username" in user && user.username === username,
    );
  }
  
  async getUserByEmail(email: string): Promise<User | undefined> {
    return Array.from(this.users.values()).find(
      (user) => user.email === email,
    );
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const user: User = { 
      ...insertUser,
      id: insertUser.id,
      email: insertUser.email,
      created_at: new Date(),
      is_onboarded: insertUser.is_onboarded ?? false,
      is_premium: insertUser.is_premium ?? false,
      first_transcription_completed: insertUser.first_transcription_completed ?? false
    };
    this.users.set(insertUser.id, user);
    return user;
  }
  
  async updateUser(id: string, updates: Partial<InsertUser>): Promise<User | undefined> {
    const existingUser = this.users.get(id);
    if (!existingUser) return undefined;

    const updatedUser: User = {
      ...existingUser,
      ...updates,
    };
    
    this.users.set(id, updatedUser);
    return updatedUser;
  }
  
  async getTranscription(id: number): Promise<Transcription | undefined> {
    return this.transcriptionsMap.get(id);
  }
  
  async getTranscriptionsByUrl(url: string): Promise<Transcription[]> {
    return Array.from(this.transcriptionsMap.values()).filter(
      (transcription) => transcription.tiktok_url === url
    );
  }
  
  async getTranscriptionsByUserId(userId: string, limit: number = 10): Promise<Transcription[]> {
    const transcriptions = Array.from(this.transcriptionsMap.values())
      .filter(transcription => transcription.user_id === userId)
      .sort((a, b) => b.created_at.getTime() - a.created_at.getTime())
      .slice(0, limit);
      
    return transcriptions;
  }
  
  async createTranscription(insertTranscription: InsertTranscription): Promise<Transcription> {
    const id = this.transcriptionCurrentId++;
    const now = new Date();
    
    const transcription: Transcription = {
      id,
      tiktok_url: insertTranscription.tiktok_url,
      transcription_text: insertTranscription.transcription_text,
      formatted_text: insertTranscription.formatted_text ?? null,
      video_type: insertTranscription.video_type ?? null,
      key_takeaway: insertTranscription.key_takeaway ?? null,
      content_tags: insertTranscription.content_tags ?? null,
      content_title: insertTranscription.content_title ?? null,
      created_at: now,
      user_id: insertTranscription.user_id ?? null
    };
    
    this.transcriptionsMap.set(id, transcription);
    return transcription;
  }
  
  async getRecentTranscriptions(limit: number): Promise<Transcription[]> {
    const transcriptions = Array.from(this.transcriptionsMap.values());
    
    // Sort by created_at descending
    transcriptions.sort((a, b) => {
      return b.created_at.getTime() - a.created_at.getTime();
    });
    
    // Return limited number of transcriptions
    return transcriptions.slice(0, limit);
  }
}

export const storage: IStorage = supabaseConfigured ? supabaseStorage : new MemStorage();
