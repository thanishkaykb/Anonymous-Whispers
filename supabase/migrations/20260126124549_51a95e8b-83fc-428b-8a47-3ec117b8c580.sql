-- Add user_id column to replies table to track who posted the reply
ALTER TABLE public.replies ADD COLUMN user_id uuid REFERENCES auth.users(id) ON DELETE CASCADE;

-- Create RLS policy for users to delete their own replies
CREATE POLICY "Users can delete own replies"
ON public.replies
FOR DELETE
USING (auth.uid() = user_id);

-- Create RLS policy for post owners to delete replies on their posts
CREATE POLICY "Post owners can delete replies on their posts"
ON public.replies
FOR DELETE
USING (
  EXISTS (
    SELECT 1 FROM public.secrets 
    WHERE secrets.id = replies.secret_id 
    AND secrets.user_id = auth.uid()
  )
);