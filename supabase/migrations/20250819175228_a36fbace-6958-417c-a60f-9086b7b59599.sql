-- Enable auth schema and create profiles table
create table public.profiles (
  id uuid not null references auth.users on delete cascade,
  email text,
  full_name text,
  avatar_url text,
  created_at timestamp with time zone default now(),
  updated_at timestamp with time zone default now(),
  
  primary key (id)
);

-- Enable RLS on profiles
alter table public.profiles enable row level security;

-- Create RLS policies for profiles
create policy "Users can view their own profile" 
  on public.profiles for select 
  using (auth.uid() = id);

create policy "Users can update their own profile" 
  on public.profiles for update 
  using (auth.uid() = id);

create policy "Users can insert their own profile" 
  on public.profiles for insert 
  with check (auth.uid() = id);

-- Create posts table for user content
create table public.posts (
  id uuid not null default gen_random_uuid(),
  user_id uuid not null references auth.users on delete cascade,
  title text not null,
  content text,
  created_at timestamp with time zone default now(),
  updated_at timestamp with time zone default now(),
  
  primary key (id)
);

-- Enable RLS on posts
alter table public.posts enable row level security;

-- Create RLS policies for posts
create policy "Users can view all posts" 
  on public.posts for select 
  using (true);

create policy "Users can create their own posts" 
  on public.posts for insert 
  with check (auth.uid() = user_id);

create policy "Users can update their own posts" 
  on public.posts for update 
  using (auth.uid() = user_id);

create policy "Users can delete their own posts" 
  on public.posts for delete 
  using (auth.uid() = user_id);

-- Create function to automatically create profile on signup
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer set search_path = public
as $$
begin
  insert into public.profiles (id, email, full_name)
  values (
    new.id,
    new.email,
    new.raw_user_meta_data ->> 'full_name'
  );
  return new;
end;
$$;

-- Create trigger for new user signup
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();

-- Create updated_at trigger function
create or replace function public.update_updated_at_column()
returns trigger as $$
begin
  new.updated_at = now();
  return new;
end;
$$ language plpgsql;

-- Add updated_at triggers
create trigger update_profiles_updated_at
  before update on public.profiles
  for each row execute function public.update_updated_at_column();

create trigger update_posts_updated_at
  before update on public.posts
  for each row execute function public.update_updated_at_column();