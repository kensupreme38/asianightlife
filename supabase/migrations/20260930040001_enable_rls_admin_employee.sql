-- Lock down admin_users: service_role bypasses RLS; anon/authenticated get no policies
alter table public.admin_users enable row level security;

-- employee_profiles: own-row access + public referral lookup
alter table public.employee_profiles enable row level security;

drop policy if exists "employee_profiles_select_own" on public.employee_profiles;
create policy "employee_profiles_select_own"
on public.employee_profiles
for select
to authenticated
using (user_id = (select auth.uid()));

drop policy if exists "employee_profiles_insert_own" on public.employee_profiles;
create policy "employee_profiles_insert_own"
on public.employee_profiles
for insert
to authenticated
with check (user_id = (select auth.uid()));

drop policy if exists "employee_profiles_update_own" on public.employee_profiles;
create policy "employee_profiles_update_own"
on public.employee_profiles
for update
to authenticated
using (user_id = (select auth.uid()))
with check (user_id = (select auth.uid()));

drop policy if exists "employee_profiles_delete_own" on public.employee_profiles;
create policy "employee_profiles_delete_own"
on public.employee_profiles
for delete
to authenticated
using (user_id = (select auth.uid()));

-- Booking/referral flows need to resolve a code without auth
drop policy if exists "employee_profiles_select_by_referral" on public.employee_profiles;
create policy "employee_profiles_select_by_referral"
on public.employee_profiles
for select
to anon, authenticated
using (referral_code is not null);
