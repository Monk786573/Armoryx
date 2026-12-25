-- Migration 3: restrictive RLS policies.
-- Normal users access only their own records; admins receive explicitly scoped review/update access.

create policy "incidents_owner_or_admin_select"
on public.incidents for select
to authenticated
using (user_id = auth.uid() or public.is_admin());

create policy "incidents_owner_insert"
on public.incidents for insert
to authenticated
with check (user_id = auth.uid());

create policy "incidents_owner_update"
on public.incidents for update
to authenticated
using (user_id = auth.uid())
with check (user_id = auth.uid());

create policy "incidents_owner_delete"
on public.incidents for delete
to authenticated
using (user_id = auth.uid());

create policy "incidents_admin_update"
on public.incidents for update
to authenticated
using (public.is_admin())
with check (public.is_admin());

create policy "incidents_admin_delete"
on public.incidents for delete
to authenticated
using (public.is_admin());

create policy "timeline_owner_or_admin_select"
on public.incident_timeline for select
to authenticated
using (
  (user_id = auth.uid() and public.owns_incident(incident_id))
  or public.is_admin()
);

create policy "timeline_owner_insert"
on public.incident_timeline for insert
to authenticated
with check (
  user_id = auth.uid()
  and public.owns_incident(incident_id)
);

create policy "timeline_owner_update"
on public.incident_timeline for update
to authenticated
using (user_id = auth.uid() and public.owns_incident(incident_id))
with check (user_id = auth.uid() and public.owns_incident(incident_id));

create policy "timeline_owner_delete"
on public.incident_timeline for delete
to authenticated
using (user_id = auth.uid() and public.owns_incident(incident_id));

create policy "timeline_admin_manage"
on public.incident_timeline for all
to authenticated
using (public.is_admin())
with check (public.is_admin());

create policy "reports_owner_or_admin_select"
on public.incident_reports for select
to authenticated
using (
  (user_id = auth.uid() and public.owns_incident(incident_id))
  or public.is_admin()
);

create policy "reports_owner_insert"
on public.incident_reports for insert
to authenticated
with check (
  user_id = auth.uid()
  and public.owns_incident(incident_id)
);

create policy "reports_owner_update"
on public.incident_reports for update
to authenticated
using (user_id = auth.uid() and public.owns_incident(incident_id))
with check (user_id = auth.uid() and public.owns_incident(incident_id));

create policy "reports_owner_delete"
on public.incident_reports for delete
to authenticated
using (user_id = auth.uid() and public.owns_incident(incident_id));

create policy "reports_admin_manage"
on public.incident_reports for all
to authenticated
using (public.is_admin())
with check (public.is_admin());
