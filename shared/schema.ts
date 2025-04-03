import { pgTable, text, serial, integer, timestamp } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export const users = pgTable("users", {
  id: serial("id").primaryKey(),
  username: text("username").notNull().unique(),
  password: text("password").notNull(),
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
});

export const insertUserSchema = createInsertSchema(users).pick({
  username: true,
  password: true,
});

export const insertTranscriptionSchema = createInsertSchema(transcriptions).pick({
  tiktok_url: true,
  transcription_text: true,
  formatted_text: true,
  video_type: true,
  key_takeaway: true,
  content_tags: true,
  content_title: true,
});

export type InsertUser = z.infer<typeof insertUserSchema>;
export type User = typeof users.$inferSelect;

export type InsertTranscription = z.infer<typeof insertTranscriptionSchema>;
export type Transcription = typeof transcriptions.$inferSelect;
