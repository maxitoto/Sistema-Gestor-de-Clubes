-- ============================================================
-- 01_usuarios.sql — Dominio de usuarios, Auth hooks y RLS
-- ============================================================

-- 1. Tipos y tablas
CREATE TYPE public.rol_usuario AS ENUM ('admin', 'responsable');

CREATE TABLE public.usuarios (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  auth_user_id UUID UNIQUE REFERENCES auth.users(id) ON DELETE SET NULL,
  nombre VARCHAR(100) NOT NULL CHECK (btrim(nombre) <> ''),
  apellido VARCHAR(100) NOT NULL CHECK (btrim(apellido) <> ''),
  email VARCHAR(255) NOT NULL UNIQUE CHECK (email = lower(btrim(email))),
  rol public.rol_usuario NOT NULL DEFAULT 'responsable',
  estado public.estado_basico NOT NULL DEFAULT 'activo',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 2. Funciones internas y Auth Hooks
CREATE OR REPLACE FUNCTION private.get_my_role()
RETURNS public.rol_usuario
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = ''
AS $$
  SELECT rol
  FROM public.usuarios
  WHERE auth_user_id = (SELECT auth.uid())
    AND estado = 'activo';
$$;

REVOKE ALL ON FUNCTION private.get_my_role() FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION private.get_my_role() TO authenticated, service_role;

-- Auth Hook oficial: solo permite crear cuenta en Auth si el email fue dado de alta por un admin
CREATE OR REPLACE FUNCTION public.hook_before_user_created(event jsonb)
RETURNS jsonb
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
SET search_path = ''
AS $$
DECLARE
  v_email text;
BEGIN
  v_email := lower(btrim(COALESCE(event->'user'->>'email', '')));

  IF v_email = '' OR NOT EXISTS (
    SELECT 1
    FROM public.usuarios
    WHERE email = v_email
      AND estado = 'activo'
  ) THEN
    RETURN jsonb_build_object(
      'error', jsonb_build_object(
        'http_code', 403,
        'message', 'Este correo no está habilitado para acceder al sistema.'
      )
    );
  END IF;

  RETURN '{}'::jsonb;
END;
$$;

REVOKE ALL ON FUNCTION public.hook_before_user_created(jsonb) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.hook_before_user_created(jsonb) TO supabase_auth_admin;

-- 3. Triggers
CREATE TRIGGER update_usuarios_modtime
  BEFORE UPDATE ON public.usuarios
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

CREATE OR REPLACE FUNCTION public.handle_auth_user_created()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
BEGIN
  UPDATE public.usuarios
  SET auth_user_id = NEW.id
  WHERE email = lower(btrim(NEW.email))
    AND auth_user_id IS NULL;

  RETURN NEW;
END;
$$;

REVOKE ALL ON FUNCTION public.handle_auth_user_created() FROM PUBLIC, anon, authenticated, service_role;

DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_auth_user_created();

CREATE OR REPLACE FUNCTION public.handle_auth_user_email_updated()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
BEGIN
  UPDATE public.usuarios
  SET email = lower(btrim(NEW.email))
  WHERE auth_user_id = NEW.id;

  RETURN NEW;
END;
$$;

REVOKE ALL ON FUNCTION public.handle_auth_user_email_updated() FROM PUBLIC, anon, authenticated, service_role;

DROP TRIGGER IF EXISTS on_auth_user_email_updated ON auth.users;
CREATE TRIGGER on_auth_user_email_updated
  AFTER UPDATE OF email ON auth.users
  FOR EACH ROW
  WHEN (OLD.email IS DISTINCT FROM NEW.email)
  EXECUTE FUNCTION public.handle_auth_user_email_updated();

-- 4. Permisos y RLS
ALTER TABLE public.usuarios ENABLE ROW LEVEL SECURITY;

REVOKE ALL ON public.usuarios FROM PUBLIC, anon, authenticated;
GRANT SELECT ON public.usuarios TO authenticated;
GRANT INSERT (nombre, apellido, email, rol) ON public.usuarios TO authenticated;
GRANT UPDATE (nombre, apellido, rol, estado) ON public.usuarios TO authenticated;
GRANT ALL ON public.usuarios TO service_role;

CREATE POLICY usuarios_select_own_or_admin
  ON public.usuarios
  FOR SELECT
  TO authenticated
  USING (
    (auth_user_id = (SELECT auth.uid()) AND estado = 'activo')
    OR private.get_my_role() = 'admin'
  );

CREATE POLICY usuarios_insert_admin
  ON public.usuarios
  FOR INSERT
  TO authenticated
  WITH CHECK (private.get_my_role() = 'admin');

CREATE POLICY usuarios_update_admin_others
  ON public.usuarios
  FOR UPDATE
  TO authenticated
  USING (
    private.get_my_role() = 'admin'
    AND auth_user_id IS DISTINCT FROM (SELECT auth.uid())
  )
  WITH CHECK (
    private.get_my_role() = 'admin'
    AND auth_user_id IS DISTINCT FROM (SELECT auth.uid())
  );

CREATE POLICY usuarios_update_own
  ON public.usuarios
  FOR UPDATE
  TO authenticated
  USING (
    auth_user_id = (SELECT auth.uid())
    AND estado = 'activo'
  )
  WITH CHECK (
    auth_user_id = (SELECT auth.uid())
    AND estado = 'activo'
    AND rol = private.get_my_role()
  );