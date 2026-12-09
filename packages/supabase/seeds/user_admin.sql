DO $$
DECLARE
  v_auth_id UUID := '4f2dbe40-2841-44bd-b730-0479364b1049'::uuid;
BEGIN
  -- 1. Primero el registro en public.usuarios (el hook lo exige si pasa por Auth)
  INSERT INTO public.usuarios (nombre, apellido, email, rol, estado)
  VALUES ('Administrador', 'Principal', 'admin@admin.com', 'admin', 'activo')
  ON CONFLICT (email) DO NOTHING;

  -- 2. Luego el usuario en Auth (el trigger on_auth_user_created vincula auth_user_id)
  IF NOT EXISTS (SELECT 1 FROM auth.users WHERE email = 'admin@admin.com') THEN
    INSERT INTO auth.users (
      instance_id, id, aud, role, email, encrypted_password,
      email_confirmed_at, raw_app_meta_data, raw_user_meta_data,
      created_at, updated_at,
      confirmation_token, recovery_token, email_change_token_new,
      email_change, email_change_token_current, phone_change,
      phone_change_token, reauthentication_token
    ) VALUES (
      '00000000-0000-0000-0000-000000000000',
      v_auth_id,
      'authenticated',
      'authenticated',
      'admin@admin.com',
      crypt('Admin1234', gen_salt('bf')),
      NOW(),
      '{"provider":"email","providers":["email"]}',
      '{"nombre":"Administrador","apellido":"Principal"}',
      NOW(),
      NOW(),
      '', '', '', '', '', '', '', ''
    );
  END IF;
END $$;