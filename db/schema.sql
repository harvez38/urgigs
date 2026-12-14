-- UrGigs database schema, copied from the Floot database on Dec 14, 2026.
-- Run it inside the schema the app uses (search_path), e.g. the "urgigs" schema on Supabase.

CREATE TYPE account_type AS ENUM ('business', 'worker', 'admin');
CREATE TYPE availability AS ENUM ('full_time', 'part_time', 'flexible');
CREATE TYPE background_check_status AS ENUM ('unsubmitted', 'pending', 'passed', 'failed');
CREATE TYPE shift_status AS ENUM ('open', 'assigned', 'in_progress', 'completed', 'paid', 'cancelled', 'disputed');
CREATE TYPE user_role AS ENUM ('user', 'admin');

CREATE SEQUENCE IF NOT EXISTS business_profiles_id_seq;
CREATE SEQUENCE IF NOT EXISTS instant_payouts_id_seq;
CREATE SEQUENCE IF NOT EXISTS login_attempts_id_seq;
CREATE SEQUENCE IF NOT EXISTS notifications_id_seq;
CREATE SEQUENCE IF NOT EXISTS page_views_id_seq;
CREATE SEQUENCE IF NOT EXISTS password_reset_codes_id_seq;
CREATE SEQUENCE IF NOT EXISTS reviews_id_seq;
CREATE SEQUENCE IF NOT EXISTS shifts_id_seq;
CREATE SEQUENCE IF NOT EXISTS user_passwords_id_seq;
CREATE SEQUENCE IF NOT EXISTS users_id_seq;
CREATE SEQUENCE IF NOT EXISTS worker_licenses_id_seq;
CREATE SEQUENCE IF NOT EXISTS worker_profiles_id_seq;

