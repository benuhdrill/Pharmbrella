-- Pharmbrella initial schema + RLS

-- Enums
CREATE TYPE public.user_role AS ENUM ('rep', 'clinic_user');
CREATE TYPE public.clinic_status AS ENUM ('active', 'prospect', 'inactive');
CREATE TYPE public.order_status AS ENUM ('pending', 'fulfilled', 'cancelled');

-- Profiles (extends auth.users)
CREATE TABLE public.profiles (
  id uuid PRIMARY KEY REFERENCES auth.users (id) ON DELETE CASCADE,
  role public.user_role NOT NULL,
  full_name text,
  clinic_id uuid,
  created_at timestamptz NOT NULL DEFAULT now()
);

-- Clinics
CREATE TABLE public.clinics (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  address text,
  phone text,
  email text,
  status public.clinic_status NOT NULL DEFAULT 'prospect',
  rep_id uuid NOT NULL REFERENCES public.profiles (id) ON DELETE RESTRICT,
  notes text,
  created_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE public.profiles
  ADD CONSTRAINT profiles_clinic_id_fkey
  FOREIGN KEY (clinic_id) REFERENCES public.clinics (id) ON DELETE SET NULL;

-- Products
CREATE TABLE public.products (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  sku text NOT NULL,
  description text,
  price_cents integer NOT NULL CHECK (price_cents >= 0),
  category text,
  image_url text,
  rep_id uuid NOT NULL REFERENCES public.profiles (id) ON DELETE CASCADE,
  is_active boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (rep_id, sku)
);

-- Orders
CREATE TABLE public.orders (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  clinic_id uuid NOT NULL REFERENCES public.clinics (id) ON DELETE CASCADE,
  placed_at timestamptz NOT NULL DEFAULT now(),
  status public.order_status NOT NULL DEFAULT 'pending',
  total_cents integer NOT NULL CHECK (total_cents >= 0)
);

-- Order items
CREATE TABLE public.order_items (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  order_id uuid NOT NULL REFERENCES public.orders (id) ON DELETE CASCADE,
  product_id uuid NOT NULL REFERENCES public.products (id) ON DELETE RESTRICT,
  quantity integer NOT NULL CHECK (quantity > 0),
  unit_price_cents integer NOT NULL CHECK (unit_price_cents >= 0)
);

-- Clinic invites (token-based signup for clinic users)
CREATE TABLE public.clinic_invites (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  clinic_id uuid NOT NULL REFERENCES public.clinics (id) ON DELETE CASCADE,
  token text NOT NULL UNIQUE,
  created_by uuid NOT NULL REFERENCES public.profiles (id) ON DELETE CASCADE,
  expires_at timestamptz NOT NULL,
  used_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now()
);

-- Indexes
CREATE INDEX clinics_rep_id_idx ON public.clinics (rep_id);
CREATE INDEX clinics_status_idx ON public.clinics (status);
CREATE INDEX products_rep_id_idx ON public.products (rep_id);
CREATE INDEX orders_clinic_id_idx ON public.orders (clinic_id);
CREATE INDEX order_items_order_id_idx ON public.order_items (order_id);
CREATE INDEX profiles_clinic_id_idx ON public.profiles (clinic_id);
CREATE INDEX clinic_invites_token_idx ON public.clinic_invites (token);

-- Helper: current user's role
CREATE OR REPLACE FUNCTION public.current_user_role()
RETURNS public.user_role
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT role FROM public.profiles WHERE id = auth.uid();
$$;

-- Helper: clinic user's clinic_id
CREATE OR REPLACE FUNCTION public.current_user_clinic_id()
RETURNS uuid
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT clinic_id FROM public.profiles WHERE id = auth.uid();
$$;

-- Helper: rep_id for clinic user's clinic
CREATE OR REPLACE FUNCTION public.clinic_rep_id(p_clinic_id uuid)
RETURNS uuid
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT rep_id FROM public.clinics WHERE id = p_clinic_id;
$$;

-- Auto-create profile on signup (metadata.role required)
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  user_role public.user_role;
  user_name text;
  invite_token text;
  invite_row public.clinic_invites%ROWTYPE;
BEGIN
  user_role := COALESCE(
    (NEW.raw_user_meta_data->>'role')::public.user_role,
    'rep'
  );
  user_name := NEW.raw_user_meta_data->>'full_name';
  invite_token := NEW.raw_user_meta_data->>'invite_token';

  IF user_role = 'clinic_user' THEN
    IF invite_token IS NULL THEN
      RAISE EXCEPTION 'Clinic users must sign up with a valid invite token';
    END IF;

    SELECT * INTO invite_row
    FROM public.clinic_invites
    WHERE token = invite_token
      AND used_at IS NULL
      AND expires_at > now();

    IF invite_row.id IS NULL THEN
      RAISE EXCEPTION 'Invalid or expired invite token';
    END IF;

    INSERT INTO public.profiles (id, role, full_name, clinic_id)
    VALUES (NEW.id, 'clinic_user', user_name, invite_row.clinic_id);

    UPDATE public.clinic_invites
    SET used_at = now()
    WHERE id = invite_row.id;
  ELSE
    INSERT INTO public.profiles (id, role, full_name)
    VALUES (NEW.id, 'rep', user_name);
  END IF;

  RETURN NEW;
END;
$$;

CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW
  EXECUTE FUNCTION public.handle_new_user();

-- RLS
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.clinics ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.products ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.orders ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.order_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.clinic_invites ENABLE ROW LEVEL SECURITY;

-- Profiles policies
CREATE POLICY "Users can read own profile"
  ON public.profiles FOR SELECT
  USING (id = auth.uid());

CREATE POLICY "Users can update own profile"
  ON public.profiles FOR UPDATE
  USING (id = auth.uid())
  WITH CHECK (id = auth.uid());

-- Clinics policies
CREATE POLICY "Reps manage own clinics"
  ON public.clinics FOR ALL
  USING (
    public.current_user_role() = 'rep'
    AND rep_id = auth.uid()
  )
  WITH CHECK (
    public.current_user_role() = 'rep'
    AND rep_id = auth.uid()
  );

CREATE POLICY "Clinic users read own clinic"
  ON public.clinics FOR SELECT
  USING (
    public.current_user_role() = 'clinic_user'
    AND id = public.current_user_clinic_id()
  );

-- Products policies
CREATE POLICY "Reps manage own products"
  ON public.products FOR ALL
  USING (
    public.current_user_role() = 'rep'
    AND rep_id = auth.uid()
  )
  WITH CHECK (
    public.current_user_role() = 'rep'
    AND rep_id = auth.uid()
  );

CREATE POLICY "Clinic users read rep products"
  ON public.products FOR SELECT
  USING (
    public.current_user_role() = 'clinic_user'
    AND rep_id = public.clinic_rep_id(public.current_user_clinic_id())
    AND is_active = true
  );

-- Orders policies
CREATE POLICY "Reps read orders for own clinics"
  ON public.orders FOR SELECT
  USING (
    public.current_user_role() = 'rep'
    AND clinic_id IN (
      SELECT id FROM public.clinics WHERE rep_id = auth.uid()
    )
  );

CREATE POLICY "Reps manage orders for own clinics"
  ON public.orders FOR INSERT
  WITH CHECK (
    public.current_user_role() = 'rep'
    AND clinic_id IN (
      SELECT id FROM public.clinics WHERE rep_id = auth.uid()
    )
  );

CREATE POLICY "Reps update orders for own clinics"
  ON public.orders FOR UPDATE
  USING (
    public.current_user_role() = 'rep'
    AND clinic_id IN (
      SELECT id FROM public.clinics WHERE rep_id = auth.uid()
    )
  );

CREATE POLICY "Clinic users read own orders"
  ON public.orders FOR SELECT
  USING (
    public.current_user_role() = 'clinic_user'
    AND clinic_id = public.current_user_clinic_id()
  );

-- Order items policies
CREATE POLICY "Reps read order items for own clinics"
  ON public.order_items FOR SELECT
  USING (
    public.current_user_role() = 'rep'
    AND order_id IN (
      SELECT o.id FROM public.orders o
      JOIN public.clinics c ON c.id = o.clinic_id
      WHERE c.rep_id = auth.uid()
    )
  );

CREATE POLICY "Reps manage order items"
  ON public.order_items FOR ALL
  USING (
    public.current_user_role() = 'rep'
    AND order_id IN (
      SELECT o.id FROM public.orders o
      JOIN public.clinics c ON c.id = o.clinic_id
      WHERE c.rep_id = auth.uid()
    )
  )
  WITH CHECK (
    public.current_user_role() = 'rep'
    AND order_id IN (
      SELECT o.id FROM public.orders o
      JOIN public.clinics c ON c.id = o.clinic_id
      WHERE c.rep_id = auth.uid()
    )
  );

CREATE POLICY "Clinic users read own order items"
  ON public.order_items FOR SELECT
  USING (
    public.current_user_role() = 'clinic_user'
    AND order_id IN (
      SELECT id FROM public.orders
      WHERE clinic_id = public.current_user_clinic_id()
    )
  );

-- Clinic invites policies
CREATE POLICY "Reps manage invites for own clinics"
  ON public.clinic_invites FOR ALL
  USING (
    public.current_user_role() = 'rep'
    AND created_by = auth.uid()
    AND clinic_id IN (
      SELECT id FROM public.clinics WHERE rep_id = auth.uid()
    )
  )
  WITH CHECK (
    public.current_user_role() = 'rep'
    AND created_by = auth.uid()
    AND clinic_id IN (
      SELECT id FROM public.clinics WHERE rep_id = auth.uid()
    )
  );

-- Allow anonymous read of valid invite by token (for signup validation)
CREATE POLICY "Anyone can validate invite token"
  ON public.clinic_invites FOR SELECT
  USING (used_at IS NULL AND expires_at > now());
