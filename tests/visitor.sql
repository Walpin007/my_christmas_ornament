-- Run as one transaction in a Supabase SQL session. No production secret needed.
begin;
set local lock_timeout = '2s';
select set_config('winter.test_key', gen_random_uuid()::text, true) is not null as test_ready;
update winter.config set gate_hash=encode(sha256(convert_to(current_setting('winter.test_key'),'UTF8')),'hex') where singleton is true;
set local role anon;
do $test$
declare
 g text := current_setting('winter.test_key');
 a jsonb := jsonb_build_object('owner',replace(gen_random_uuid()::text||gen_random_uuid()::text,'-',''),'network',gen_random_uuid(),'op','put','name','테스트','wish','','code',48,'guest',false);
 b jsonb := a || jsonb_build_object('owner',replace(gen_random_uuid()::text||gen_random_uuid()::text,'-',''));
 c jsonb := b || jsonb_build_object('owner',replace(gen_random_uuid()::text||gen_random_uuid()::text,'-',''),'op','restore');
 h text:=replace(gen_random_uuid()::text||gen_random_uuid()::text,'-','');
 h2 text:=replace(gen_random_uuid()::text||gen_random_uuid()::text,'-','');
 x jsonb; y jsonb; z jsonb;
begin
 a:=a||jsonb_build_object('recovery',h);
 x:=public.wishing_tree(g,a);
 if x->>'id' is null then raise exception 'first hang'; end if;
 y:=public.wishing_tree(g,b||jsonb_build_object('invite',x->>'own'));
 if y->>'joined' is distinct from 'true' then raise exception 'invite'; end if;
 z:=public.wishing_tree(g,a||'{"op":"read"}'::jsonb);
 if z->>'count' is distinct from '2' or not (z->'items' @> jsonb_build_array(jsonb_build_object('id',y->>'id'))) then raise exception 'missing guest'; end if;
 perform public.wishing_tree(g,b||'{"op":"remove"}'::jsonb);
 z:=public.wishing_tree(g,a||'{"op":"read"}'::jsonb);
 if z->>'count' is distinct from '1' or z->>'mine' is distinct from x->>'id' then raise exception 'remove'; end if;
 if z::text like '%'||h||'%' then raise exception 'leaked'; end if;
 z:=public.wishing_tree(g,c||jsonb_build_object('recovery',h));
 if z->>'own' is distinct from x->>'own' or z->>'code' is distinct from '48' then raise exception 'restore'; end if;
 z:=public.wishing_tree(g,c||'{"op":"read"}'::jsonb);
 if z->>'mine' is distinct from x->>'id' then raise exception 'device'; end if;
 z:=public.wishing_tree(g,c||jsonb_build_object('op','rotate','recovery',h2));
 if z->>'own' is distinct from x->>'own' then raise exception 'rotate'; end if;
 c:=c||jsonb_build_object('owner',replace(gen_random_uuid()::text||gen_random_uuid()::text,'-',''));
 if public.wishing_tree(g,c||jsonb_build_object('recovery',h))->>'error' is distinct from 'invalid_key' then raise exception 'revoked'; end if;
 if public.wishing_tree(g,a||'{"op":"issue"}'::jsonb)->>'error' is distinct from 'stale' then raise exception 'stale'; end if;
 if public.wishing_tree(g,c||jsonb_build_object('recovery',h2))->>'own' is distinct from x->>'own' then raise exception 'new key'; end if;
 if public.wishing_tree(g,b||jsonb_build_object('op','issue','recovery',h))->>'own' is distinct from y->>'own' then raise exception 'legacy'; end if;
end $test$;
select current_user as visitor,'passed' as hang_invite_read_remove;
rollback;
