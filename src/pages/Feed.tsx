import { useEffect, useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { Ghost, PenLine, LogOut, Loader2, User, RefreshCw } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import { formatDistanceToNow } from "date-fns";
import ReplySection from "@/components/ReplySection";
import ThemeToggle from "@/components/ThemeToggle";

interface Secret {
  id: string;
  content: string;
  created_at: string;
  user_id: string | null;
}

const Feed = () => {
  const [secrets, setSecrets] = useState<Secret[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const { user, username, isLoading: authLoading, signOut } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    if (!authLoading && !user) {
      navigate("/");
    }
  }, [user, authLoading, navigate]);

  const fetchSecrets = async () => {
    const { data } = await supabase
      .from("secrets")
      .select("*")
      .order("created_at", { ascending: false })
      .limit(50);

    if (data) {
      setSecrets(data);
    }
    setIsLoading(false);
  };

  useEffect(() => {
    fetchSecrets();

    // Subscribe to realtime
    const channel = supabase
      .channel("secrets-feed")
      .on(
        "postgres_changes",
        {
          event: "INSERT",
          schema: "public",
          table: "secrets",
        },
        (payload) => {
          setSecrets((prev) => [payload.new as Secret, ...prev]);
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, []);

  const handleSignOut = async () => {
    await signOut();
    navigate("/");
  };

  const handleRefresh = () => {
    fetchSecrets();
  };

  if (authLoading || isLoading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <Loader2 className="w-8 h-8 text-primary animate-spin" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background relative overflow-hidden">
      <ThemeToggle />
      
      {/* Ambient background */}
      <div className="fixed inset-0 pointer-events-none">
        <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-primary/8 rounded-full blur-3xl" />
        <div className="absolute bottom-1/4 right-1/4 w-80 h-80 bg-accent-secondary/8 rounded-full blur-3xl" />
        <div className="absolute top-1/2 left-1/2 w-72 h-72 bg-accent-tertiary/8 rounded-full blur-3xl" />
      </div>

      {/* Header */}
      <header className="fixed top-4 left-4 z-50 flex items-center gap-4">
        <Link 
          to="/confess" 
          className="glass-card rounded-full p-3 hover:bg-primary/20 transition-colors"
        >
          <PenLine className="w-5 h-5 text-primary" />
        </Link>
        <Link 
          to="/my-posts" 
          className="glass-card rounded-full p-3 hover:bg-primary/20 transition-colors"
        >
          <User className="w-5 h-5 text-primary" />
        </Link>
        <button 
          onClick={handleRefresh}
          className="glass-card rounded-full p-3 hover:bg-primary/20 transition-colors"
        >
          <RefreshCw className="w-5 h-5 text-primary" />
        </button>
        <button 
          onClick={handleSignOut}
          className="glass-card rounded-full p-3 hover:bg-destructive/20 transition-colors"
        >
          <LogOut className="w-5 h-5 text-muted-foreground" />
        </button>
      </header>

      <div className="relative z-10 max-w-2xl mx-auto px-4 py-20">
        {/* Header */}
        <header className="text-center mb-12">
          <div className="flex items-center justify-center gap-3 mb-4">
            <Ghost className="w-10 h-10 text-primary animate-float" />
          </div>
          <h1 className="text-3xl sm:text-4xl font-bold text-foreground text-glow mb-2">
            Whispers
          </h1>
          <p className="text-muted-foreground text-sm">
            Browsing as <span className="text-primary font-mono">@{username}</span>
          </p>
        </header>

        {/* Feed */}
        {secrets.length === 0 ? (
          <div className="text-center py-20">
            <Ghost className="w-16 h-16 text-muted-foreground mx-auto mb-4" />
            <h3 className="text-xl font-semibold text-foreground mb-2">No whispers yet</h3>
            <p className="text-muted-foreground">Be the first to share something.</p>
          </div>
        ) : (
          <div className="space-y-4">
            {secrets.map((secret, index) => (
              <div
                key={secret.id}
                className="glass-card rounded-xl p-6 animate-fade-up"
                style={{ animationDelay: `${index * 50}ms` }}
              >
                <div className="flex items-start gap-3">
                  <Ghost className="w-5 h-5 text-primary shrink-0 mt-1" />
                  <div className="flex-1">
                    <p className="text-foreground leading-relaxed whitespace-pre-wrap">
                      {secret.content}
                    </p>
                    <span className="text-xs text-muted-foreground font-mono mt-3 block">
                      {formatDistanceToNow(new Date(secret.created_at), { addSuffix: true })}
                    </span>
                    <ReplySection secretId={secret.id} secretOwnerId={secret.user_id} />
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default Feed;
