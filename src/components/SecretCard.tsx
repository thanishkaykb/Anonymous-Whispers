import { formatDistanceToNow } from "date-fns";
import { Ghost } from "lucide-react";

interface SecretCardProps {
  content: string;
  createdAt: string;
  index: number;
}

const SecretCard = ({ content, createdAt, index }: SecretCardProps) => {
  return (
    <div 
      className="glass-card rounded-lg p-6 animate-fade-up group hover:border-primary/30 transition-all duration-300"
      style={{ animationDelay: `${index * 0.1}s` }}
    >
      <div className="flex items-start gap-4">
        <div className="flex-shrink-0 w-10 h-10 rounded-full bg-secondary flex items-center justify-center group-hover:bg-primary/20 transition-colors duration-300">
          <Ghost className="w-5 h-5 text-muted-foreground group-hover:text-primary transition-colors duration-300" />
        </div>
        <div className="flex-1 min-w-0">
          <p className="text-foreground leading-relaxed break-words whitespace-pre-wrap">
            {content}
          </p>
          <p className="text-xs text-muted-foreground mt-3 font-mono">
            {formatDistanceToNow(new Date(createdAt), { addSuffix: true })}
          </p>
        </div>
      </div>
    </div>
  );
};

export default SecretCard;
