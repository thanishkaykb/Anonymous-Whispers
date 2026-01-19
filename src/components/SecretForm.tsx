import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Send, Loader2 } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";

const SecretForm = () => {
  const [content, setContent] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const { toast } = useToast();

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

  return (
    <form onSubmit={handleSubmit} className="glass-card rounded-xl p-6 animate-pulse-glow">
      <Textarea
        value={content}
        onChange={(e) => setContent(e.target.value)}
        placeholder="Share your secret anonymously..."
        className="min-h-[120px] bg-secondary/50 border-border/50 resize-none text-foreground placeholder:text-muted-foreground focus-visible:ring-primary/50 focus-visible:border-primary/50"
        maxLength={500}
      />
      <div className="flex items-center justify-between mt-4">
        <span className="text-xs text-muted-foreground font-mono">
          {content.length}/500
        </span>
        <Button 
          type="submit" 
          disabled={!content.trim() || isSubmitting}
          className="bg-primary text-primary-foreground hover:bg-primary/90 gap-2"
        >
          {isSubmitting ? (
            <Loader2 className="w-4 h-4 animate-spin" />
          ) : (
            <Send className="w-4 h-4" />
          )}
          Share Secret
        </Button>
      </div>
    </form>
  );
};

export default SecretForm;
