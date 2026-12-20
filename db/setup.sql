create schema winter;
revoke all on schema winter from public, anon, authenticated;
create table winter.config (singleton bool primary key check(singleton), gate_hash text not null, rev bigint not null default 0);
insert into winter.config(singleton,gate_hash) values(true,'__GATE_HASH__');
create table winter.trees(
 id uuid primary key default gen_random_uuid(), owner_key text unique not null,
 parent uuid references winter.trees, family uuid not null,
 joined bigint generated always as identity, ornament uuid unique, nickname text, wish text,
 code int check(code between 0 and 767), guest bool not null default false, stamp timestamptz);
create index on winter.trees(parent);
create index on winter.trees(family) where guest;
create table winter.seats(tree uuid references winter.trees, member uuid references winter.trees, seat int not null,primary key(tree,member),unique(tree,seat));
create index on winter.seats(member);
create table winter.limits(bucket text primary key, hits int not null, expires timestamptz not null);
create index on winter.limits(expires);
alter table winter.trees enable row level security;
alter table winter.config enable row level security;
alter table winter.seats enable row level security;
alter table winter.limits enable row level security;
revoke all on all tables in schema winter from public,anon,authenticated;

alter table winter.trees add column if not exists recovery_hash text;
create unique index if not exists recovery_lookup on winter.trees(recovery_hash) where recovery_hash is not null;
create table if not exists winter.devices(
 device_key text primary key, tree uuid not null references winter.trees on delete cascade);
create index if not exists devices_tree on winter.devices(tree);
alter table winter.devices enable row level security;
revoke all on winter.devices from public,anon,authenticated;

create or replace function public.wishing_tree(gate text,p jsonb) returns jsonb
language plpgsql security definer set search_path='' as $$
declare
 me winter.trees; target winter.trees; inviter winter.trees;
 ownerid text:=p->>'owner'; op text:=p->>'op'; tid uuid; created bool:=false;
 ident jsonb; revstr text; today date:=(now() at time zone 'Asia/Seoul')::date;
 groups jsonb; total int; chosen int; wanted int; records jsonb; visitors int;
 hits_now int; until_time timestamptz:=date_trunc('minute',now())+interval '1 minute'; k text;
