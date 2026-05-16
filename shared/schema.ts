import { pgTable, text, serial, integer, timestamp, uuid, boolean } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export const users = pgTable("users", {
  id: text("id").primaryKey(), // UUID from Supabase Auth
  email: text("email").notNull().unique(),
  created_at: timestamp("created_at").notNull().defaultNow(),
  is_onboarded: boolean("is_onboarded").notNull().default(false),
  is_premium: boolean("is_premium").notNull().default(false),
  first_transcription_completed: boolean("first_transcription_completed").notNull().default(false),
  telegram_bot_token: text("telegram_bot_token"),
  assemblyai_api_key: text("assemblyai_api_key"),
  google_ai_api_key: text("google_ai_api_key"),
});

export const transcriptions = pgTable("transcriptions", {
  id: serial("id").primaryKey(),
  tiktok_url: text("tiktok_url").notNull(),
  transcription_text: text("transcription_text").notNull(),
  formatted_text: text("formatted_text"),
  video_type: text("video_type"),
  key_takeaway: text("key_takeaway"),
  content_tags: text("content_tags").array(),
  content_title: text("content_title"),
  created_at: timestamp("created_at").notNull().defaultNow(),
  user_id: text("user_id").references(() => users.id, { onDelete: "cascade" }),
  source: text("source").default("web"), // 'web' | 'telegram'
});

export const insertUserSchema = createInsertSchema(users).pick({
  id: true,
  email: true,
  is_onboarded: true,
  is_premium: true,
  first_transcription_completed: true,
  telegram_bot_token: true,
  assemblyai_api_key: true,
  google_ai_api_key: true,
});

export const insertTranscriptionSchema = createInsertSchema(transcriptions).pick({
  tiktok_url: true,
  transcription_text: true,
  formatted_text: true,
  video_type: true,
  key_takeaway: true,
  content_tags: true,
  content_title: true,
  user_id: true,
  source: true,
});

// Auth schemas
export const signUpSchema = z.object({
  email: z.string().email("Please enter a valid email address"),
  password: z.string().min(6, "Password must be at least 6 characters"),
});

export const signInSchema = z.object({
  email: z.string().email("Please enter a valid email address"),
  password: z.string().min(1, "Password is required"),
});

export const userSettingsSchema = z.object({
  telegram_bot_token: z.string().optional().nullable(),
  assemblyai_api_key: z.string().optional().nullable(),
  google_ai_api_key: z.string().optional().nullable(),
});

export type InsertUser = z.infer<typeof insertUserSchema>;
export type User = typeof users.$inferSelect;

export type InsertTranscription = z.infer<typeof insertTranscriptionSchema>;
export type Transcription = typeof transcriptions.$inferSelect;

export type SignUpFormValues = z.infer<typeof signUpSchema>;
export type SignInFormValues = z.infer<typeof signInSchema>;
export type UserSettings = z.infer<typeof userSettingsSchema>;
