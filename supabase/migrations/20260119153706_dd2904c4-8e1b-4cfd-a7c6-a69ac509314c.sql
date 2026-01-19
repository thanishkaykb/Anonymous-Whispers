-- Create secrets/confessions table for anonymous posts
CREATE TABLE public.secrets (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  content TEXT NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Enable Row Level Security
ALTER TABLE public.secrets ENABLE ROW LEVEL SECURITY;

-- Allow anyone to read all secrets (public anonymous board)
CREATE POLICY "Anyone can view secrets" 
ON public.secrets 
FOR SELECT 
USING (true);

-- Allow anyone to post secrets (anonymous posting)
CREATE POLICY "Anyone can post secrets" 
ON public.secrets 
FOR INSERT 
WITH CHECK (true);

-- Enable realtime for live updates
ALTER PUBLICATION supabase_realtime ADD TABLE public.secrets;