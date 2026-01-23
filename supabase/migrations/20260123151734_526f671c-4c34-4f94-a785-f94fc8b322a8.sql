-- Create profiles table for usernames
CREATE TABLE public.profiles (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL UNIQUE,
  username TEXT NOT NULL UNIQUE,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Enable RLS on profiles
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;

-- Anyone can view profiles (for username display)
CREATE POLICY "Anyone can view profiles"
ON public.profiles
FOR SELECT
USING (true);

-- Users can insert their own profile
CREATE POLICY "Users can insert own profile"
ON public.profiles
FOR INSERT
WITH CHECK (auth.uid() = user_id);

-- Create replies table
CREATE TABLE public.replies (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  secret_id UUID REFERENCES public.secrets(id) ON DELETE CASCADE NOT NULL,
  content TEXT NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Enable RLS on replies
ALTER TABLE public.replies ENABLE ROW LEVEL SECURITY;

-- Anyone can view replies
CREATE POLICY "Anyone can view replies"
ON public.replies
FOR SELECT
USING (true);

-- Only authenticated users can post replies
CREATE POLICY "Authenticated users can post replies"
ON public.replies
FOR INSERT
WITH CHECK (auth.uid() IS NOT NULL);

-- Update secrets policy to require authentication for posting
DROP POLICY IF EXISTS "Anyone can post secrets" ON public.secrets;

CREATE POLICY "Authenticated users can post secrets"
ON public.secrets
FOR INSERT
WITH CHECK (auth.uid() IS NOT NULL);

-- Enable realtime for replies
ALTER PUBLICATION supabase_realtime ADD TABLE public.replies;