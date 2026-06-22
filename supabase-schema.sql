-- Run this in your Supabase SQL Editor

create table profiles (
  id uuid references auth.users on delete cascade primary key,
  email text unique not null,
  full_name text,
  role text check (role in ('admin', 'student', 'recruiter')) default 'student',
  created_at timestamptz default now()
);

create table students (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references profiles(id) on delete cascade unique,
  roll_number text unique not null,
  department text not null,
  batch integer not null,
  cgpa numeric(4,2),
  resume_url text,
  skills text[],
  phone text,
  is_placed boolean default false,
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

create table companies (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  industry text,
  website text,
  description text,
  logo_url text,
  created_by uuid references profiles(id),
  created_at timestamptz default now()
);

create table drives (
  id uuid primary key default gen_random_uuid(),
  company_id uuid references companies(id) on delete cascade,
  title text not null,
  description text,
  role text not null,
  package_lpa numeric(5,2),
  eligibility_cgpa numeric(4,2) default 0,
  eligible_departments text[],
  drive_date date,
  last_date_to_apply date,
  status text check (status in ('upcoming', 'ongoing', 'completed', 'cancelled')) default 'upcoming',
  slots integer,
  created_by uuid references profiles(id),
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

create table applications (
  id uuid primary key default gen_random_uuid(),
  drive_id uuid references drives(id) on delete cascade,
  student_id uuid references students(id) on delete cascade,
  status text check (status in ('applied', 'shortlisted', 'interview', 'selected', 'rejected')) default 'applied',
  applied_at timestamptz default now(),
  updated_at timestamptz default now(),
  notes text,
  unique(drive_id, student_id)
);

-- Enable Row Level Security
alter table profiles enable row level security;
alter table students enable row level security;
alter table companies enable row level security;
alter table drives enable row level security;
alter table applications enable row level security;

-- Profiles policies
create policy "Users can view own profile" on profiles for select using (auth.uid() = id);
create policy "Users can update own profile" on profiles for update using (auth.uid() = id);
create policy "Admins can view all profiles" on profiles for select using (
  exists (select 1 from profiles where id = auth.uid() and role = 'admin')
);

-- Students policies
create policy "Admins can do all on students" on students for all using (
  exists (select 1 from profiles where id = auth.uid() and role = 'admin')
);
create policy "Students can view own record" on students for select using (user_id = auth.uid());
create policy "Students can update own record" on students for update using (user_id = auth.uid());
create policy "All authenticated can view students" on students for select using (auth.role() = 'authenticated');

-- Companies policies
create policy "Admins can manage companies" on companies for all using (
  exists (select 1 from profiles where id = auth.uid() and role = 'admin')
);
create policy "All authenticated can view companies" on companies for select using (auth.role() = 'authenticated');

-- Drives policies
create policy "Admins can manage drives" on drives for all using (
  exists (select 1 from profiles where id = auth.uid() and role = 'admin')
);
create policy "All authenticated can view drives" on drives for select using (auth.role() = 'authenticated');

-- Applications policies
create policy "Admins can manage all applications" on applications for all using (
  exists (select 1 from profiles where id = auth.uid() and role = 'admin')
);
create policy "Students can view own applications" on applications for select using (
  exists (select 1 from students where id = student_id and user_id = auth.uid())
);
create policy "Students can apply" on applications for insert with check (
  exists (select 1 from students where id = student_id and user_id = auth.uid())
);

-- Function to auto-create profile on signup
create or replace function handle_new_user()
returns trigger as $$
begin
  insert into profiles (id, email, full_name, role)
  values (new.id, new.email, new.raw_user_meta_data->>'full_name', coalesce(new.raw_user_meta_data->>'role', 'student'));
  return new;
end;
$$ language plpgsql security definer;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure handle_new_user();

-- Indexes
create index idx_students_department on students(department);
create index idx_students_batch on students(batch);
create index idx_applications_drive on applications(drive_id);
create index idx_applications_student on applications(student_id);
create index idx_drives_status on drives(status);
create index idx_drives_company on drives(company_id);
