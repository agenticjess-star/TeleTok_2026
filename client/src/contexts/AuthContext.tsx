import React, { createContext, useState, useEffect, useContext, ReactNode } from "react";
import { Session, User } from "@supabase/supabase-js";
import { SignInFormValues, SignUpFormValues } from "@shared/schema";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";

interface AuthContextProps {
  session: Session | null;
  user: User | null;
  signUp: (data: SignUpFormValues) => Promise<{ error: any }>;
  signIn: (data: SignInFormValues) => Promise<{ error: any }>;
  signOut: () => Promise<void>;
  isLoading: boolean;
  isAuthenticated: boolean;
  userProfile: any | null;
  refreshUserProfile: () => Promise<void>;
  isFirstTimeUser: boolean;
  completeOnboarding: () => Promise<void>;
  firstTranscriptionCompleted: boolean;
  setFirstTranscriptionCompleted: (value: boolean) => Promise<void>;
}

const AuthContext = createContext<AuthContextProps | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<Session | null>(null);
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [userProfile, setUserProfile] = useState<any | null>(null);
  const [isFirstTimeUser, setIsFirstTimeUser] = useState<boolean>(false);
  const [firstTranscriptionCompleted, setFirstTranscriptionDone] = useState<boolean>(false);
  const { toast } = useToast();

  useEffect(() => {
    // Load session on initial render
    const loadSession = async () => {
      try {
        const { data, error } = await apiRequest("/api/auth/session", { method: "GET" });
        
        if (error) {
          console.error("Error fetching session:", error);
          setIsLoading(false);
          return;
        }
        
        if (data && data.session) {
          setSession(data.session);
          setUser(data.session.user || null);
          await refreshUserProfile();
        }
      } catch (error) {
        console.error("Failed to load session:", error);
      } finally {
        setIsLoading(false);
      }
    };

    loadSession();
  }, []);

  const refreshUserProfile = async () => {
    if (!user) return;
    
    try {
      const { data, error } = await apiRequest("/api/auth/profile", { method: "GET" });
      
      if (error) {
        console.error("Error fetching user profile:", error);
        return;
      }
      
      setUserProfile(data.profile);
      setIsFirstTimeUser(!data.profile.is_onboarded);
      setFirstTranscriptionDone(data.profile.first_transcription_completed);
    } catch (error) {
      console.error("Failed to fetch user profile:", error);
    }
  };

  const signUp = async (formData: SignUpFormValues) => {
    try {
      setIsLoading(true);
      const { data, error } = await apiRequest("/api/auth/signup", {
        method: "POST",
        body: formData,
      });
      
      if (error) {
        toast({
          title: "Sign up failed",
          description: error.message || "Something went wrong",
          variant: "destructive",
        });
        return { error };
      }
      
      toast({
        title: "Account created",
        description: "Please check your email to verify your account",
      });
      
      return { error: null };
    } catch (error: any) {
      toast({
        title: "Sign up failed",
        description: error.message || "Something went wrong",
        variant: "destructive",
      });
      return { error };
    } finally {
      setIsLoading(false);
    }
  };

  const signIn = async (formData: SignInFormValues) => {
    try {
      setIsLoading(true);
      const { data, error } = await apiRequest("/api/auth/signin", {
        method: "POST",
        body: formData,
      });
      
      if (error) {
        toast({
          title: "Sign in failed",
          description: error.message || "Invalid email or password",
          variant: "destructive",
        });
        return { error };
      }
      
      setSession(data.session);
      setUser(data.session.user);
      await refreshUserProfile();
      
      toast({
        title: "Welcome back!",
        description: "You've been signed in successfully",
      });
      
      return { error: null };
    } catch (error: any) {
      toast({
        title: "Sign in failed",
        description: error.message || "Something went wrong",
        variant: "destructive",
      });
      return { error };
    } finally {
      setIsLoading(false);
    }
  };

  const signOut = async () => {
    try {
      setIsLoading(true);
      await apiRequest("/api/auth/signout", { method: "POST" });
      setSession(null);
      setUser(null);
      setUserProfile(null);
      
      toast({
        title: "Signed out",
        description: "You've been signed out successfully",
      });
    } catch (error) {
      console.error("Error signing out:", error);
      toast({
        title: "Sign out failed",
        description: "Something went wrong",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  const completeOnboarding = async () => {
    if (!user) return;
    
    try {
      const { data, error } = await apiRequest("/api/auth/complete-onboarding", {
        method: "POST",
      });
      
      if (error) {
        console.error("Error completing onboarding:", error);
        return;
      }
      
      setIsFirstTimeUser(false);
      
      // Refresh the user profile to get the updated data
      await refreshUserProfile();
    } catch (error) {
      console.error("Failed to complete onboarding:", error);
    }
  };

  const setFirstTranscriptionCompleted = async (value: boolean) => {
    if (!user || firstTranscriptionCompleted) return;
    
    try {
      const { data, error } = await apiRequest("/api/auth/first-transcription", {
        method: "POST",
        body: { completed: value }
      });
      
      if (error) {
        console.error("Error updating first transcription status:", error);
        return;
      }
      
      setFirstTranscriptionDone(value);
    } catch (error) {
      console.error("Failed to update first transcription status:", error);
    }
  };

  return (
    <AuthContext.Provider
      value={{
        session,
        user,
        signUp,
        signIn,
        signOut,
        isLoading,
        isAuthenticated: !!session,
        userProfile,
        refreshUserProfile,
        isFirstTimeUser,
        completeOnboarding,
        firstTranscriptionCompleted,
        setFirstTranscriptionCompleted,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
}