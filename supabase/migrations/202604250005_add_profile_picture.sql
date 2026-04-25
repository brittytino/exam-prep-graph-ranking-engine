-- Add profile_picture_url to users table to store Google OAuth profile pictures
alter table users add column if not exists profile_picture_url text;

-- Add index for faster lookups
create index if not exists idx_users_google_sub on users(google_sub) where google_sub is not null;
