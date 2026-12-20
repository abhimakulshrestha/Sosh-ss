-- This event-trigger helper is only used by database DDL, never by application clients.
revoke execute on function public.rls_auto_enable() from public, anon, authenticated;
