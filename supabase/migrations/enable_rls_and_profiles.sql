-- ============================================================================
-- Barangay DRRM Platform (SINAG) — User Profiles, Household Categories & RLS
-- Idempotent migration script for Supabase PostgreSQL (safe to re-run).
-- ============================================================================

CREATE EXTENSION IF NOT EXISTS pgcrypto;

-- ── 1. Core Citizen & Admin Profiles ────────────────────────────────────────
CREATE TABLE IF NOT EXISTS public.user_profiles (
    id                 UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    email              VARCHAR(180) NOT NULL UNIQUE,
    username           VARCHAR(80) UNIQUE,
    password_hash      VARCHAR(120) NOT NULL,
    recovery_code_hash VARCHAR(120),
    full_name          VARCHAR(160) NOT NULL,
    first_name         VARCHAR(80),
    middle_name        VARCHAR(80),
    middle_initial     VARCHAR(10),
    last_name          VARCHAR(80),
    birthday           DATE,
    age                INTEGER,
    address            TEXT NOT NULL,          -- AES-256-GCM encrypted at rest by backend
    contact_number     VARCHAR(255) NOT NULL,  -- AES-256-GCM encrypted at rest by backend
    primary_category   VARCHAR(20) NOT NULL DEFAULT 'REGULAR'
        CHECK (primary_category IN ('REGULAR', 'PWD', 'SENIOR', 'PREGNANT', 'CHILDREN')),
    role               VARCHAR(20) NOT NULL DEFAULT 'CITIZEN'
        CHECK (role IN ('CITIZEN', 'ADMIN', 'MAYOR')),
    created_at         TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at         TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Ensure existing user_profiles tables accept the MAYOR role
ALTER TABLE public.user_profiles DROP CONSTRAINT IF EXISTS user_profiles_role_check;
ALTER TABLE public.user_profiles ADD CONSTRAINT user_profiles_role_check
    CHECK (role IN ('CITIZEN', 'ADMIN', 'MAYOR'));

-- If you use Supabase Auth exclusively and want automatic deletion when auth.users is deleted,
-- you may optionally link existing Supabase auth users with:
-- ALTER TABLE public.user_profiles
--   ADD CONSTRAINT fk_user_profiles_auth_users
--   FOREIGN KEY (id) REFERENCES auth.users(id) ON DELETE CASCADE;

-- ── 2. Family / Household Members ───────────────────────────────────────────
CREATE TABLE IF NOT EXISTS public.family_members (
    id            UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id       UUID NOT NULL REFERENCES public.user_profiles(id) ON DELETE CASCADE,
    full_name     VARCHAR(160) NOT NULL,
    first_name    VARCHAR(80),
    middle_name   VARCHAR(80),
    last_name     VARCHAR(80),
    relationship  VARCHAR(60) NOT NULL,
    birthday      DATE,
    age           INTEGER,
    category      VARCHAR(20) NOT NULL DEFAULT 'REGULAR'
        CHECK (category IN ('REGULAR', 'PWD', 'SENIOR', 'PREGNANT', 'CHILDREN')),
    created_at    TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at    TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_family_members_user_id ON public.family_members(user_id);

-- ── 3. Backwards-Compatible Columns on Existing Domain Tables ───────────────
DO $$
BEGIN
    ALTER TABLE public.user_profiles
        ADD COLUMN IF NOT EXISTS middle_name VARCHAR(80),
        ADD COLUMN IF NOT EXISTS birthday DATE;

    ALTER TABLE public.family_members
        ADD COLUMN IF NOT EXISTS first_name VARCHAR(80),
        ADD COLUMN IF NOT EXISTS middle_name VARCHAR(80),
        ADD COLUMN IF NOT EXISTS last_name VARCHAR(80),
        ADD COLUMN IF NOT EXISTS birthday DATE;

    IF to_regclass('public.relief_requests') IS NOT NULL THEN
        ALTER TABLE public.relief_requests
            ADD COLUMN IF NOT EXISTS user_id UUID REFERENCES public.user_profiles(id) ON DELETE SET NULL;
        ALTER TABLE public.relief_requests
            ADD COLUMN IF NOT EXISTS address TEXT;
        ALTER TABLE public.relief_requests
            ADD COLUMN IF NOT EXISTS middle_name VARCHAR(80);
        ALTER TABLE public.relief_requests
            ADD COLUMN IF NOT EXISTS birthday DATE;
        ALTER TABLE public.relief_requests
            ADD COLUMN IF NOT EXISTS has_children BOOLEAN NOT NULL DEFAULT FALSE;
        CREATE INDEX IF NOT EXISTS idx_relief_requests_user_id ON public.relief_requests(user_id);
    END IF;

    IF to_regclass('public.incidents') IS NOT NULL THEN
        ALTER TABLE public.incidents
            ADD COLUMN IF NOT EXISTS user_id UUID REFERENCES public.user_profiles(id) ON DELETE SET NULL;
        CREATE INDEX IF NOT EXISTS idx_incidents_user_id ON public.incidents(user_id);
    END IF;
END $$;

-- ── 4. Helper Functions for Admin / Mayor Checks (prevents RLS recursion) ───
CREATE OR REPLACE FUNCTION public.is_admin()
RETURNS BOOLEAN
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
    SELECT EXISTS (
        SELECT 1
        FROM public.user_profiles
        WHERE id = auth.uid()
          AND role = 'ADMIN'
    );
$$;

CREATE OR REPLACE FUNCTION public.is_mayor()
RETURNS BOOLEAN
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
    SELECT EXISTS (
        SELECT 1
        FROM public.user_profiles
        WHERE id = auth.uid()
          AND role = 'MAYOR'
    );
$$;

CREATE OR REPLACE FUNCTION public.is_admin_or_mayor()
RETURNS BOOLEAN
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
    SELECT EXISTS (
        SELECT 1
        FROM public.user_profiles
        WHERE id = auth.uid()
          AND role IN ('ADMIN', 'MAYOR')
    );
$$;

REVOKE ALL ON FUNCTION public.is_admin() FROM PUBLIC;
REVOKE ALL ON FUNCTION public.is_mayor() FROM PUBLIC;
REVOKE ALL ON FUNCTION public.is_admin_or_mayor() FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.is_admin() TO anon, authenticated, service_role;
GRANT EXECUTE ON FUNCTION public.is_mayor() TO anon, authenticated, service_role;
GRANT EXECUTE ON FUNCTION public.is_admin_or_mayor() TO anon, authenticated, service_role;

-- Prevent non-admin users from reading password_hash / recovery_code_hash or changing role directly via PostgREST.
REVOKE SELECT (password_hash, recovery_code_hash) ON public.user_profiles FROM anon, authenticated;
REVOKE UPDATE (role) ON public.user_profiles FROM anon, authenticated;

-- ── 5. Sanitized Non-PII Public Views ───────────────────────────────────────
DO $$
BEGIN
    IF to_regclass('public.relief_requests') IS NOT NULL THEN
        EXECUTE $v$
            CREATE OR REPLACE VIEW public.public_relief_queue_view AS
            SELECT
                id,
                representative_name,
                priority_level,
                claim_status,
                queue_number,
                batch_number,
                schedule_date,
                schedule_time,
                site,
                submitted_at
            FROM public.relief_requests
            WHERE COALESCE(archived, FALSE) = FALSE
              AND UPPER(COALESCE(claim_status, 'UNCLAIMED')) <> 'CLAIMED';
        $v$;
        GRANT SELECT ON public.public_relief_queue_view TO anon, authenticated;
    END IF;

    IF to_regclass('public.incidents') IS NOT NULL THEN
        EXECUTE $v$
            CREATE OR REPLACE VIEW public.public_incidents_view AS
            SELECT
                id,
                reference_number,
                queueing_number,
                category,
                priority,
                severity_score,
                sla_target,
                status,
                description,
                visible_hazards,
                estimated_affected_people,
                CASE WHEN COALESCE(keep_confidential, FALSE) THEN 'Confidential Reporter' ELSE reporter_name END AS reporter_name,
                COALESCE(keep_confidential, FALSE) AS keep_confidential,
                latitude,
                longitude,
                location_text,
                observed_at,
                authorities_notified,
                authorities_notified_detail,
                is_sos,
                assigned_response_unit,
                dispatch_update,
                reported_at,
                updated_at
            FROM public.incidents;
        $v$;
        GRANT SELECT ON public.public_incidents_view TO anon, authenticated;
    END IF;
END $$;

-- ── 6. Enable RLS & Define Granular Policies on Every Table in public ───────

-- 6a. user_profiles
ALTER TABLE public.user_profiles ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS user_profiles_select_own_or_admin ON public.user_profiles;
CREATE POLICY user_profiles_select_own_or_admin ON public.user_profiles
    FOR SELECT
    USING (auth.uid() = id OR public.is_admin_or_mayor());

DROP POLICY IF EXISTS user_profiles_insert_own ON public.user_profiles;
CREATE POLICY user_profiles_insert_own ON public.user_profiles
    FOR INSERT
    WITH CHECK (auth.uid() = id AND role = 'CITIZEN');

DROP POLICY IF EXISTS user_profiles_update_own_or_admin ON public.user_profiles;
CREATE POLICY user_profiles_update_own_or_admin ON public.user_profiles
    FOR UPDATE
    USING (auth.uid() = id OR public.is_admin())
    WITH CHECK (
        public.is_admin()
        OR (
            auth.uid() = id
            AND role = (SELECT up.role FROM public.user_profiles up WHERE up.id = auth.uid())
        )
    );

-- 6b. family_members
ALTER TABLE public.family_members ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS family_members_select_own_or_admin ON public.family_members;
CREATE POLICY family_members_select_own_or_admin ON public.family_members
    FOR SELECT
    USING (auth.uid() = user_id OR public.is_admin_or_mayor());

DROP POLICY IF EXISTS family_members_insert_own_or_admin ON public.family_members;
CREATE POLICY family_members_insert_own_or_admin ON public.family_members
    FOR INSERT
    WITH CHECK (auth.uid() = user_id OR public.is_admin());

DROP POLICY IF EXISTS family_members_update_own_or_admin ON public.family_members;
CREATE POLICY family_members_update_own_or_admin ON public.family_members
    FOR UPDATE
    USING (auth.uid() = user_id OR public.is_admin())
    WITH CHECK (auth.uid() = user_id OR public.is_admin());

DROP POLICY IF EXISTS family_members_delete_own_or_admin ON public.family_members;
CREATE POLICY family_members_delete_own_or_admin ON public.family_members
    FOR DELETE
    USING (auth.uid() = user_id OR public.is_admin());

-- 6c. relief_requests & incidents (owner + admin access; public reads use sanitized views/endpoints)
DO $$
BEGIN
    IF to_regclass('public.relief_requests') IS NOT NULL THEN
        ALTER TABLE public.relief_requests ENABLE ROW LEVEL SECURITY;

        DROP POLICY IF EXISTS relief_requests_select_own_or_admin ON public.relief_requests;
        CREATE POLICY relief_requests_select_own_or_admin ON public.relief_requests
            FOR SELECT
            USING (auth.uid() = user_id OR public.is_admin_or_mayor());

        DROP POLICY IF EXISTS relief_requests_insert_own_or_admin ON public.relief_requests;
        CREATE POLICY relief_requests_insert_own_or_admin ON public.relief_requests
            FOR INSERT
            WITH CHECK (auth.uid() = user_id OR public.is_admin());

        DROP POLICY IF EXISTS relief_requests_update_admin_only ON public.relief_requests;
        CREATE POLICY relief_requests_update_admin_only ON public.relief_requests
            FOR UPDATE
            USING (public.is_admin())
            WITH CHECK (public.is_admin());

        DROP POLICY IF EXISTS relief_requests_delete_admin_only ON public.relief_requests;
        CREATE POLICY relief_requests_delete_admin_only ON public.relief_requests
            FOR DELETE
            USING (public.is_admin());
    END IF;

    IF to_regclass('public.incidents') IS NOT NULL THEN
        ALTER TABLE public.incidents ENABLE ROW LEVEL SECURITY;

        DROP POLICY IF EXISTS incidents_select_own_or_admin ON public.incidents;
        CREATE POLICY incidents_select_own_or_admin ON public.incidents
            FOR SELECT
            USING (auth.uid() = user_id OR public.is_admin_or_mayor());

        DROP POLICY IF EXISTS incidents_insert_own_or_admin ON public.incidents;
        CREATE POLICY incidents_insert_own_or_admin ON public.incidents
            FOR INSERT
            WITH CHECK (auth.uid() = user_id OR public.is_admin());

        DROP POLICY IF EXISTS incidents_update_admin_only ON public.incidents;
        CREATE POLICY incidents_update_admin_only ON public.incidents
            FOR UPDATE
            USING (public.is_admin())
            WITH CHECK (public.is_admin());

        DROP POLICY IF EXISTS incidents_delete_admin_only ON public.incidents;
        CREATE POLICY incidents_delete_admin_only ON public.incidents
            FOR DELETE
            USING (public.is_admin());
    END IF;
END $$;

-- 6d. Incident child tables (inherit owner/admin access via parent incident)
DO $$
DECLARE
    child_tbl TEXT;
BEGIN
    FOREACH child_tbl IN ARRAY ARRAY['incident_hazard_tags', 'incident_evidence', 'incident_timeline']
    LOOP
        IF to_regclass('public.' || child_tbl) IS NOT NULL THEN
            EXECUTE format('ALTER TABLE public.%I ENABLE ROW LEVEL SECURITY', child_tbl);

            EXECUTE format('DROP POLICY IF EXISTS %I ON public.%I', child_tbl || '_select_own_or_admin', child_tbl);
            EXECUTE format($p$
                CREATE POLICY %I ON public.%I
                FOR SELECT
                USING (
                    public.is_admin_or_mayor()
                    OR EXISTS (
                        SELECT 1 FROM public.incidents inc
                        WHERE inc.id = incident_id AND inc.user_id = auth.uid()
                    )
                )
            $p$, child_tbl || '_select_own_or_admin', child_tbl);

            EXECUTE format('DROP POLICY IF EXISTS %I ON public.%I', child_tbl || '_insert_own_or_admin', child_tbl);
            EXECUTE format($p$
                CREATE POLICY %I ON public.%I
                FOR INSERT
                WITH CHECK (
                    public.is_admin()
                    OR EXISTS (
                        SELECT 1 FROM public.incidents inc
                        WHERE inc.id = incident_id AND inc.user_id = auth.uid()
                    )
                )
            $p$, child_tbl || '_insert_own_or_admin', child_tbl);

            EXECUTE format('DROP POLICY IF EXISTS %I ON public.%I', child_tbl || '_modify_admin_only', child_tbl);
            EXECUTE format($p$
                CREATE POLICY %I ON public.%I
                FOR UPDATE
                USING (public.is_admin())
                WITH CHECK (public.is_admin())
            $p$, child_tbl || '_modify_admin_only', child_tbl);

            EXECUTE format('DROP POLICY IF EXISTS %I ON public.%I', child_tbl || '_delete_admin_only', child_tbl);
            EXECUTE format($p$
                CREATE POLICY %I ON public.%I
                FOR DELETE
                USING (public.is_admin())
            $p$, child_tbl || '_delete_admin_only', child_tbl);
        END IF;
    END LOOP;
END $$;

-- 6e. Inventory & Relief Distribution tables
-- Public/Citizen read-only where needed for counts; ADMIN-only for all mutations.
-- stock_transactions is ADMIN-only for all operations including SELECT.
DO $$
DECLARE
    tbl TEXT;
BEGIN
    FOREACH tbl IN ARRAY ARRAY[
        'inventory_items',
        'bundles',
        'bundle_items',
        'relief_distributions',
        'relief_batches'
    ]
    LOOP
        IF to_regclass('public.' || tbl) IS NOT NULL THEN
            EXECUTE format('ALTER TABLE public.%I ENABLE ROW LEVEL SECURITY', tbl);

            EXECUTE format('DROP POLICY IF EXISTS %I ON public.%I', tbl || '_public_read', tbl);
            EXECUTE format('CREATE POLICY %I ON public.%I FOR SELECT USING (true)', tbl || '_public_read', tbl);

            EXECUTE format('DROP POLICY IF EXISTS %I ON public.%I', tbl || '_admin_insert', tbl);
            EXECUTE format('CREATE POLICY %I ON public.%I FOR INSERT WITH CHECK (public.is_admin())', tbl || '_admin_insert', tbl);

            EXECUTE format('DROP POLICY IF EXISTS %I ON public.%I', tbl || '_admin_update', tbl);
            EXECUTE format('CREATE POLICY %I ON public.%I FOR UPDATE USING (public.is_admin()) WITH CHECK (public.is_admin())', tbl || '_admin_update', tbl);

            EXECUTE format('DROP POLICY IF EXISTS %I ON public.%I', tbl || '_admin_delete', tbl);
            EXECUTE format('CREATE POLICY %I ON public.%I FOR DELETE USING (public.is_admin())', tbl || '_admin_delete', tbl);
        END IF;
    END LOOP;

    IF to_regclass('public.stock_transactions') IS NOT NULL THEN
        ALTER TABLE public.stock_transactions ENABLE ROW LEVEL SECURITY;

        DROP POLICY IF EXISTS stock_transactions_admin_select ON public.stock_transactions;
        CREATE POLICY stock_transactions_admin_select ON public.stock_transactions
            FOR SELECT USING (public.is_admin_or_mayor());

        DROP POLICY IF EXISTS stock_transactions_admin_insert ON public.stock_transactions;
        CREATE POLICY stock_transactions_admin_insert ON public.stock_transactions
            FOR INSERT WITH CHECK (public.is_admin());

        DROP POLICY IF EXISTS stock_transactions_admin_update ON public.stock_transactions;
        CREATE POLICY stock_transactions_admin_update ON public.stock_transactions
            FOR UPDATE USING (public.is_admin()) WITH CHECK (public.is_admin());

        DROP POLICY IF EXISTS stock_transactions_admin_delete ON public.stock_transactions;
        CREATE POLICY stock_transactions_admin_delete ON public.stock_transactions
            FOR DELETE USING (public.is_admin());
    END IF;
END $$;

-- 6f. Demographics, Hazard Map, Evacuation, Sponsors & Preparedness Reference Tables
-- Public/Authenticated SELECT; ADMIN-only INSERT / UPDATE / DELETE.
DO $$
DECLARE
    tbl TEXT;
BEGIN
    FOREACH tbl IN ARRAY ARRAY[
        'barangay_demographics',
        'evacuation_centers',
        'hazard_zones',
        'hazard_map_zones',
        'hazard_map_landmarks',
        'barangay_boundaries',
        'disaster_records',
        'sponsors',
        'donation_items',
        'disaster_information',
        'educational_facts',
        'educational_resources',
        'preparedness_guides',
        'first_aid_procedures',
        'first_aid_step_items',
        'first_aid_do_items',
        'first_aid_dont_items',
        'go_bag_items'
    ]
    LOOP
        IF to_regclass('public.' || tbl) IS NOT NULL THEN
            EXECUTE format('ALTER TABLE public.%I ENABLE ROW LEVEL SECURITY', tbl);

            EXECUTE format('DROP POLICY IF EXISTS %I ON public.%I', tbl || '_public_read', tbl);
            EXECUTE format('CREATE POLICY %I ON public.%I FOR SELECT USING (true)', tbl || '_public_read', tbl);

            EXECUTE format('DROP POLICY IF EXISTS %I ON public.%I', tbl || '_admin_insert', tbl);
            EXECUTE format('CREATE POLICY %I ON public.%I FOR INSERT WITH CHECK (public.is_admin())', tbl || '_admin_insert', tbl);

            EXECUTE format('DROP POLICY IF EXISTS %I ON public.%I', tbl || '_admin_update', tbl);
            EXECUTE format('CREATE POLICY %I ON public.%I FOR UPDATE USING (public.is_admin()) WITH CHECK (public.is_admin())', tbl || '_admin_update', tbl);

            EXECUTE format('DROP POLICY IF EXISTS %I ON public.%I', tbl || '_admin_delete', tbl);
            EXECUTE format('CREATE POLICY %I ON public.%I FOR DELETE USING (public.is_admin())', tbl || '_admin_delete', tbl);
        END IF;
    END LOOP;
END $$;

-- ── 7. Catch-All Safety Net: Ensure RLS Is Enabled on Every public Table ───
DO $$
DECLARE
    rec RECORD;
BEGIN
    FOR rec IN
        SELECT tablename
        FROM pg_tables
        WHERE schemaname = 'public'
    LOOP
        EXECUTE format('ALTER TABLE public.%I ENABLE ROW LEVEL SECURITY', rec.tablename);
    END LOOP;
END $$;
