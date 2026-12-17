-- Sitewide blocked language for member-written text.
-- Setup order step 27: docs/language-filter-setup.sql
-- Idempotent. Safe to run again.
-- Rejects curse, slur, and similar language on posts, bios, jobs, listings,
-- contact notes, and hours production names. Keep in sync with src/lib/moderation.ts.
-- Also takes down existing rows that already violate the filter.
-- The live site client check works before this file is run; this RPC and the
-- triggers stop saves that skip the client.

create or replace function public.normalize_member_text(p_text text)
returns text
language plpgsql
immutable
as $$
declare
  v text := lower(coalesce(p_text, ''));
begin
  v := replace(v, '@', 'a');
  v := replace(v, '0', 'o');
  v := replace(v, '1', 'i');
  v := replace(v, '!', 'i');
  v := replace(v, '3', 'e');
  v := replace(v, '4', 'a');
  v := replace(v, '5', 's');
  v := replace(v, '$', 's');
  v := regexp_replace(v, '[*._'']', '', 'g');
  v := regexp_replace(v, '[^a-z0-9\s]', ' ', 'g');
  v := regexp_replace(v, '\s+', ' ', 'g');
  return btrim(v);
end;
$$;

create or replace function public.member_text_is_blocked(p_text text)
returns boolean
language plpgsql
immutable
as $$
declare
  v text := public.normalize_member_text(p_text);
  w text;
  words text[] := array[
    'fuck','fucking','fucked','fucker','motherfucker','fck','fuk','shit','bullshit',
    'bitch','bastard','asshole','arsehole','cunt','dick','pussy','cocksucker',
    'whore','slut','nigger','nigga','faggot','retard','retarded','tranny',
    'rape','rapist','porn','porno','csam','pedo','paedo','pedophile','nazi','kys'
  ];
  phrases text[] := array[
    'kill yourself','bomb threat','child porn','child pornography'
  ];
begin
  if v is null or v = '' then
    return false;
  end if;
  foreach w in array phrases loop
    if position(w in v) > 0 then
      return true;
    end if;
  end loop;
  foreach w in array words loop
    if (' ' || v || ' ') ~ ('(^| )' || w || '(s|es|ed|ing)?( |$)') then
      return true;
    end if;
  end loop;
  return false;
end;
$$;

create or replace function public.enforce_member_text_filter()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  blocked boolean;
begin
  select exists (
    select 1
    from jsonb_each_text(to_jsonb(new)) kv
    where kv.key in (
      'body','bio','full_name','availability','title','company_name','description',
      'city','contact_method','name','detail','message','production_name',
      'ethnicity_other','disability_other','gender_other','accessibility_other',
      'waiver_name'
    )
    and public.member_text_is_blocked(kv.value)
  ) into blocked;
  if blocked then
    raise exception 'blocked_language';
  end if;
  return new;
end;
$$;

do $$
declare
  t text;
begin
  foreach t in array array[
    'community_posts',
    'community_replies',
    'profiles',
    'contact_messages',
    'job_posts',
    'member_equipment_listings',
    'member_vendor_listings',
    'verified_hours'
  ]
  loop
    if to_regclass('public.' || t) is null then
      continue;
    end if;
    execute format('drop trigger if exists enforce_member_text_filter on public.%I', t);
    execute format(
      'create trigger enforce_member_text_filter before insert or update on public.%I for each row execute procedure public.enforce_member_text_filter()',
      t
    );
  end loop;
end
$$;

revoke all on function public.normalize_member_text(text) from public;
revoke all on function public.member_text_is_blocked(text) from public;
revoke all on function public.enforce_member_text_filter() from public;

-- Take down existing violating public content. Does not delete member accounts.
do $$
begin
  if to_regclass('public.community_posts') is not null then
    delete from public.community_posts where public.member_text_is_blocked(body);
  end if;
  if to_regclass('public.community_replies') is not null then
    execute 'delete from public.community_replies where public.member_text_is_blocked(body)';
  end if;
  if to_regclass('public.job_posts') is not null then
    delete from public.job_posts
    where public.member_text_is_blocked(title)
       or public.member_text_is_blocked(company_name)
       or public.member_text_is_blocked(description)
       or public.member_text_is_blocked(city)
       or public.member_text_is_blocked(contact_method);
  end if;
  if to_regclass('public.member_equipment_listings') is not null then
    delete from public.member_equipment_listings
    where public.member_text_is_blocked(title)
       or public.member_text_is_blocked(description)
       or public.member_text_is_blocked(city)
       or public.member_text_is_blocked(contact_method);
  end if;
  if to_regclass('public.member_vendor_listings') is not null then
    delete from public.member_vendor_listings
    where public.member_text_is_blocked(name)
       or public.member_text_is_blocked(detail)
       or public.member_text_is_blocked(city);
  end if;
  if to_regclass('public.contact_messages') is not null then
    delete from public.contact_messages where public.member_text_is_blocked(message);
  end if;
  if to_regclass('public.verified_hours') is not null then
    update public.verified_hours
      set production_name = null
      where public.member_text_is_blocked(production_name);
  end if;
  if to_regclass('public.profiles') is not null then
    update public.profiles
      set
        bio = case when public.member_text_is_blocked(bio) then null else bio end,
        availability = case when public.member_text_is_blocked(availability) then null else availability end,
        full_name = case when public.member_text_is_blocked(full_name) then null else full_name end,
        updated_at = now()
      where public.member_text_is_blocked(bio)
         or public.member_text_is_blocked(availability)
         or public.member_text_is_blocked(full_name);
  end if;
end
$$;
