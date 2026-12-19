begin;
do $test$
declare
 g text := '__TEST_GATE__'; x jsonb; ids uuid[]; i int; n int; counts int[]:=array[3,5,3,4,3,2]; a jsonb;
begin
 begin
  perform public.wishing_tree('bad','{}');
  raise exception 'invalid gate accepted';
 exception when insufficient_privilege then null; end;
 for i in 1..7 loop
  x:=public.wishing_tree(g,jsonb_build_object('owner',lpad(i::text,64,'0'),'network','test','op','put','name','테스트','wish','행복','code',i,'guest',true,'invite',ids[(array[0,1,1,2,2,4,0])[i]]));
  ids[i]:=(x->>'own')::uuid;
  if ids[i] is null then raise exception 'no tree'; end if;
 end loop;
 for i in 1..6 loop
  x:=public.wishing_tree(g,jsonb_build_object('owner',lpad(i::text,64,'0'),'op','read'));
  if (x->>'count')::int<>counts[i] or x->>'visitors'<>'1' or jsonb_array_length(x->'items')<>counts[i]+1 then raise exception 'wrong scope % %',i,x; end if;
 end loop;
 perform public.wishing_tree(g,jsonb_build_object('owner',lpad('2',64,'0'),'network','test','op','remove'));
 x:=public.wishing_tree(g,jsonb_build_object('owner',lpad('2',64,'0'),'network','test','op','put','invite',ids[7],'name','복구','wish','','code',7,'guest',false));
 if (x->>'parent')::uuid is distinct from ids[1] then raise exception 'parent changed'; end if;
 insert into winter.trees(owner_key,parent,family,ornament,nickname,wish,code)
 select gen_random_uuid()::text,ids[2],ids[1],gen_random_uuid(),'샘플','',1 from generate_series(1,245);
 x:=public.wishing_tree(g,jsonb_build_object('owner',lpad('2',64,'0'),'op','read','block',2));
 if x->>'count'<>'250' or jsonb_array_length(x->'items')<>30 then raise exception 'pagination'; end if;
end $test$;
select 'passed' as verified;
rollback;
