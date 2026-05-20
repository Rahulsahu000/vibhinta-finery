-- ============================================================
--  VIBHINTA FINERY — Admin Account Setup
--  Migration: 20260520000004_admin_account.sql
--
--  Run this in Supabase SQL Editor AFTER migration 000003.
--  https://supabase.com/dashboard/project/ydwmhvqdsmipkocvjfit/sql/new
--
--  This creates the dedicated admin account:
--    Email:    admin@vibhintafinery.com
--    Password: VibhintaAdmin@2026!
-- ============================================================

-- Step 1: Create the admin user in auth.users
-- (This uses Supabase's internal auth schema — only works in SQL Editor)
DO $$
DECLARE
  v_admin_id uuid := gen_random_uuid();
  v_existing_id uuid;
BEGIN
  -- Check if admin already exists
  SELECT id INTO v_existing_id
  FROM auth.users
  WHERE email = 'admin@vibhintafinery.com';

  IF v_existing_id IS NULL THEN
    -- Create the auth user
    INSERT INTO auth.users (
      instance_id,
      id,
      aud,
      role,
      email,
      encrypted_password,
      email_confirmed_at,
      recovery_sent_at,
      last_sign_in_at,
      raw_app_meta_data,
      raw_user_meta_data,
      created_at,
      updated_at,
      confirmation_token,
      email_change,
      email_change_token_new,
      recovery_token
    ) VALUES (
      '00000000-0000-0000-0000-000000000000',
      v_admin_id,
      'authenticated',
      'authenticated',
      'admin@vibhintafinery.com',
      crypt('VibhintaAdmin@2026!', gen_salt('bf')),
      now(),
      now(),
      now(),
      '{"provider":"email","providers":["email"]}',
      '{"full_name":"Vibhinta Admin","is_admin":true}',
      now(),
      now(),
      '',
      '',
      '',
      ''
    );

    -- Create the identity record
    INSERT INTO auth.identities (
      id,
      user_id,
      identity_data,
      provider,
      last_sign_in_at,
      created_at,
      updated_at,
      provider_id
    ) VALUES (
      v_admin_id,
      v_admin_id,
      format('{"sub":"%s","email":"admin@vibhintafinery.com"}', v_admin_id)::jsonb,
      'email',
      now(),
      now(),
      now(),
      'admin@vibhintafinery.com'
    );

    -- Create the profile and mark as admin
    INSERT INTO public.profiles (id, name, is_admin)
    VALUES (v_admin_id, 'Vibhinta Admin', true)
    ON CONFLICT (id) DO UPDATE SET is_admin = true, name = 'Vibhinta Admin';

    RAISE NOTICE 'Admin account created: admin@vibhintafinery.com';
  ELSE
    -- Already exists — just ensure admin flag is set
    UPDATE public.profiles
    SET is_admin = true, name = 'Vibhinta Admin'
    WHERE id = v_existing_id;

    RAISE NOTICE 'Admin already exists — is_admin flag updated for id: %', v_existing_id;
  END IF;
END $$;

-- Step 2: Verify (run after the block above)
-- SELECT u.email, p.name, p.is_admin
-- FROM auth.users u
-- JOIN public.profiles p ON p.id = u.id
-- WHERE u.email = 'admin@vibhintafinery.com';
