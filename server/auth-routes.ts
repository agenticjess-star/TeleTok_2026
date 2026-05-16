import { Router, Request, Response } from "express";
import { SignInFormValues, SignUpFormValues, insertUserSchema } from "@shared/schema";
import { supabase } from "./supabase";
import { storage } from "./storage";

const router = Router();

// User registration endpoint
router.post("/signup", async (req: Request, res: Response) => {
  try {
    const { email, password } = req.body as SignUpFormValues;
    
    // Create user with Supabase Auth
    const { data: authData, error: authError } = await supabase.auth.signUp({
      email,
      password,
    });
    
    if (authError) {
      console.error("Supabase Auth sign up error:", authError);
      return res.status(400).json({ error: authError.message });
    }
    
    // If successful, create user in our database
    if (authData.user) {
      try {
        // Create user profile in our database
        await storage.createUser({
          id: authData.user.id,
          email: authData.user.email || email,
          is_onboarded: false,
          is_premium: false,
          first_transcription_completed: false,
        });
        
        return res.status(200).json({ 
          message: "Account created successfully. Please check your email for verification." 
        });
      } catch (profileError) {
        console.error("Error creating user profile:", profileError);
        // We still return success since the auth account was created
        return res.status(200).json({ 
          message: "Account created but profile setup incomplete. Please sign in to complete setup.", 
          profileError: true 
        });
      }
    }
    
    return res.status(200).json({ message: "Account created" });
  } catch (error) {
    console.error("Error in sign up:", error);
    return res.status(500).json({ error: "Failed to create account" });
  }
});

// User sign in endpoint
router.post("/signin", async (req: Request, res: Response) => {
  try {
    const { email, password } = req.body as SignInFormValues;
    
    // Sign in with Supabase Auth
    const { data, error } = await supabase.auth.signInWithPassword({
      email,
      password
    });
    
    if (error) {
      console.error("Supabase Auth sign in error:", error);
      return res.status(400).json({ error: error.message });
    }
    
    // Check if user profile exists, if not create it
    const userProfile = await storage.getUserById(data.user.id);
    
    if (!userProfile) {
      // Create profile if it doesn't exist
      try {
        await storage.createUser({
          id: data.user.id,
          email: data.user.email || email,
          is_onboarded: false,
          is_premium: false,
          first_transcription_completed: false
        });
      } catch (profileError) {
        console.error("Error creating missing user profile:", profileError);
        // Continue since auth is successful
      }
    }
    
    // Set session cookie
    // You would typically use a session middleware here
    
    return res.status(200).json({ session: data.session });
  } catch (error) {
    console.error("Error in sign in:", error);
    return res.status(500).json({ error: "Failed to sign in" });
  }
});

// User sign out endpoint
router.post("/signout", async (req: Request, res: Response) => {
  try {
    // Sign out from Supabase Auth
    const { error } = await supabase.auth.signOut();
    
    if (error) {
      console.error("Supabase Auth sign out error:", error);
      return res.status(400).json({ error: error.message });
    }
    
    return res.status(200).json({ message: "Signed out successfully" });
  } catch (error) {
    console.error("Error in sign out:", error);
    return res.status(500).json({ error: "Failed to sign out" });
  }
});

// Get current session
router.get("/session", async (req: Request, res: Response) => {
  try {
    // Get session from Supabase Auth
    const { data, error } = await supabase.auth.getSession();
    
    if (error) {
      console.error("Supabase Auth get session error:", error);
      return res.status(400).json({ error: error.message });
    }
    
    return res.status(200).json({ session: data.session });
  } catch (error) {
    console.error("Error getting session:", error);
    return res.status(500).json({ error: "Failed to get session" });
  }
});

// Get user profile
router.get("/profile", async (req: Request, res: Response) => {
  try {
    // Get session from Supabase Auth
    const { data: sessionData, error: sessionError } = await supabase.auth.getSession();
    
    if (sessionError || !sessionData.session) {
      console.error("Supabase Auth get session error:", sessionError);
      return res.status(401).json({ error: "Not authenticated" });
    }
    
    // Get user profile from our database
    const userProfile = await storage.getUserById(sessionData.session.user.id);
    
    if (!userProfile) {
      return res.status(404).json({ error: "User profile not found" });
    }
    
    return res.status(200).json({ profile: userProfile });
  } catch (error) {
    console.error("Error getting user profile:", error);
    return res.status(500).json({ error: "Failed to get user profile" });
  }
});

