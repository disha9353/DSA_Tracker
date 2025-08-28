-- Fix security issue: Set proper search_path for existing functions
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
DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- Fix update_user_stats function as well
DROP FUNCTION IF EXISTS public.update_user_stats();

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

-- Add trigger for user_progress updates
CREATE TRIGGER update_user_stats_on_progress
  AFTER INSERT OR UPDATE ON public.user_progress
  FOR EACH ROW EXECUTE FUNCTION public.update_user_stats();