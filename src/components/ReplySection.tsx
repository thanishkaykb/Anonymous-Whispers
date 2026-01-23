import { useState, useEffect } from "react";
import { MessageCircle, Send, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import { useToast } from "@/hooks/use-toast";
import { formatDistanceToNow } from "date-fns";

interface Reply {
  id: string;
  content: string;
  created_at: string;
}

interface ReplySectionProps {
  secretId: string;
}

const ReplySection = ({ secretId }: ReplySectionProps) => {
  const [replies, setReplies] = useState<Reply[]>([]);
  const [isOpen, setIsOpen] = useState(false);
  const [content, setContent] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const { user } = useAuth();
  const { toast } = useToast();

  useEffect(() => {
    if (!isOpen) return;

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
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [isOpen, secretId]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!content.trim() || !user) return;

    setIsSubmitting(true);

    const { error } = await supabase.from("replies").insert({
      secret_id: secretId,
      content: content.trim(),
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

  return (
    <div className="mt-4">
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="flex items-center gap-2 text-muted-foreground hover:text-primary transition-colors text-sm"
      >
        <MessageCircle className="w-4 h-4" />
        <span>{isOpen ? "Hide replies" : "Reply anonymously"}</span>
      </button>

      {isOpen && (
        <div className="mt-4 space-y-4 animate-fade-up">
          {/* Replies list */}
          {replies.length > 0 && (
            <div className="space-y-3 pl-4 border-l-2 border-border/50">
              {replies.map((reply) => (
                <div key={reply.id} className="bg-secondary/30 rounded-lg p-3">
                  <p className="text-foreground text-sm">{reply.content}</p>
                  <span className="text-xs text-muted-foreground font-mono mt-2 block">
                    {formatDistanceToNow(new Date(reply.created_at), { addSuffix: true })}
                  </span>
                </div>
              ))}
            </div>
          )}

          {/* Reply form */}
          {user && (
            <form onSubmit={handleSubmit} className="flex gap-2">
              <Textarea
                value={content}
                onChange={(e) => setContent(e.target.value)}
                placeholder="Add an anonymous reply..."
                className="min-h-[60px] bg-secondary/30 border-border/30 resize-none text-sm"
                maxLength={300}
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
      )}
    </div>
  );
};

export default ReplySection;
