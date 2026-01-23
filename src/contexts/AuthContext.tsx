import { createContext, useContext, useEffect, useState, ReactNode } from "react";
import { User, Session } from "@supabase/supabase-js";
import { supabase } from "@/integrations/supabase/client";

interface AuthContextType {
  user: User | null;
  session: Session | null;
  username: string | null;
  isLoading: boolean;
  signUp: (username: string, password: string) => Promise<{ error: string | null }>;
  signIn: (username: string, password: string) => Promise<{ error: string | null }>;
  signOut: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

// Validate username - no phone numbers, real names discouraged
const validateUsername = (username: string): string | null => {
  const trimmed = username.trim();
  
  if (trimmed.length < 3 || trimmed.length > 20) {
    return "Username must be 3-20 characters";
  }
  
  if (!/^[a-zA-Z0-9_]+$/.test(trimmed)) {
    return "Only letters, numbers, and underscores allowed";
  }
  
  // Check for phone number patterns
  if (/\d{7,}/.test(trimmed) || /^\d+$/.test(trimmed)) {
    return "Username cannot be a phone number";
  }
  
  return null;
};

export const AuthProvider = ({ children }: { children: ReactNode }) => {
  const [user, setUser] = useState<User | null>(null);
  const [session, setSession] = useState<Session | null>(null);
  const [username, setUsername] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  const fetchUsername = async (userId: string) => {
    const { data } = await supabase
      .from("profiles")
      .select("username")
      .eq("user_id", userId)
      .maybeSingle();
    
    if (data) {
      setUsername(data.username);
    }
  };

  useEffect(() => {
    // Set up auth state listener FIRST
    const { data: { subscription } } = supabase.auth.onAuthStateChange(
      (event, session) => {
        setSession(session);
        setUser(session?.user ?? null);
        
        if (session?.user) {
          setTimeout(() => {
            fetchUsername(session.user.id);
          }, 0);
        } else {
          setUsername(null);
        }
      }
    );

    // THEN check for existing session
    supabase.auth.getSession().then(({ data: { session } }) => {
      setSession(session);
      setUser(session?.user ?? null);
      
      if (session?.user) {
        fetchUsername(session.user.id);
      }
      setIsLoading(false);
    });

    return () => subscription.unsubscribe();
  }, []);

  const signUp = async (username: string, password: string): Promise<{ error: string | null }> => {
    const validationError = validateUsername(username);
    if (validationError) {
      return { error: validationError };
    }

    if (password.length < 6) {
      return { error: "Password must be at least 6 characters" };
    }

    // Check if username already exists
    const { data: existing } = await supabase
      .from("profiles")
      .select("username")
      .eq("username", username.toLowerCase())
      .maybeSingle();

    if (existing) {
      return { error: "Username already taken" };
    }

    // Create fake email from username
    const fakeEmail = `${username.toLowerCase()}@whisper.anonymous`;
    
    const { data, error } = await supabase.auth.signUp({
      email: fakeEmail,
      password,
      options: {
        emailRedirectTo: `${window.location.origin}/`,
      }
    });

    if (error) {
      return { error: error.message };
    }

    // Create profile
    if (data.user) {
      const { error: profileError } = await supabase
        .from("profiles")
        .insert({
          user_id: data.user.id,
          username: username.toLowerCase(),
        });

      if (profileError) {
        return { error: "Failed to create profile" };
      }
    }

    return { error: null };
  };

  const signIn = async (username: string, password: string): Promise<{ error: string | null }> => {
    const fakeEmail = `${username.toLowerCase()}@whisper.anonymous`;
    
    const { error } = await supabase.auth.signInWithPassword({
      email: fakeEmail,
      password,
    });

    if (error) {
      if (error.message.includes("Invalid login")) {
        return { error: "Invalid username or password" };
      }
      return { error: error.message };
    }

    return { error: null };
  };

  const signOut = async () => {
    await supabase.auth.signOut();
    setUsername(null);
  };

  return (
    <AuthContext.Provider value={{ user, session, username, isLoading, signUp, signIn, signOut }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within AuthProvider");
  }
  return context;
};
