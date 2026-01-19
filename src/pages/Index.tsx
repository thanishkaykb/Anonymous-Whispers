import { Ghost, Eye, EyeOff } from "lucide-react";
import SecretForm from "@/components/SecretForm";
import SecretsFeed from "@/components/SecretsFeed";

const Index = () => {
  return (
    <div className="min-h-screen bg-background relative overflow-hidden">
      {/* Ambient background effects */}
      <div className="fixed inset-0 pointer-events-none">
        <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-primary/5 rounded-full blur-3xl" />
        <div className="absolute bottom-1/4 right-1/4 w-80 h-80 bg-primary/3 rounded-full blur-3xl" />
      </div>

      <div className="relative z-10 max-w-2xl mx-auto px-4 py-12 sm:py-20">
        {/* Header */}
        <header className="text-center mb-12">
          <div className="flex items-center justify-center gap-3 mb-6">
            <div className="relative">
              <Ghost className="w-12 h-12 text-primary animate-float" />
              <div className="absolute inset-0 w-12 h-12 bg-primary/20 rounded-full blur-xl" />
            </div>
          </div>
          <h1 className="text-4xl sm:text-5xl font-bold text-foreground mb-4 text-glow">
            Whisper
          </h1>
          <p className="text-muted-foreground text-lg max-w-md mx-auto">
            Share your secrets. Stay anonymous. No one knows who you are.
          </p>
          <div className="flex items-center justify-center gap-6 mt-6 text-sm text-muted-foreground">
            <div className="flex items-center gap-2">
              <EyeOff className="w-4 h-4" />
              <span>100% Anonymous</span>
            </div>
            <div className="flex items-center gap-2">
              <Eye className="w-4 h-4" />
              <span>Public Feed</span>
            </div>
          </div>
        </header>

        {/* Secret form */}
        <section className="mb-12">
          <SecretForm />
        </section>

        {/* Secrets feed */}
        <section>
          <h2 className="text-lg font-semibold text-foreground mb-6 flex items-center gap-2">
            <Ghost className="w-5 h-5 text-primary" />
            Recent Whispers
          </h2>
          <SecretsFeed />
        </section>
      </div>
    </div>
  );
};

export default Index;
