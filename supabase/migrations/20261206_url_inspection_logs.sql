-- =====================================================================
-- CyberShield BaaS Migration: Controlled URL Website Inspection Summary Logs
-- Reference: Phase 13 Data Model & Persistence (Strict Privacy & RLS)
-- Stores ONLY bounded summary metadata & assessment verdicts (NEVER raw HTML,
-- cookies, authorization headers, or user credentials).
-- =====================================================================

CREATE TABLE IF NOT EXISTS public.url_inspection_logs (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    expires_at TIMESTAMPTZ NOT NULL DEFAULT (now() + interval '30 days'),
    submitted_url TEXT NOT NULL CHECK (length(submitted_url) <= 2048),
    normalized_url TEXT NOT NULL CHECK (length(normalized_url) <= 2048),
    domain VARCHAR(255) NOT NULL CHECK (length(domain) <= 255),
    inspection_status VARCHAR(32) NOT NULL CHECK (
        inspection_status IN (
            'not_requested',
            'pending',
            'completed',
            'partially_completed',
            'failed',
            'blocked_by_policy'
        )
    ),
    http_status SMALLINT CHECK (http_status IS NULL OR (http_status >= 100 AND http_status <= 599)),
    content_type VARCHAR(120),
    page_title TEXT CHECK (page_title IS NULL OR length(page_title) <= 300),
    content_summary TEXT CHECK (content_summary IS NULL OR length(content_summary) <= 600),
    url_structure_score SMALLINT NOT NULL CHECK (url_structure_score >= 0 AND url_structure_score <= 100),
    website_content_score SMALLINT NOT NULL CHECK (website_content_score >= 0 AND website_content_score <= 100),
    combined_score SMALLINT NOT NULL CHECK (combined_score >= 0 AND combined_score <= 100),
    risk_tier VARCHAR(16) NOT NULL CHECK (risk_tier IN ('low', 'moderate', 'high', 'very_high')),
    findings_summary JSONB NOT NULL DEFAULT '[]'::jsonb
);

CREATE INDEX IF NOT EXISTS idx_url_inspection_logs_user_created
    ON public.url_inspection_logs (user_id, created_at DESC);

CREATE INDEX IF NOT EXISTS idx_url_inspection_logs_expires
    ON public.url_inspection_logs (expires_at);

ALTER TABLE public.url_inspection_logs ENABLE ROW LEVEL SECURITY;

DO $$
BEGIN
    IF NOT EXISTS (
        SELECT 1 FROM pg_policies
        WHERE tablename = 'url_inspection_logs' AND policyname = 'Users can read own inspection logs'
    ) THEN
        CREATE POLICY "Users can read own inspection logs"
        ON public.url_inspection_logs
        FOR SELECT
        TO authenticated
        USING (auth.uid() = user_id);
    END IF;
END
$$;

DO $$
BEGIN
    IF NOT EXISTS (
        SELECT 1 FROM pg_policies
        WHERE tablename = 'url_inspection_logs' AND policyname = 'Users can insert own inspection logs'
    ) THEN
        CREATE POLICY "Users can insert own inspection logs"
        ON public.url_inspection_logs
        FOR INSERT
        TO authenticated
        WITH CHECK (auth.uid() = user_id);
    END IF;
END
$$;

DO $$
BEGIN
    IF NOT EXISTS (
        SELECT 1 FROM pg_policies
        WHERE tablename = 'url_inspection_logs' AND policyname = 'Users can delete own inspection logs'
    ) THEN
        CREATE POLICY "Users can delete own inspection logs"
        ON public.url_inspection_logs
        FOR DELETE
        TO authenticated
        USING (auth.uid() = user_id);
    END IF;
END
$$;
