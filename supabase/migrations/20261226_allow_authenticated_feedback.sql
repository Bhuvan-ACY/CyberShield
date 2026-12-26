-- Allow both anonymous and authenticated citizens to submit anonymous triage feedback
DO $$
BEGIN
    IF NOT EXISTS (
        SELECT 1 FROM pg_policies
        WHERE tablename = 'analysis_feedback' AND policyname = 'Allow authenticated insert feedback'
    ) THEN
        CREATE POLICY "Allow authenticated insert feedback"
        ON public.analysis_feedback
        FOR INSERT
        TO authenticated
        WITH CHECK (true);
    END IF;
END
$$;
