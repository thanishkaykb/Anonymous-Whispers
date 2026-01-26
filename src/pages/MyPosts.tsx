import { useEffect, useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { Ghost, PenLine, LogOut, Loader2, ArrowLeft, Trash2, MessageCircle } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import { formatDistanceToNow } from "date-fns";
import { useToast } from "@/hooks/use-toast";
import ThemeToggle from "@/components/ThemeToggle";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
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

interface Reply {
  id: string;
  content: string;
  created_at: string;
  secret_id: string;
  secret_content?: string;
}

const MyPosts = () => {
  const [secrets, setSecrets] = useState<Secret[]>([]);
  const [replies, setReplies] = useState<Reply[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [deletingReplyId, setDeletingReplyId] = useState<string | null>(null);
  const { user, username, isLoading: authLoading, signOut } = useAuth();
  const navigate = useNavigate();
  const { toast } = useToast();

  useEffect(() => {
    if (!authLoading && !user) {
      navigate("/");
    }
  }, [user, authLoading, navigate]);

  useEffect(() => {
    const fetchMyData = async () => {
      if (!user) return;
      
      // Fetch my posts
      const { data: secretsData } = await supabase
        .from("secrets")
        .select("*")
        .eq("user_id", user.id)
        .order("created_at", { ascending: false });

      if (secretsData) {
        setSecrets(secretsData);
      }

      // Fetch my replies with the parent secret content
      const { data: repliesData } = await supabase
        .from("replies")
        .select("*, secrets(content)")
        .eq("user_id", user.id)
        .order("created_at", { ascending: false });

      if (repliesData) {
        setReplies(repliesData.map((r: any) => ({
          ...r,
          secret_content: r.secrets?.content
        })));
      }

      setIsLoading(false);
    };

    if (user) {
      fetchMyData();
    }
  }, [user]);

  const handleDeletePost = async (id: string) => {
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

  const handleDeleteReply = async (id: string) => {
    setDeletingReplyId(id);
    
    const { error } = await supabase
      .from("replies")
      .delete()
      .eq("id", id);

    if (error) {
      toast({
        title: "Error",
        description: "Failed to delete comment",
        variant: "destructive",
      });
    } else {
      setReplies((prev) => prev.filter((r) => r.id !== id));
      toast({
        title: "Deleted",
        description: "Your comment has been removed",
      });
    }
    
    setDeletingReplyId(null);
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
            My Activity
          </h1>
          <p className="text-muted-foreground text-sm">
            Your activity as <span className="text-primary font-mono">@{username}</span>
          </p>
        </header>

        {/* Tabs for Posts and Comments */}
        <Tabs defaultValue="posts" className="w-full">
          <TabsList className="grid w-full grid-cols-2 mb-6 glass-card">
            <TabsTrigger value="posts" className="flex items-center gap-2">
              <Ghost className="w-4 h-4" />
              Posts ({secrets.length})
            </TabsTrigger>
            <TabsTrigger value="comments" className="flex items-center gap-2">
              <MessageCircle className="w-4 h-4" />
              Comments ({replies.length})
            </TabsTrigger>
          </TabsList>

          {/* Posts Tab */}
          <TabsContent value="posts">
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
                                  onClick={() => handleDeletePost(secret.id)}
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
          </TabsContent>

          {/* Comments Tab */}
          <TabsContent value="comments">
            {replies.length === 0 ? (
              <div className="text-center py-20">
                <MessageCircle className="w-16 h-16 text-muted-foreground mx-auto mb-4" />
                <h3 className="text-xl font-semibold text-foreground mb-2">No comments yet</h3>
                <p className="text-muted-foreground mb-4">You haven't replied to any whispers.</p>
                <Link 
                  to="/feed"
                  className="text-primary hover:underline"
                >
                  Browse whispers to comment →
                </Link>
              </div>
            ) : (
              <div className="space-y-4">
                {replies.map((reply, index) => (
                  <div
                    key={reply.id}
                    className="glass-card rounded-xl p-6 animate-fade-up"
                    style={{ animationDelay: `${index * 50}ms` }}
                  >
                    <div className="flex items-start gap-3">
                      <MessageCircle className="w-5 h-5 text-primary shrink-0 mt-1" />
                      <div className="flex-1">
                        {/* Original post preview */}
                        {reply.secret_content && (
                          <div className="bg-secondary/30 rounded-lg p-3 mb-3 border-l-2 border-primary/30">
                            <p className="text-muted-foreground text-xs mb-1">Replying to:</p>
                            <p className="text-foreground/70 text-sm line-clamp-2">
                              {reply.secret_content}
                            </p>
                          </div>
                        )}
                        
                        <p className="text-foreground leading-relaxed whitespace-pre-wrap">
                          {reply.content}
                        </p>
                        <div className="flex items-center justify-between mt-3">
                          <span className="text-xs text-muted-foreground font-mono">
                            {formatDistanceToNow(new Date(reply.created_at), { addSuffix: true })}
                          </span>
                          
                          <AlertDialog>
                            <AlertDialogTrigger asChild>
                              <button 
                                className="p-2 rounded-full hover:bg-destructive/20 transition-colors"
                                disabled={deletingReplyId === reply.id}
                              >
                                {deletingReplyId === reply.id ? (
                                  <Loader2 className="w-4 h-4 text-destructive animate-spin" />
                                ) : (
                                  <Trash2 className="w-4 h-4 text-destructive" />
                                )}
                              </button>
                            </AlertDialogTrigger>
                            <AlertDialogContent className="glass-card border-border/50">
                              <AlertDialogHeader>
                                <AlertDialogTitle>Delete this comment?</AlertDialogTitle>
                                <AlertDialogDescription>
                                  This action cannot be undone.
                                </AlertDialogDescription>
                              </AlertDialogHeader>
                              <AlertDialogFooter>
                                <AlertDialogCancel>Cancel</AlertDialogCancel>
                                <AlertDialogAction
                                  onClick={() => handleDeleteReply(reply.id)}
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
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
};

export default MyPosts;
