import { users, type User, type InsertUser, transcriptions, type Transcription, type InsertTranscription } from "@shared/schema";
import { supabaseStorage } from "./supabase-storage";

// Extend the storage interface with transcription methods
export interface IStorage {
  getUser(id: number): Promise<User | undefined>;
  getUserByUsername(username: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;
  
  getTranscription(id: number): Promise<Transcription | undefined>;
  getTranscriptionsByUrl(url: string): Promise<Transcription[]>;
  createTranscription(transcription: InsertTranscription): Promise<Transcription>;
  getRecentTranscriptions(limit: number): Promise<Transcription[]>;
}

export class MemStorage implements IStorage {
  private users: Map<number, User>;
  private transcriptionsMap: Map<number, Transcription>;
  private userCurrentId: number;
  private transcriptionCurrentId: number;

  constructor() {
    this.users = new Map();
    this.transcriptionsMap = new Map();
    this.userCurrentId = 1;
    this.transcriptionCurrentId = 1;
  }

  async getUser(id: number): Promise<User | undefined> {
    return this.users.get(id);
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    return Array.from(this.users.values()).find(
      (user) => user.username === username,
    );
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const id = this.userCurrentId++;
    const user: User = { ...insertUser, id };
    this.users.set(id, user);
    return user;
  }
  
  async getTranscription(id: number): Promise<Transcription | undefined> {
    return this.transcriptionsMap.get(id);
  }
  
  async getTranscriptionsByUrl(url: string): Promise<Transcription[]> {
    return Array.from(this.transcriptionsMap.values()).filter(
      (transcription) => transcription.tiktok_url === url
    );
  }
  
  async createTranscription(insertTranscription: InsertTranscription): Promise<Transcription> {
    const id = this.transcriptionCurrentId++;
    const now = new Date();
    
    const transcription: Transcription = {
      ...insertTranscription,
      id,
      created_at: now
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

// Use Supabase storage instead of in-memory storage
export const storage = supabaseStorage;
