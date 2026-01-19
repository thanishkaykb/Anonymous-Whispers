import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import SecretCard from "./SecretCard";
import { Loader2, Ghost } from "lucide-react";

interface Secret {
  id: string;
  content: string;
  created_at: string;
}

const SecretsFeed = () => {
  const [secrets, setSecrets] = useState<Secret[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    // Fetch initial secrets
    const fetchSecrets = async () => {
      const { data, error } = await supabase
        .from("secrets")
        .select("*")
        .order("created_at", { ascending: false })
        .limit(50);

      if (!error && data) {
        setSecrets(data);
      }
      setIsLoading(false);
    };

    fetchSecrets();

    // Subscribe to realtime updates
    const channel = supabase
      .channel("secrets-realtime")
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

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-20">
        <Loader2 className="w-8 h-8 text-primary animate-spin" />
      </div>
    );
  }

  if (secrets.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-20 text-center">
        <Ghost className="w-16 h-16 text-muted-foreground mb-4 animate-float" />
        <h3 className="text-xl font-semibold text-foreground mb-2">No secrets yet</h3>
        <p className="text-muted-foreground">Be the first to share something anonymously.</p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {secrets.map((secret, index) => (
        <SecretCard
          key={secret.id}
          content={secret.content}
          createdAt={secret.created_at}
          index={index}
        />
      ))}
    </div>
  );
};

export default SecretsFeed;
