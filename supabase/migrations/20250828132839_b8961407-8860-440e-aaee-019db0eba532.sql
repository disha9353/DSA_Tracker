-- Fix security issue by properly dropping and recreating functions with correct search_path
-- First drop the trigger, then the function, then recreate both

DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
DROP FUNCTION IF EXISTS public.handle_new_user();

CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER 
SET search_path = ''
AS $function$
BEGIN
  INSERT INTO public.profiles (user_id, display_name)
  VALUES (NEW.id, COALESCE(NEW.raw_user_meta_data ->> 'display_name', NEW.email));
  RETURN NEW;
END;
$function$;

-- Recreate the trigger
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- Fix update_user_stats function search path
CREATE OR REPLACE FUNCTION public.update_user_stats()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER 
SET search_path = ''
AS $function$
BEGIN
  -- Update total solved count and streaks
  UPDATE public.profiles
  SET 
    total_solved = (
      SELECT COUNT(*) 
      FROM public.user_progress 
      WHERE user_id = NEW.user_id AND status = 'Solved'
    ),
    last_solved_date = CASE 
      WHEN NEW.status = 'Solved' THEN CURRENT_DATE
      ELSE last_solved_date
    END,
    updated_at = now()
  WHERE user_id = NEW.user_id;
  
  RETURN NEW;
END;
$function$;

-- Add trigger for user_progress updates if not exists
DO $$ 
BEGIN
    IF NOT EXISTS (
        SELECT 1 FROM pg_trigger WHERE tgname = 'update_user_stats_on_progress'
    ) THEN
        CREATE TRIGGER update_user_stats_on_progress
          AFTER INSERT OR UPDATE ON public.user_progress
          FOR EACH ROW EXECUTE FUNCTION public.update_user_stats();
    END IF;
END $$;