// Complete onboarding
router.post("/complete-onboarding", async (req: Request, res: Response) => {
  try {
    // Get session from Supabase Auth
    const { data: sessionData, error: sessionError } = await supabase.auth.getSession();
    
    if (sessionError || !sessionData.session) {
      console.error("Supabase Auth get session error:", sessionError);
      return res.status(401).json({ error: "Not authenticated" });
    }
    
    // Update user profile
    await storage.updateUser(sessionData.session.user.id, { is_onboarded: true });
    
    return res.status(200).json({ message: "Onboarding completed" });
  } catch (error) {
    console.error("Error completing onboarding:", error);
    return res.status(500).json({ error: "Failed to complete onboarding" });
  }
});

// Get user settings
router.get("/settings", async (req: Request, res: Response) => {
  try {
    const { data: sessionData, error: sessionError } = await supabase.auth.getSession();
    if (sessionError || !sessionData.session) {
      return res.status(401).json({ error: "Not authenticated" });
    }
    const userProfile = await storage.getUserById(sessionData.session.user.id);
    if (!userProfile) return res.status(404).json({ error: "User profile not found" });

    return res.status(200).json({
      settings: {
        telegram_bot_token: userProfile.telegram_bot_token ? "••••" + userProfile.telegram_bot_token.slice(-6) : null,
        telegram_bot_configured: !!userProfile.telegram_bot_token,
        assemblyai_api_key: userProfile.assemblyai_api_key ? "••••" + userProfile.assemblyai_api_key.slice(-4) : null,
        assemblyai_configured: !!userProfile.assemblyai_api_key,
        google_ai_api_key: userProfile.google_ai_api_key ? "••••" + userProfile.google_ai_api_key.slice(-4) : null,
        google_ai_configured: !!userProfile.google_ai_api_key,
      }
    });
  } catch (error) {
    console.error("Error fetching settings:", error);
    return res.status(500).json({ error: "Failed to fetch settings" });
  }
});

// Update user settings
router.put("/settings", async (req: Request, res: Response) => {
  try {
    const { data: sessionData, error: sessionError } = await supabase.auth.getSession();
    if (sessionError || !sessionData.session) {
      return res.status(401).json({ error: "Not authenticated" });
    }

    const { telegram_bot_token, assemblyai_api_key, google_ai_api_key } = req.body;
    const updates: Record<string, any> = {};

    if (telegram_bot_token !== undefined) updates.telegram_bot_token = telegram_bot_token || null;
    if (assemblyai_api_key !== undefined) updates.assemblyai_api_key = assemblyai_api_key || null;
    if (google_ai_api_key !== undefined) updates.google_ai_api_key = google_ai_api_key || null;

    await storage.updateUser(sessionData.session.user.id, updates);
    return res.status(200).json({ message: "Settings updated" });
  } catch (error) {
    console.error("Error updating settings:", error);
    return res.status(500).json({ error: "Failed to update settings" });
  }
});

// Update first transcription status
router.post("/first-transcription", async (req: Request, res: Response) => {
  try {
    const { completed } = req.body;
    
    if (typeof completed !== 'boolean') {
      return res.status(400).json({ error: "Invalid request body" });
    }
    
    // Get session from Supabase Auth
    const { data: sessionData, error: sessionError } = await supabase.auth.getSession();
    
    if (sessionError || !sessionData.session) {
      console.error("Supabase Auth get session error:", sessionError);
      return res.status(401).json({ error: "Not authenticated" });
    }
    
    // Update user profile
    await storage.updateUser(sessionData.session.user.id, { first_transcription_completed: completed });
    
    return res.status(200).json({ message: "First transcription status updated" });
  } catch (error) {
    console.error("Error updating first transcription status:", error);
    return res.status(500).json({ error: "Failed to update first transcription status" });
  }
});

export default router;