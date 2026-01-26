import { useState, useEffect } from "react";
import { MessageCircle, Send, Loader2, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import { useToast } from "@/hooks/use-toast";
import { formatDistanceToNow } from "date-fns";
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

interface Reply {
  id: string;
  content: string;
  created_at: string;
  user_id: string | null;
}

interface ReplySectionProps {
  secretId: string;
  secretOwnerId?: string | null;
}

const ReplySection = ({ secretId, secretOwnerId }: ReplySectionProps) => {
  const [replies, setReplies] = useState<Reply[]>([]);
  const [showReplyForm, setShowReplyForm] = useState(false);
  const [content, setContent] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [deletingReplyId, setDeletingReplyId] = useState<string | null>(null);
  const { user } = useAuth();
  const { toast } = useToast();

  useEffect(() => {
    const fetchReplies = async () => {
      const { data } = await supabase
        .from("replies")
        .select("*")
        .eq("secret_id", secretId)
        .order("created_at", { ascending: true });

      if (data) {
        setReplies(data);
      }
    };

    fetchReplies();

    // Subscribe to realtime
    const channel = supabase
      .channel(`replies-${secretId}`)
      .on(
        "postgres_changes",
        {
          event: "INSERT",
          schema: "public",
          table: "replies",
          filter: `secret_id=eq.${secretId}`,
        },
        (payload) => {
          setReplies((prev) => [...prev, payload.new as Reply]);
        }
      )
      .on(
        "postgres_changes",
        {
          event: "DELETE",
          schema: "public",
          table: "replies",
          filter: `secret_id=eq.${secretId}`,
        },
        (payload) => {
          setReplies((prev) => prev.filter((r) => r.id !== payload.old.id));
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [secretId]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!content.trim() || !user) return;

    setIsSubmitting(true);

    const { error } = await supabase.from("replies").insert({
      secret_id: secretId,
      content: content.trim(),
      user_id: user.id,
    });

    setIsSubmitting(false);

    if (error) {
      toast({
        title: "Error",
        description: "Failed to post reply.",
        variant: "destructive",
      });
      return;
    }

    setContent("");
  };

  const handleDeleteReply = async (replyId: string) => {
    setDeletingReplyId(replyId);

    const { error } = await supabase
      .from("replies")
      .delete()
      .eq("id", replyId);

    if (error) {
      toast({
        title: "Error",
        description: "Failed to delete comment.",
        variant: "destructive",
      });
    } else {
      setReplies((prev) => prev.filter((r) => r.id !== replyId));
      toast({
        title: "Deleted",
        description: "Comment has been removed.",
      });
    }

    setDeletingReplyId(null);
  };

  const canDeleteReply = (reply: Reply) => {
    if (!user) return false;
    // User can delete their own replies
    if (reply.user_id === user.id) return true;
    // Post owner can delete any reply on their post
    if (secretOwnerId === user.id) return true;
    return false;
  };

  return (
    <div className="mt-4">
      {/* Replies list - always visible */}
      {replies.length > 0 && (
        <div className="space-y-3 pl-4 border-l-2 border-border/50 mb-3">
          {replies.map((reply) => (
            <div key={reply.id} className="bg-secondary/30 rounded-lg p-3">
              <p className="text-foreground text-sm">{reply.content}</p>
              <div className="flex items-center justify-between mt-2">
                <span className="text-xs text-muted-foreground font-mono">
                  {formatDistanceToNow(new Date(reply.created_at), { addSuffix: true })}
                </span>
                
                {canDeleteReply(reply) && (
                  <AlertDialog>
                    <AlertDialogTrigger asChild>
                      <button 
                        className="p-1.5 rounded-full hover:bg-destructive/20 transition-colors"
                        disabled={deletingReplyId === reply.id}
                      >
                        {deletingReplyId === reply.id ? (
                          <Loader2 className="w-3 h-3 text-destructive animate-spin" />
                        ) : (
                          <Trash2 className="w-3 h-3 text-destructive" />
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
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Reply toggle button */}
      {user && (
        <button
          onClick={() => setShowReplyForm(!showReplyForm)}
          className="flex items-center gap-2 text-muted-foreground hover:text-primary transition-colors text-sm"
        >
          <MessageCircle className="w-4 h-4" />
          <span>{showReplyForm ? "Cancel" : "Reply anonymously"}</span>
        </button>
      )}

      {/* Reply form */}
      {user && showReplyForm && (
        <form onSubmit={handleSubmit} className="flex gap-2 mt-3 animate-fade-up">
          <Textarea
            value={content}
            onChange={(e) => setContent(e.target.value)}
            placeholder="Add an anonymous reply..."
            className="min-h-[60px] bg-secondary/30 border-border/30 resize-none text-sm"
          />
          <Button
            type="submit"
            size="icon"
            disabled={!content.trim() || isSubmitting}
            className="bg-primary hover:bg-primary/90 shrink-0"
          >
            {isSubmitting ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <Send className="w-4 h-4" />
            )}
          </Button>
        </form>
      )}
    </div>
  );
};

export default ReplySection;
