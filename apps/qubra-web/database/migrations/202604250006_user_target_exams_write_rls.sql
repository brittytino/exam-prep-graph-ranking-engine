-- Allow authenticated users to write their own target exam selections

alter table public.user_target_exams enable row level security;

drop policy if exists user_target_exams_self_insert on public.user_target_exams;
create policy user_target_exams_self_insert on public.user_target_exams
for insert
with check (auth.uid() = user_id);

drop policy if exists user_target_exams_self_delete on public.user_target_exams;
create policy user_target_exams_self_delete on public.user_target_exams
for delete
using (auth.uid() = user_id);
