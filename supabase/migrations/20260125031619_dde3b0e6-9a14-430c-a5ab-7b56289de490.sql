-- Add user_id column to secrets table to track ownership
ALTER TABLE public.secrets ADD COLUMN user_id uuid REFERENCES auth.users(id) ON DELETE CASCADE;

-- Create RLS policy for users to delete their own secrets
CREATE POLICY "Users can delete own secrets"
ON public.secrets
FOR DELETE
USING (auth.uid() = user_id);

-- Update the replies foreign key to cascade on delete
ALTER TABLE public.replies DROP CONSTRAINT IF EXISTS replies_secret_id_fkey;
ALTER TABLE public.replies ADD CONSTRAINT replies_secret_id_fkey 
  FOREIGN KEY (secret_id) REFERENCES public.secrets(id) ON DELETE CASCADE;