CREATE TABLE users (
  id integer DEFAULT nextval('users_id_seq'::regclass) NOT NULL,
  email text NOT NULL,
  display_name text NOT NULL,
  avatar_url text,
  role user_role DEFAULT 'user'::user_role NOT NULL,
  created_at timestamp with time zone DEFAULT now(),
  updated_at timestamp with time zone DEFAULT now(),
  account_type account_type,
  phone text
);
CREATE TABLE business_profiles (
  id integer DEFAULT nextval('business_profiles_id_seq'::regclass) NOT NULL,
  user_id integer NOT NULL,
  company_name text NOT NULL,
  industry text DEFAULT ''::text NOT NULL,
  description text DEFAULT ''::text NOT NULL,
  address text DEFAULT ''::text NOT NULL,
  city text DEFAULT ''::text NOT NULL,
  state text DEFAULT ''::text NOT NULL,
  zip_code text DEFAULT ''::text NOT NULL,
  verified boolean DEFAULT false NOT NULL,
  payment_method_token text,
  payment_last_four text,
  created_at timestamp with time zone DEFAULT now() NOT NULL,
  stripe_customer_id text,
  payment_brand text,
  free_shifts integer DEFAULT 0 NOT NULL
);
CREATE TABLE disabled_categories (
  category text NOT NULL,
  updated_at timestamp with time zone DEFAULT now() NOT NULL
);
CREATE TABLE instant_payouts (
  id integer DEFAULT nextval('instant_payouts_id_seq'::regclass) NOT NULL,
  worker_id integer NOT NULL,
  amount double precision NOT NULL,
  fee double precision NOT NULL,
  payout_id text NOT NULL,
  created_at timestamp with time zone DEFAULT now() NOT NULL
);
CREATE TABLE login_attempts (
  id integer DEFAULT nextval('login_attempts_id_seq'::regclass) NOT NULL,
  email character varying(255) NOT NULL,
  attempted_at timestamp without time zone DEFAULT CURRENT_TIMESTAMP,
  success boolean DEFAULT false
);
CREATE TABLE notifications (
  id integer DEFAULT nextval('notifications_id_seq'::regclass) NOT NULL,
  recipient_id integer NOT NULL,
  message text NOT NULL,
  is_read boolean DEFAULT false NOT NULL,
  created_at timestamp with time zone DEFAULT now() NOT NULL
);
CREATE TABLE page_views (
  id bigint DEFAULT nextval('page_views_id_seq'::regclass) NOT NULL,
  visitor_id text NOT NULL,
  user_id integer,
  path text NOT NULL,
  referrer text,
  source text,
  device text DEFAULT 'desktop'::text NOT NULL,
  created_at timestamp with time zone DEFAULT now() NOT NULL
);
CREATE TABLE password_reset_codes (
  id integer DEFAULT nextval('password_reset_codes_id_seq'::regclass) NOT NULL,
  user_id integer NOT NULL,
  code_hash text NOT NULL,
  expires_at timestamp with time zone NOT NULL,
  attempts integer DEFAULT 0 NOT NULL,
  used_at timestamp with time zone,
  created_at timestamp with time zone DEFAULT now() NOT NULL
);
CREATE TABLE reviews (
  id integer DEFAULT nextval('reviews_id_seq'::regclass) NOT NULL,
  shift_id integer NOT NULL,
  reviewer_id integer NOT NULL,
  reviewee_id integer NOT NULL,
  rating_stars integer NOT NULL,
  feedback_text text DEFAULT ''::text NOT NULL,
  created_at timestamp with time zone DEFAULT now() NOT NULL
);
CREATE TABLE sessions (
  id text NOT NULL,
  user_id integer NOT NULL,
  created_at timestamp with time zone DEFAULT now(),
  last_accessed timestamp with time zone DEFAULT now(),
  expires_at timestamp with time zone NOT NULL
);
CREATE TABLE shifts (
  id integer DEFAULT nextval('shifts_id_seq'::regclass) NOT NULL,
  business_id integer NOT NULL,
  posted_by integer NOT NULL,
  worker_id integer,
  title text NOT NULL,
  description text NOT NULL,
  category text DEFAULT 'General'::text NOT NULL,
  hourly_rate double precision NOT NULL,
  start_time timestamp with time zone NOT NULL,
  end_time timestamp with time zone NOT NULL,
  location text DEFAULT ''::text NOT NULL,
  city text DEFAULT ''::text NOT NULL,
  state text DEFAULT ''::text NOT NULL,
  slots_total integer DEFAULT 1 NOT NULL,
  slots_filled integer DEFAULT 0 NOT NULL,
  status shift_status DEFAULT 'open'::shift_status NOT NULL,
  requirements text[] DEFAULT '{}'::text[] NOT NULL,
  check_in_time timestamp with time zone,
  check_out_time timestamp with time zone,
  actual_lat double precision,
  actual_lng double precision,
  payment_intent_id text,
  transfer_id text,
  created_at timestamp with time zone DEFAULT now() NOT NULL,
  updated_at timestamp with time zone DEFAULT now() NOT NULL,
  dispute_reason text,
  disputed_by integer,
  charge_id text,
  group_id text DEFAULT (gen_random_uuid())::text NOT NULL,
  cashed_out_at timestamp with time zone,
  hours_worked double precision,
  hours_paid double precision,
  pay_review_status text,
  pay_review_reason text,
  extra_charge_id text,
  extra_transfer_id text,
  fee_waived boolean DEFAULT false NOT NULL,
  fee_rate double precision DEFAULT 0.15 NOT NULL,
  fee_min double precision DEFAULT 3 NOT NULL
);
CREATE TABLE user_passwords (
  id integer DEFAULT nextval('user_passwords_id_seq'::regclass) NOT NULL,
  user_id integer NOT NULL,
  password_hash text NOT NULL,
  created_at timestamp with time zone DEFAULT now()
);
CREATE TABLE worker_licenses (
  id integer DEFAULT nextval('worker_licenses_id_seq'::regclass) NOT NULL,
  user_id integer NOT NULL,
  license_type text NOT NULL,
  license_number text NOT NULL,
  license_state text DEFAULT 'FL'::text NOT NULL,
  expires_on date NOT NULL,
  status text DEFAULT 'pending'::text NOT NULL,
  review_note text,
  reviewed_at timestamp with time zone,
  created_at timestamp with time zone DEFAULT now() NOT NULL
);
CREATE TABLE worker_profiles (
  id integer DEFAULT nextval('worker_profiles_id_seq'::regclass) NOT NULL,
  user_id integer NOT NULL,
  skills_tags text[] DEFAULT '{}'::text[] NOT NULL,
  hourly_rate_min double precision DEFAULT 18 NOT NULL,
  hourly_rate_max double precision DEFAULT 30 NOT NULL,
  availability availability DEFAULT 'flexible'::availability NOT NULL,
  experience_years integer DEFAULT 0 NOT NULL,
  bio text DEFAULT ''::text NOT NULL,
  payouts_active boolean DEFAULT false NOT NULL,
  payout_account_id text,
  is_verified boolean DEFAULT false NOT NULL,
  background_check_status background_check_status DEFAULT 'unsubmitted'::background_check_status NOT NULL,
  created_at timestamp with time zone DEFAULT now() NOT NULL
);

