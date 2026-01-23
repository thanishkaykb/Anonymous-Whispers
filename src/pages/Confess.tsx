import { useState, useEffect } from "react";
import { useNavigate, Link } from "react-router-dom";
import { Ghost, Send, Loader2, Eye, LogOut } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { useAuth } from "@/contexts/AuthContext";
import { useToast } from "@/hooks/use-toast";
import { supabase } from "@/integrations/supabase/client";
import ThemeToggle from "@/components/ThemeToggle";

const Confess = () => {
  const [content, setContent] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const { user, username, isLoading, signOut } = useAuth();
  const navigate = useNavigate();
  const { toast } = useToast();

  useEffect(() => {
    if (!isLoading && !user) {
      navigate("/");
    }
  }, [user, isLoading, navigate]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    const trimmedContent = content.trim();
    if (!trimmedContent) return;
    
    if (trimmedContent.length > 500) {
      toast({
        title: "Too long",
        description: "Keep your secret under 500 characters.",
        variant: "destructive",
      });
      return;
    }

    setIsSubmitting(true);

    const { error } = await supabase.from("secrets").insert({
      content: trimmedContent,
    });

    setIsSubmitting(false);

    if (error) {
      toast({
        title: "Error",
        description: "Failed to share your secret. Try again.",
        variant: "destructive",
      });
      return;
    }

    setContent("");
    toast({
      title: "Shared anonymously",
      description: "Your secret is now out there.",
    });
  };

  const handleSignOut = async () => {
    await signOut();
    navigate("/");
  };

  if (isLoading) {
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
        <div className="absolute top-1/3 left-1/3 w-96 h-96 bg-primary/10 rounded-full blur-3xl" />
        <div className="absolute bottom-1/3 right-1/4 w-80 h-80 bg-accent-secondary/10 rounded-full blur-3xl" />
      </div>

      {/* Header */}
      <header className="fixed top-4 left-4 z-50 flex items-center gap-4">
        <Link to="/feed" className="glass-card rounded-full p-3 hover:bg-accent/20 transition-colors">
          <Eye className="w-5 h-5 text-primary" />
        </Link>
        <button 
          onClick={handleSignOut}
          className="glass-card rounded-full p-3 hover:bg-destructive/20 transition-colors"
        >
          <LogOut className="w-5 h-5 text-muted-foreground" />
        </button>
      </header>

      <div className="relative z-10 min-h-screen flex flex-col items-center justify-center px-4">
        {/* Header */}
        <div className="text-center mb-8">
          <div className="flex items-center justify-center gap-3 mb-4">
            <Ghost className="w-12 h-12 text-primary animate-float" />
          </div>
          <h1 className="text-3xl sm:text-4xl font-bold text-foreground text-glow mb-2">
            Share a Secret
          </h1>
          <p className="text-muted-foreground">
            Logged in as <span className="text-primary font-mono">@{username}</span>
          </p>
        </div>

        {/* Confession Form */}
        <form onSubmit={handleSubmit} className="w-full max-w-lg">
          <div className="glass-card rounded-2xl p-6 animate-pulse-glow">
            <Textarea
              value={content}
              onChange={(e) => setContent(e.target.value)}
              placeholder="What's your secret?..."
              className="min-h-[200px] bg-secondary/50 border-border/50 resize-none text-foreground placeholder:text-muted-foreground focus-visible:ring-primary/50 focus-visible:border-primary/50 text-lg"
              maxLength={500}
            />
            <div className="flex items-center justify-between mt-4">
              <span className="text-xs text-muted-foreground font-mono">
                {content.length}/500
              </span>
              <Button 
                type="submit" 
                disabled={!content.trim() || isSubmitting}
                className="bg-gradient-to-r from-primary to-accent-secondary hover:opacity-90 gap-2"
              >
                {isSubmitting ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  <Send className="w-4 h-4" />
                )}
                Share Anonymously
              </Button>
            </div>
          </div>
        </form>

        <p className="text-center text-muted-foreground text-sm mt-8">
          🔒 Your identity is completely hidden. No one knows who you are.
        </p>
      </div>
    </div>
  );
};

export default Confess;
