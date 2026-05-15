-- Allow clinic users to read their assigned rep's profile (name only, via RLS row)
CREATE POLICY "Clinic users read assigned rep profile"
  ON public.profiles FOR SELECT
  USING (
    public.current_user_role() = 'clinic_user'
    AND id = public.clinic_rep_id(public.current_user_clinic_id())
  );