ALTER TABLE business_profiles ADD CONSTRAINT business_profiles_pkey PRIMARY KEY (id);
ALTER TABLE disabled_categories ADD CONSTRAINT disabled_categories_pkey PRIMARY KEY (category);
ALTER TABLE instant_payouts ADD CONSTRAINT instant_payouts_pkey PRIMARY KEY (id);
ALTER TABLE login_attempts ADD CONSTRAINT login_attempts_pkey PRIMARY KEY (id);
ALTER TABLE notifications ADD CONSTRAINT notifications_pkey PRIMARY KEY (id);
ALTER TABLE page_views ADD CONSTRAINT page_views_pkey PRIMARY KEY (id);
ALTER TABLE password_reset_codes ADD CONSTRAINT password_reset_codes_pkey PRIMARY KEY (id);
ALTER TABLE reviews ADD CONSTRAINT reviews_pkey PRIMARY KEY (id);
ALTER TABLE sessions ADD CONSTRAINT sessions_pkey PRIMARY KEY (id);
ALTER TABLE shifts ADD CONSTRAINT shifts_pkey PRIMARY KEY (id);
ALTER TABLE user_passwords ADD CONSTRAINT user_passwords_pkey PRIMARY KEY (id);
ALTER TABLE users ADD CONSTRAINT users_pkey PRIMARY KEY (id);
ALTER TABLE worker_licenses ADD CONSTRAINT worker_licenses_pkey PRIMARY KEY (id);
ALTER TABLE worker_profiles ADD CONSTRAINT worker_profiles_pkey PRIMARY KEY (id);

ALTER TABLE business_profiles ADD CONSTRAINT business_profiles_free_shifts_check CHECK ((free_shifts >= 0));
ALTER TABLE business_profiles ADD CONSTRAINT business_profiles_user_id_key UNIQUE (user_id);
ALTER TABLE reviews ADD CONSTRAINT reviews_check CHECK ((reviewer_id <> reviewee_id));
ALTER TABLE reviews ADD CONSTRAINT reviews_rating_stars_check CHECK (((rating_stars >= 1) AND (rating_stars <= 5)));
ALTER TABLE reviews ADD CONSTRAINT reviews_shift_id_reviewer_id_key UNIQUE (shift_id, reviewer_id);
ALTER TABLE shifts ADD CONSTRAINT shifts_check CHECK ((end_time > start_time));
ALTER TABLE shifts ADD CONSTRAINT shifts_hourly_rate_check CHECK ((hourly_rate > (0)::double precision));
ALTER TABLE shifts ADD CONSTRAINT shifts_pay_review_status_check CHECK ((pay_review_status = ANY (ARRAY['open'::text, 'paid_difference'::text, 'kept'::text])));
ALTER TABLE user_passwords ADD CONSTRAINT user_passwords_user_id_key UNIQUE (user_id);
ALTER TABLE users ADD CONSTRAINT users_email_key UNIQUE (email);
ALTER TABLE worker_licenses ADD CONSTRAINT worker_licenses_license_type_check CHECK ((license_type = ANY (ARRAY['cna'::text, 'lpn'::text, 'rn'::text, 'security_d'::text])));
ALTER TABLE worker_licenses ADD CONSTRAINT worker_licenses_status_check CHECK ((status = ANY (ARRAY['pending'::text, 'verified'::text, 'rejected'::text])));
ALTER TABLE worker_licenses ADD CONSTRAINT worker_licenses_user_id_license_type_key UNIQUE (user_id, license_type);
ALTER TABLE worker_profiles ADD CONSTRAINT worker_profiles_user_id_key UNIQUE (user_id);

