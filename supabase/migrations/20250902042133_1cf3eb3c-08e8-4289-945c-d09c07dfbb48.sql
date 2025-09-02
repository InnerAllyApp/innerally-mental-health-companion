-- Create intentions table
CREATE TABLE public.intentions (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL,
  content TEXT NOT NULL,
  timeframe TEXT DEFAULT '24_hours',
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Enable Row Level Security
ALTER TABLE public.intentions ENABLE ROW LEVEL SECURITY;

-- Create policies for user access
CREATE POLICY "Users can view their own intentions" 
ON public.intentions 
FOR SELECT 
USING (auth.uid() = user_id);

CREATE POLICY "Users can create their own intentions" 
ON public.intentions 
FOR INSERT 
WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their own intentions" 
ON public.intentions 
FOR UPDATE 
USING (auth.uid() = user_id);

CREATE POLICY "Users can delete their own intentions" 
ON public.intentions 
FOR DELETE 
USING (auth.uid() = user_id);

-- Create function to update timestamps
CREATE OR REPLACE FUNCTION public.update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SET search_path = public;

-- Create trigger for automatic timestamp updates
CREATE TRIGGER update_intentions_updated_at
BEFORE UPDATE ON public.intentions
FOR EACH ROW
EXECUTE FUNCTION public.update_updated_at_column();

-- Remove last_intention_set column from user_sessions
ALTER TABLE public.user_sessions DROP COLUMN IF EXISTS last_intention_set;