import { useEffect, useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { Ghost, PenLine, LogOut, Loader2, ArrowLeft, Trash2 } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import { formatDistanceToNow } from "date-fns";
import { useToast } from "@/hooks/use-toast";
import ThemeToggle from "@/components/ThemeToggle";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";

interface Secret {
  id: string;
  content: string;
  created_at: string;
}

const MyPosts = () => {
  const [secrets, setSecrets] = useState<Secret[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const { user, username, isLoading: authLoading, signOut } = useAuth();
  const navigate = useNavigate();
  const { toast } = useToast();

  useEffect(() => {
    if (!authLoading && !user) {
      navigate("/");
    }
  }, [user, authLoading, navigate]);

  useEffect(() => {
    const fetchMySecrets = async () => {
      if (!user) return;
      
      const { data } = await supabase
        .from("secrets")
        .select("*")
        .eq("user_id", user.id)
        .order("created_at", { ascending: false });

      if (data) {
        setSecrets(data);
      }
      setIsLoading(false);
    };

    if (user) {
      fetchMySecrets();
    }
  }, [user]);

  const handleDelete = async (id: string) => {
    setDeletingId(id);
    
    const { error } = await supabase
      .from("secrets")
      .delete()
      .eq("id", id);

    if (error) {
      toast({
        title: "Error",
        description: "Failed to delete post",
        variant: "destructive",
      });
    } else {
      setSecrets((prev) => prev.filter((s) => s.id !== id));
      toast({
        title: "Deleted",
        description: "Your post has been removed",
      });
    }
    
    setDeletingId(null);
  };

  const handleSignOut = async () => {
    await signOut();
    navigate("/");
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
          to="/feed" 
          className="glass-card rounded-full p-3 hover:bg-primary/20 transition-colors"
        >
          <ArrowLeft className="w-5 h-5 text-primary" />
        </Link>
        <Link 
          to="/confess" 
          className="glass-card rounded-full p-3 hover:bg-primary/20 transition-colors"
        >
          <PenLine className="w-5 h-5 text-primary" />
        </Link>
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
            My Whispers
          </h1>
          <p className="text-muted-foreground text-sm">
            Your posts as <span className="text-primary font-mono">@{username}</span>
          </p>
        </header>

        {/* Posts */}
        {secrets.length === 0 ? (
          <div className="text-center py-20">
            <Ghost className="w-16 h-16 text-muted-foreground mx-auto mb-4" />
            <h3 className="text-xl font-semibold text-foreground mb-2">No whispers yet</h3>
            <p className="text-muted-foreground mb-4">You haven't shared any secrets.</p>
            <Link 
              to="/confess"
              className="text-primary hover:underline"
            >
              Share your first whisper →
            </Link>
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
                    <div className="flex items-center justify-between mt-3">
                      <span className="text-xs text-muted-foreground font-mono">
                        {formatDistanceToNow(new Date(secret.created_at), { addSuffix: true })}
                      </span>
                      
                      <AlertDialog>
                        <AlertDialogTrigger asChild>
                          <button 
                            className="p-2 rounded-full hover:bg-destructive/20 transition-colors"
                            disabled={deletingId === secret.id}
                          >
                            {deletingId === secret.id ? (
                              <Loader2 className="w-4 h-4 text-destructive animate-spin" />
                            ) : (
                              <Trash2 className="w-4 h-4 text-destructive" />
                            )}
                          </button>
                        </AlertDialogTrigger>
                        <AlertDialogContent className="glass-card border-border/50">
                          <AlertDialogHeader>
                            <AlertDialogTitle>Delete this whisper?</AlertDialogTitle>
                            <AlertDialogDescription>
                              This action cannot be undone. All replies will also be deleted.
                            </AlertDialogDescription>
                          </AlertDialogHeader>
                          <AlertDialogFooter>
                            <AlertDialogCancel>Cancel</AlertDialogCancel>
                            <AlertDialogAction
                              onClick={() => handleDelete(secret.id)}
                              className="bg-destructive hover:bg-destructive/90"
                            >
                              Delete
                            </AlertDialogAction>
                          </AlertDialogFooter>
                        </AlertDialogContent>
                      </AlertDialog>
                    </div>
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

export default MyPosts;