begin
 if gate is null or not exists(select from winter.config where gate_hash=encode(sha256(convert_to(gate,'UTF8')),'hex')) then
  raise insufficient_privilege;
 end if;
 if ownerid is null or length(ownerid)<>64 or op not in ('put','remove','read','issue','rotate','restore') then raise invalid_parameter_value; end if;
 if op<>'read' then
  delete from winter.limits where expires<=now();
  foreach k in array array['net'||(p->>'network'),'owner'||ownerid] loop
   insert into winter.limits values(k,1,until_time) on conflict(bucket) do update set hits=winter.limits.hits+1 returning hits into hits_now;
   if hits_now>(case when left(k,3)='net' then 30 else 6 end) then
    return jsonb_build_object('error','slow','seconds',greatest(1,ceil(extract(epoch from until_time-now())))); end if;
  end loop;
  perform pg_advisory_xact_lock(hashtextextended(ownerid,1));
 end if;
 select * into me from winter.trees where owner_key=ownerid;
 if me.id is null then
  select t.* into me from winter.devices d join winter.trees t on t.id=d.tree where d.device_key=ownerid;
 end if;
 if op in ('restore','issue','rotate') or p ? 'recovery' then
  if coalesce(p->>'recovery','') !~ '^[0-9a-f]{64}$' then raise invalid_parameter_value; end if;
 end if;
 if op='restore' then
  if me.id is not null then return '{"error":"conflict"}'; end if;
  select * into me from winter.trees where recovery_hash=p->>'recovery' for update;
  if not found then return '{"error":"invalid_key"}'; end if;
  insert into winter.devices(device_key,tree) values(ownerid,me.id);
  return jsonb_build_object('own',me.id,'mine',me.ornament,'parent',me.parent,'code',me.code,'consent',me.guest);
 end if;
 if op<>'read' and me.id is not null then
  select t.* into me from winter.trees t where t.id=me.id for update;
 end if;
 if op in ('issue','rotate') then
  if me.id is null then return '{"error":"missing"}'; end if;
  if op='issue' and me.recovery_hash is not null and me.recovery_hash<>p->>'recovery' then
   return '{"error":"stale"}';
  end if;
  if me.recovery_hash is distinct from p->>'recovery' then
   update winter.trees set recovery_hash=p->>'recovery' where id=me.id;
  end if;
  return jsonb_build_object('own',me.id,'code',me.code);
 elsif op='remove' then
  update winter.trees set ornament=null,nickname=null,wish=null,code=null,guest=false,stamp=null where id=me.id and ornament is not null;
  if found then update winter.config set rev=rev+1 where singleton is true; end if;
  return jsonb_build_object('own',coalesce(me.id::text,''));
 elsif op='put' then
  if me.id is null then
   if p->>'invite' is not null then
    select * into inviter from winter.trees where id=(p->>'invite')::uuid;
    if not found then return '{"error":"missing"}'; end if;
   end if;
   tid:=gen_random_uuid();
   insert into winter.trees(id,owner_key,parent,family) values(tid,ownerid,inviter.id,coalesce(inviter.family,tid)) returning * into me;
   created:=inviter.id is not null;
  end if;
  if me.ornament is null or (me.nickname,me.wish,me.code,me.guest) is distinct from (p->>'name',p->>'wish',(p->>'code')::int,(p->>'guest')::bool) then
   if me.stamp+interval '10 seconds'>now() then return jsonb_build_object('error','slow','seconds',ceil(extract(epoch from me.stamp+interval '10 seconds'-now()))); end if;
   update winter.trees set ornament=coalesce(ornament,gen_random_uuid()),nickname=p->>'name',wish=p->>'wish',code=(p->>'code')::int,guest=(p->>'guest')::bool,stamp=now() where id=me.id returning * into me;
   update winter.config set rev=rev+1 where singleton is true;
  end if;
  if me.recovery_hash is null and p ? 'recovery' then
   update winter.trees set recovery_hash=p->>'recovery' where id=me.id;
  end if;
  return jsonb_build_object('own',me.id,'parent',coalesce(me.parent::text,''),'id',me.ornament,'consent',me.guest,'joined',created);
 end if;
 ident:=jsonb_build_object('own',coalesce(me.id::text,''),'parent',coalesce(me.parent::text,''),'mine',coalesce(me.ornament::text,''),'consent',coalesce(me.guest,false));
 tid:=coalesce((p->>'id')::uuid,me.id);
 if tid is null then return ident||'{"title":"","items":[],"blocks":[],"count":0,"visitors":0,"revision":"empty"}'::jsonb; end if;
 select * into target from winter.trees where id=tid;
 if not found then return '{"error":"missing"}'; end if;
 select concat(tid,'/',today,'/',rev) into revstr from winter.config;
 if revstr=p->>'since' then return '{"unchanged":true}'; end if;
 perform pg_advisory_xact_lock(hashtextextended(tid::text,2));
 insert into winter.seats(tree,member,seat)
 select tid,t.id,coalesce((select max(seat) from winter.seats where tree=tid),-1)+
 row_number() over(order by case when t.id=tid then 0 when t.id=target.parent then 1 else 2 end,t.joined)
 from winter.trees t where (t.id=tid or t.parent=tid or t.id=target.parent or t.parent=target.parent)
 and not exists(select from winter.seats s where s.tree=tid and s.member=t.id);
 select jsonb_agg(jsonb_build_object('block',b,'n',n) order by b),sum(n),coalesce(max(b) filter(where anchored),max(b) filter(where b=(p->>'block')::int),min(b))
 into groups,total,chosen from (
 select s.seat/110 b,count(*) n,bool_or(t.ornament=(p->>'anchor')::uuid) anchored
 from winter.seats s join winter.trees t on t.id=s.member where s.tree=tid and t.ornament is not null group by 1) q;
 wanted:=case when total is null then 0 else greatest(1,least(total/10,ceil(total*(0.05+mod(abs(hashtext(tid::text||today)::bigint),401)/10000.0))::int,jsonb_array_length(groups)*10)) end;
 with guests as (
  select t.*,row_number() over(order by hashtextextended(t.ornament::text||tid,today-date '2000-01-01'),t.id)-1 as idx
  from winter.trees t where t.guest and t.family<>target.family and t.ornament is not null order by idx limit wanted
 ), displayed as (
 select t.ornament id,t.nickname as name,t.wish,t.code,s.seat+s.seat/11 slot,false visitor
 from winter.seats s join winter.trees t on t.id=s.member where s.tree=tid and t.ornament is not null and s.seat/110=chosen
 union all
 select ornament,nickname,wish,code,chosen*120+11+12*(idx/jsonb_array_length(groups)),true from guests
 where (groups->(idx%jsonb_array_length(groups))::int->>'block')::int=chosen
 )
 select jsonb_agg(to_jsonb(d) order by slot),(select count(*) from guests) into records,visitors from displayed d;
 return ident||jsonb_build_object('title',coalesce(target.nickname,'겨울 여행자'),'revision',revstr,'count',coalesce(total,0),'visitors',visitors,'blocks',coalesce(groups,'[]'),'items',coalesce(records,'[]'));
end $$;
revoke all on function public.wishing_tree(text,jsonb) from public,anon,authenticated;
grant execute on function public.wishing_tree(text,jsonb) to anon;