CREATE INDEX idx_sessions_expires_at ON sessions USING btree (expires_at);
CREATE INDEX idx_sessions_user_id ON sessions USING btree (user_id);
CREATE INDEX idx_users_email ON users USING btree (email);
CREATE INDEX instant_payouts_worker_idx ON instant_payouts USING btree (worker_id);
CREATE INDEX login_attempts_cleanup_idx ON login_attempts USING btree (attempted_at) WHERE (attempted_at IS NOT NULL);
CREATE INDEX login_attempts_email_fail_idx ON login_attempts USING btree (lower((email)::text), attempted_at DESC) WHERE (success = false);
CREATE INDEX notifications_recipient_idx ON notifications USING btree (recipient_id, created_at DESC);
CREATE INDEX page_views_created_idx ON page_views USING btree (created_at);
CREATE INDEX page_views_visitor_idx ON page_views USING btree (visitor_id);
CREATE INDEX password_reset_codes_user_idx ON password_reset_codes USING btree (user_id, created_at DESC);
CREATE INDEX reviews_reviewee_idx ON reviews USING btree (reviewee_id);
CREATE INDEX shifts_group_id_idx ON shifts USING btree (group_id);
CREATE INDEX shifts_posted_by_idx ON shifts USING btree (posted_by);
CREATE INDEX shifts_status_idx ON shifts USING btree (status);
CREATE INDEX shifts_worker_id_idx ON shifts USING btree (worker_id);
CREATE INDEX worker_licenses_status_idx ON worker_licenses USING btree (status);

ALTER TABLE business_profiles ADD CONSTRAINT business_profiles_user_id_fkey FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE;
ALTER TABLE instant_payouts ADD CONSTRAINT instant_payouts_worker_id_fkey FOREIGN KEY (worker_id) REFERENCES users(id) ON DELETE CASCADE;
ALTER TABLE notifications ADD CONSTRAINT notifications_recipient_id_fkey FOREIGN KEY (recipient_id) REFERENCES users(id) ON DELETE CASCADE;
ALTER TABLE page_views ADD CONSTRAINT page_views_user_id_fkey FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE SET NULL;
ALTER TABLE password_reset_codes ADD CONSTRAINT password_reset_codes_user_id_fkey FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE;
ALTER TABLE reviews ADD CONSTRAINT reviews_reviewee_id_fkey FOREIGN KEY (reviewee_id) REFERENCES users(id) ON DELETE CASCADE;
ALTER TABLE reviews ADD CONSTRAINT reviews_reviewer_id_fkey FOREIGN KEY (reviewer_id) REFERENCES users(id) ON DELETE CASCADE;
ALTER TABLE reviews ADD CONSTRAINT reviews_shift_id_fkey FOREIGN KEY (shift_id) REFERENCES shifts(id) ON DELETE CASCADE;
ALTER TABLE sessions ADD CONSTRAINT sessions_user_id_fkey FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE;
ALTER TABLE shifts ADD CONSTRAINT shifts_business_id_fkey FOREIGN KEY (business_id) REFERENCES business_profiles(id) ON DELETE CASCADE;
ALTER TABLE shifts ADD CONSTRAINT shifts_disputed_by_fkey FOREIGN KEY (disputed_by) REFERENCES users(id) ON DELETE SET NULL;
ALTER TABLE shifts ADD CONSTRAINT shifts_posted_by_fkey FOREIGN KEY (posted_by) REFERENCES users(id) ON DELETE CASCADE;
ALTER TABLE shifts ADD CONSTRAINT shifts_worker_id_fkey FOREIGN KEY (worker_id) REFERENCES users(id) ON DELETE SET NULL;
ALTER TABLE user_passwords ADD CONSTRAINT user_passwords_user_id_fkey FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE;
ALTER TABLE worker_licenses ADD CONSTRAINT worker_licenses_user_id_fkey FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE;
ALTER TABLE worker_profiles ADD CONSTRAINT worker_profiles_user_id_fkey FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE;
