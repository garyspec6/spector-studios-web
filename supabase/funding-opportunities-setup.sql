-- Funding Finder: Canadian film grants, funds, tax credits, labs, and residencies.
-- Idempotent. Safe to run again. Does not drop tables or overwrite admin edits (seed uses ON CONFLICT DO NOTHING).
-- Run after admin-setup.sql. Also uses member_meets_tier() from tier-access-setup.sql when present;
-- this file recreates that helper if needed. The live site works before this file is run.

create extension if not exists "uuid-ossp";

create or replace function public.current_user_is_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select coalesce(
    (select is_admin from public.profiles where id = auth.uid()),
    false
  );
$$;

revoke all on function public.current_user_is_admin() from public;
grant execute on function public.current_user_is_admin() to authenticated, anon;

create or replace function public.member_meets_tier(p_min text)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1
    from public.profiles
    where id = auth.uid()
      and (
        coalesce(is_admin, false) = true
        or (
          case coalesce(membership_tier, 'free')
            when 'industry' then 2
            when 'creator' then 1
            else 0
          end
          >=
          case coalesce(p_min, 'free')
            when 'industry' then 2
            when 'creator' then 1
            else 0
          end
        )
      )
  );
$$;

revoke all on function public.member_meets_tier(text) from public;
grant execute on function public.member_meets_tier(text) to authenticated, anon;

create table if not exists public.funding_opportunities (
  id uuid primary key default uuid_generate_v4(),
  slug text not null,
  title text not null,
  funder text not null,
  opportunity_type text not null default 'grant',
  region text not null default 'national',
  career_stage text not null default 'all',
  amount_min numeric,
  amount_max numeric,
  amount_label text not null default '',
  opens_on date,
  closes_on date,
  description text not null default '',
  eligibility text not null default '',
  apply_url text not null default '',
  source_url text not null default '',
  logo_url text,
  archived boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.funding_opportunities add column if not exists slug text;
alter table public.funding_opportunities add column if not exists title text;
alter table public.funding_opportunities add column if not exists funder text;
alter table public.funding_opportunities add column if not exists opportunity_type text;
alter table public.funding_opportunities add column if not exists region text;
alter table public.funding_opportunities add column if not exists career_stage text;
alter table public.funding_opportunities add column if not exists amount_min numeric;
alter table public.funding_opportunities add column if not exists amount_max numeric;
alter table public.funding_opportunities add column if not exists amount_label text;
alter table public.funding_opportunities add column if not exists opens_on date;
alter table public.funding_opportunities add column if not exists closes_on date;
alter table public.funding_opportunities add column if not exists description text;
alter table public.funding_opportunities add column if not exists eligibility text;
alter table public.funding_opportunities add column if not exists apply_url text;
alter table public.funding_opportunities add column if not exists source_url text;
alter table public.funding_opportunities add column if not exists logo_url text;
alter table public.funding_opportunities add column if not exists archived boolean;
alter table public.funding_opportunities add column if not exists created_at timestamptz;
alter table public.funding_opportunities add column if not exists updated_at timestamptz;

do $$
begin
  alter table public.funding_opportunities
    add constraint funding_opportunities_slug_key unique (slug);
exception
  when duplicate_object then null;
end
$$;

do $$
begin
  alter table public.funding_opportunities
    add constraint funding_opportunities_type_check
    check (opportunity_type in ('grant', 'fund', 'tax_credit', 'lab', 'residency'));
exception
  when duplicate_object then null;
end
$$;

do $$
begin
  alter table public.funding_opportunities
    add constraint funding_opportunities_region_check
    check (region in (
      'national', 'ON', 'BC', 'QC', 'AB', 'MB', 'SK', 'NS', 'NB', 'NL', 'PE', 'YT', 'NT', 'NU'
    ));
exception
  when duplicate_object then null;
end
$$;

do $$
begin
  alter table public.funding_opportunities
    add constraint funding_opportunities_stage_check
    check (career_stage in ('all', 'emerging', 'mid', 'established', 'student'));
exception
  when duplicate_object then null;
end
$$;

create index if not exists funding_opportunities_funder_idx on public.funding_opportunities (funder);
create index if not exists funding_opportunities_region_idx on public.funding_opportunities (region);
create index if not exists funding_opportunities_type_idx on public.funding_opportunities (opportunity_type);
create index if not exists funding_opportunities_closes_idx on public.funding_opportunities (closes_on);
create index if not exists funding_opportunities_archived_idx on public.funding_opportunities (archived);

create table if not exists public.funding_saves (
  profile_id uuid not null references public.profiles(id) on delete cascade,
  opportunity_id uuid not null references public.funding_opportunities(id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (profile_id, opportunity_id)
);

alter table public.funding_opportunities enable row level security;
alter table public.funding_saves enable row level security;

drop policy if exists "funding_opportunities_select" on public.funding_opportunities;
create policy "funding_opportunities_select"
  on public.funding_opportunities
  for select
  using (archived = false or public.current_user_is_admin());

drop policy if exists "funding_opportunities_admin_write" on public.funding_opportunities;
create policy "funding_opportunities_admin_write"
  on public.funding_opportunities
  for all
  using (public.current_user_is_admin())
  with check (public.current_user_is_admin());

drop policy if exists "funding_saves_select_own" on public.funding_saves;
create policy "funding_saves_select_own"
  on public.funding_saves
  for select
  using (profile_id = auth.uid());

drop policy if exists "funding_saves_insert_own" on public.funding_saves;
create policy "funding_saves_insert_own"
  on public.funding_saves
  for insert
  with check (profile_id = auth.uid() and public.member_meets_tier('creator'));

drop policy if exists "funding_saves_delete_own" on public.funding_saves;
create policy "funding_saves_delete_own"
  on public.funding_saves
  for delete
  using (profile_id = auth.uid());

grant select on public.funding_opportunities to anon, authenticated;
grant select, insert, delete on public.funding_saves to authenticated;

create or replace function public.admin_upsert_funding(p_row jsonb)
returns json
language plpgsql
security definer
set search_path = public
as $$
declare
  v_id uuid;
  v_slug text;
begin
  if not public.current_user_is_admin() then
    return json_build_object('success', false, 'error', 'Admin only');
  end if;

  v_slug := nullif(trim(p_row->>'slug'), '');
  if v_slug is null or nullif(trim(p_row->>'title'), '') is null or nullif(trim(p_row->>'funder'), '') is null then
    return json_build_object('success', false, 'error', 'Slug, title, and funder are required.');
  end if;

  insert into public.funding_opportunities (
    id, slug, title, funder, opportunity_type, region, career_stage,
    amount_min, amount_max, amount_label, opens_on, closes_on,
    description, eligibility, apply_url, source_url, logo_url, archived, updated_at
  )
  values (
    coalesce(nullif(p_row->>'id', '')::uuid, uuid_generate_v4()),
    v_slug,
    trim(p_row->>'title'),
    trim(p_row->>'funder'),
    coalesce(nullif(p_row->>'opportunity_type', ''), 'grant'),
    coalesce(nullif(p_row->>'region', ''), 'national'),
    coalesce(nullif(p_row->>'career_stage', ''), 'all'),
    nullif(p_row->>'amount_min', '')::numeric,
    nullif(p_row->>'amount_max', '')::numeric,
    coalesce(trim(p_row->>'amount_label'), ''),
    nullif(p_row->>'opens_on', '')::date,
    nullif(p_row->>'closes_on', '')::date,
    coalesce(trim(p_row->>'description'), ''),
    coalesce(trim(p_row->>'eligibility'), ''),
    coalesce(trim(p_row->>'apply_url'), ''),
    coalesce(trim(p_row->>'source_url'), ''),
    nullif(trim(p_row->>'logo_url'), ''),
    coalesce((p_row->>'archived')::boolean, false),
    now()
  )
  on conflict (slug) do update set
    title = excluded.title,
    funder = excluded.funder,
    opportunity_type = excluded.opportunity_type,
    region = excluded.region,
    career_stage = excluded.career_stage,
    amount_min = excluded.amount_min,
    amount_max = excluded.amount_max,
    amount_label = excluded.amount_label,
    opens_on = excluded.opens_on,
    closes_on = excluded.closes_on,
    description = excluded.description,
    eligibility = excluded.eligibility,
    apply_url = excluded.apply_url,
    source_url = excluded.source_url,
    logo_url = excluded.logo_url,
    archived = excluded.archived,
    updated_at = now()
  returning id into v_id;

  return json_build_object('success', true, 'id', v_id, 'slug', v_slug);
exception
  when others then
    return json_build_object('success', false, 'error', sqlerrm);
end;
$$;

revoke all on function public.admin_upsert_funding(jsonb) from public;
grant execute on function public.admin_upsert_funding(jsonb) to authenticated;

create or replace function public.admin_archive_funding(p_id uuid, p_archived boolean)
returns json
language plpgsql
security definer
set search_path = public
as $$
begin
  if not public.current_user_is_admin() then
    return json_build_object('success', false, 'error', 'Admin only');
  end if;
  update public.funding_opportunities
  set archived = p_archived, updated_at = now()
  where id = p_id;
  if not found then
    return json_build_object('success', false, 'error', 'Listing not found');
  end if;
  return json_build_object('success', true);
end;
$$;

revoke all on function public.admin_archive_funding(uuid, boolean) from public;
grant execute on function public.admin_archive_funding(uuid, boolean) to authenticated;

create or replace function public.save_funding_opportunity(p_id uuid)
returns json
language plpgsql
security definer
set search_path = public
as $$
begin
  if auth.uid() is null then
    return json_build_object('success', false, 'error', 'Not signed in');
  end if;
  if not public.member_meets_tier('creator') then
    return json_build_object('success', false, 'error', 'Creator Membership is required to save funding listings.');
  end if;
  if not exists (select 1 from public.funding_opportunities where id = p_id and archived = false) then
    return json_build_object('success', false, 'error', 'Listing not found');
  end if;
  insert into public.funding_saves (profile_id, opportunity_id)
  values (auth.uid(), p_id)
  on conflict (profile_id, opportunity_id) do nothing;
  return json_build_object('success', true);
end;
$$;

revoke all on function public.save_funding_opportunity(uuid) from public;
grant execute on function public.save_funding_opportunity(uuid) to authenticated;

create or replace function public.unsave_funding_opportunity(p_id uuid)
returns json
language plpgsql
security definer
set search_path = public
as $$
begin
  if auth.uid() is null then
    return json_build_object('success', false, 'error', 'Not signed in');
  end if;
  delete from public.funding_saves
  where profile_id = auth.uid() and opportunity_id = p_id;
  return json_build_object('success', true);
end;
$$;

revoke all on function public.unsave_funding_opportunity(uuid) from public;
grant execute on function public.unsave_funding_opportunity(uuid) to authenticated;

-- Seed: publicly stated details only. ON CONFLICT DO NOTHING so admin edits persist.
insert into public.funding_opportunities (
  slug, title, funder, opportunity_type, region, career_stage,
  amount_min, amount_max, amount_label, opens_on, closes_on,
  description, eligibility, apply_url, source_url, archived
) values
(
  'canada-council-artistic-creation',
  'Explore and Create: Artistic Creation',
  'Canada Council for the Arts',
  'grant', 'national', 'all',
  0, 75000,
  'Up to 75,000 CAD per application; 150,000 CAD per year cap',
  null, null,
  $txt$Supports the creation of new artistic work, including screen-based work, by professional Canadian artists and arts organizations. Applicants may submit up to three applications per year. The program is listed as always open on the Council site.$txt$,
  $txt$Canadian professional artists, groups, and arts organizations. See the Council's eligibility pages for citizenship, residency, and professional-status rules.$txt$,
  'https://canadacouncil.ca/funding/grants/explore-and-create',
  'https://canadacouncil.ca/funding/grants/explore-and-create',
  false
),
(
  'telefilm-talent-to-watch-2026-27',
  'Talent to Watch 2026-27',
  'Telefilm Canada',
  'fund', 'national', 'emerging',
  150000, 250000,
  'Fiction up to 250,000 CAD; documentary up to 150,000 CAD',
  '2026-04-14', '2026-04-28',
  $txt$National program for emerging filmmakers making a first feature. Telefilm published a 2026-27 window of 14 April to 28 April 2026, 11:59 p.m. EDT. Fiction projects may request up to 250,000 CAD; documentaries up to 150,000 CAD.$txt$,
  $txt$Emerging Canadian directors and producers making an eligible first feature. Projects must meet Telefilm's Canadian-content and application rules for this intake.$txt$,
  'https://telefilm.ca/en/programmes/talent-to-watch-program',
  'https://telefilm.ca/en/programmes/talent-to-watch-program',
  false
),
(
  'cmf-innovation-experimentation',
  'Innovation and Experimentation Program',
  'Canada Media Fund',
  'fund', 'national', 'all',
  0, 1500000,
  'Lower stream up to 75% of eligible costs; main stream lesser of 75% or 1.5 million CAD',
  null, null,
  $txt$Supports experimental and innovative screen and digital projects. CMF guidelines describe a lower stream for budgets of 750,000 CAD or less (up to 75% of eligible costs) and a main stream capped at the lesser of 75% of eligible costs or 1.5 million CAD.$txt$,
  $txt$Canadian production companies that meet CMF applicant and project rules. Confirm current streams, eligible costs, and intake dates on the CMF site.$txt$,
  'https://cmf-fmc.ca/program/innovation-experimentation/',
  'https://cmf-fmc.ca/document/innovation-experimentation-guidelines/',
  false
),
(
  'ontario-creates-film-fund-production',
  'Film Fund: Production',
  'Ontario Creates',
  'fund', 'ON', 'all',
  0, 400000,
  'Drama up to 400,000 CAD by Ontario spend; documentary up to 150,000 CAD',
  null, null,
  $txt$Production financing for Ontario feature films. Published 2024-25 guidelines list drama support of up to 400,000 CAD scaled to Ontario spend, and documentary support of up to 150,000 CAD. Confirm the current fiscal year guidelines before applying.$txt$,
  $txt$Ontario-based production companies with eligible theatrical features. Projects must meet Ontario Creates Canadian-content, spend, and application requirements.$txt$,
  'https://www.ontariocreates.ca/investment-programs/film-fund',
  'https://www.ontariocreates.ca/',
  false
),
(
  'creative-bc-production-program-2026-27',
  'Production Program 2026/27 Round 9',
  'Creative BC',
  'fund', 'BC', 'all',
  20000, 200000,
  'Production 50,000 to 200,000 CAD by budget; post 20,000 to 50,000 CAD',
  null, '2026-12-15',
  $txt$British Columbia production and post support for independent screen projects. Round 9 guidelines (2026/27) list production awards from 50,000 to 200,000 CAD by budget band, and post awards from 20,000 to 50,000 CAD. Deadline listed as 15 December 2026, 4:00 p.m. Pacific.$txt$,
  $txt$BC-based production companies with eligible projects. Review the current Creative BC guidelines for ownership, spend, and application rules.$txt$,
  'https://creativebc.com/program/production-program/',
  'https://creativebc.com/wp-content/uploads/2025/10/Production-Program_Guidelines_2627_Round-9.pdf',
  false
),
(
  'sodec-production-program',
  'Production Program',
  'SODEC',
  'fund', 'QC', 'all',
  0, 4000000,
  'Fiction up to 65% of Quebec budget; shorts up to 165,000 CAD; docs up to 500,000 CAD',
  null, null,
  $txt$Quebec production support administered by SODEC. Public 2026-2027 program materials describe fiction support of up to 65% of the Quebec budget, shorts of up to 165,000 CAD, and documentaries of up to 65% with a published maximum around 500,000 CAD. Confirm current caps in the French and English guidelines.$txt$,
  $txt$Quebec companies producing eligible films. Language, ownership, and spend rules are set by SODEC and change by stream.$txt$,
  'https://sodec.gouv.qc.ca/en/programs/',
  'https://sodec.gouv.qc.ca/wp-content/uploads/production-program-2026-2027-2.pdf',
  false
),
(
  'alberta-made-production-grant',
  'Alberta Made: Production Grant',
  'Alberta Media Fund',
  'grant', 'AB', 'all',
  0, 125000,
  'Up to 125,000 CAD, plus up to 35,000 CAD training',
  null, '2027-01-16',
  $txt$Production grant under the Alberta Made Screen Industries Program. Alberta publishes a maximum of 125,000 CAD plus up to 35,000 CAD for training. Recurring deadlines are listed as 16 January and 16 July each year. The next listed close here is 16 January 2027.$txt$,
  $txt$Alberta-based productions that meet Alberta Made spend, content, and application rules. Confirm the current application guide on alberta.ca.$txt$,
  'https://www.alberta.ca/alberta-made-screen-industries-program',
  'https://www.alberta.ca/alberta-made-screen-industries-program',
  false
),
(
  'alberta-made-post-vfx-grant',
  'Alberta Made: Post-production and VFX Grant',
  'Alberta Media Fund',
  'grant', 'AB', 'all',
  0, 200000,
  'Up to 200,000 CAD',
  null, '2027-03-01',
  $txt$Post-production and VFX grant under Alberta Made. Alberta publishes a maximum of 200,000 CAD with a recurring deadline of 1 March. The next listed close here is 1 March 2027.$txt$,
  $txt$Eligible Alberta post and VFX work as defined in the current Alberta Made guide.$txt$,
  'https://www.alberta.ca/alberta-made-screen-industries-program',
  'https://www.alberta.ca/alberta-made-screen-industries-program',
  false
),
(
  'alberta-made-development-grant',
  'Alberta Made: Development Grant',
  'Alberta Media Fund',
  'grant', 'AB', 'all',
  0, 55000,
  'Up to 55,000 CAD',
  null, '2027-03-01',
  $txt$Development grant under Alberta Made. Alberta publishes a maximum of 55,000 CAD with recurring deadlines of 1 March and 1 September. The next listed close here is 1 March 2027.$txt$,
  $txt$Alberta-based development of eligible screen projects. Confirm current intake dates and eligible costs on alberta.ca.$txt$,
  'https://www.alberta.ca/alberta-made-screen-industries-program',
  'https://www.alberta.ca/alberta-made-screen-industries-program',
  false
),
(
  'nfb-filmmaker-assistance-program',
  'Filmmaker Assistance Program',
  'National Film Board of Canada',
  'fund', 'national', 'all',
  null, null,
  'In-kind technical and post support; amount set per project',
  null, null,
  $txt$NFB program offering technical and post-production assistance to independent filmmakers. Support is typically in-kind studio, equipment, and expertise rather than a published cash award. Confirm current streams and studios on the NFB site.$txt$,
  $txt$Canadian independent filmmakers with projects that fit NFB studio mandates. Application routes differ by studio and region.$txt$,
  'https://www.nfb.ca/about/filmmaker-assistance/',
  'https://www.nfb.ca/about/filmmaker-assistance/',
  false
),
(
  'cbc-independent-producers',
  'CBC Independent Producers',
  'CBC/Radio-Canada',
  'fund', 'national', 'all',
  null, null,
  'Commissioning; licence and development terms set per project',
  null, null,
  $txt$CBC's independent production portal for licensed originals, including documentary and scripted pitches. This is a commissioning process, not a public cash grant with a published maximum. Netflix is not listed here as a standalone public grant; confirm any Netflix Canada or CMF partnership windows on those funder sites.$txt$,
  $txt$Canadian independent producers pitching eligible content to CBC. Follow the current Independent Producers guidelines for formats, rights, and submission windows.$txt$,
  'https://www.cbc.ca/independentproducers',
  'https://www.cbc.ca/independentproducers',
  false
),
(
  'indigenous-screen-office-story-fund',
  'Story Fund',
  'Indigenous Screen Office',
  'fund', 'national', 'all',
  null, null,
  'Development and production support; amounts set by current ISO guidelines',
  null, null,
  $txt$National Indigenous screen funding for development and production. ISO publishes program streams and intake dates on its site. Amounts vary by stream and year, so this card does not invent a maximum. Confirm the live guidelines before you apply.$txt$,
  $txt$Indigenous creators and companies as defined by ISO. Confirm Nation, residency, and rights requirements on the current program page.$txt$,
  'https://iso-bea.ca/',
  'https://iso-bea.ca/',
  false
),
(
  'ontario-film-television-tax-credit',
  'Ontario Film and Television Tax Credit',
  'Ontario Creates',
  'tax_credit', 'ON', 'all',
  null, null,
  '21.5% refundable credit on qualifying Ontario labour (published rate)',
  null, null,
  $txt$Refundable Ontario tax credit for eligible film and television productions. Ontario Creates publishes a 21.5% rate on qualifying Ontario labour expenditures. This is a tax credit, not a cash grant. Confirm current rates, caps, and CAVCO certification on the Ontario Creates site.$txt$,
  $txt$Qualifying Ontario productions that meet Canadian content and spend rules. A Canadian corporation and CAVCO Part A/B process typically apply. Confirm the live guide.$txt$,
  'https://www.ontariocreates.ca/tax-incentives/ofttc',
  'https://www.ontariocreates.ca/tax-incentives/ofttc',
  false
),
(
  'canadian-film-or-video-production-tax-credit',
  'Canadian Film or Video Production Tax Credit',
  'Canadian Heritage (CAVCO)',
  'tax_credit', 'national', 'all',
  null, null,
  '25% of qualified labour expenditure (published federal rate)',
  null, null,
  $txt$Federal refundable tax credit administered with CAVCO certification. Canadian Heritage publishes a 25% credit on qualified labour expenditure for eligible Canadian productions. Confirm current rates and the Part A and Part B process before you claim.$txt$,
  $txt$Canadian productions that meet CAVCO Canadian-content and corporation rules. This is a tax credit, not a public cash grant.$txt$,
  'https://www.canada.ca/en/canadian-heritage/services/funding/cavco-tax-credits/canadian-film-video-production.html',
  'https://www.canada.ca/en/canadian-heritage/services/funding/cavco-tax-credits/canadian-film-video-production.html',
  false
),
(
  'canadian-film-centre-programs',
  'Canadian Film Centre programs',
  'Canadian Film Centre',
  'lab', 'ON', 'emerging',
  null, null,
  'Labs and programs; fees and any support are set per intake',
  null, null,
  $txt$CFC runs writer, director, producer, and cinesphere labs in Toronto. Support, fees, and dates change by program and year. This card does not invent an award amount. Read the live program page before you apply.$txt$,
  $txt$Emerging and mid career Canadian screen talent as defined by each CFC program. Confirm citizenship, residency, and portfolio rules on the current intake.$txt$,
  'https://cfccreates.com/',
  'https://cfccreates.com/',
  false
),
(
  'banff-centre-film-media',
  'Film and Media residencies',
  'Banff Centre for Arts and Creativity',
  'residency', 'AB', 'all',
  null, null,
  'Residency; fees, scholarships, and dates are set per program',
  null, null,
  $txt$Banff Centre lists film and media residencies and workshops on its site. Length, cost, and any scholarship support change by program. Confirm the current calendar before you apply.$txt$,
  $txt$Artists and media makers who meet the posted program criteria. Some programs are open internationally; others prioritize Canadian applicants. Verify on the Banff Centre page.$txt$,
  'https://www.banffcentre.ca/film-media',
  'https://www.banffcentre.ca/film-media',
  false
)
on conflict (slug) do nothing;

-- Fill logos only when empty so admin-set URLs are kept.
update public.funding_opportunities set logo_url = '/funding-logos/canada-council.png'
  where slug = 'canada-council-artistic-creation' and coalesce(logo_url, '') = '';
update public.funding_opportunities set logo_url = '/funding-logos/telefilm.png'
  where slug = 'telefilm-talent-to-watch-2026-27' and coalesce(logo_url, '') = '';
update public.funding_opportunities set logo_url = '/funding-logos/cmf.png'
  where slug = 'cmf-innovation-experimentation' and coalesce(logo_url, '') = '';
update public.funding_opportunities set logo_url = '/funding-logos/ontario-creates.png'
  where slug in ('ontario-creates-film-fund-production', 'ontario-film-television-tax-credit')
    and coalesce(logo_url, '') = '';
update public.funding_opportunities set logo_url = '/funding-logos/creative-bc.png'
  where slug = 'creative-bc-production-program-2026-27' and coalesce(logo_url, '') = '';
update public.funding_opportunities set logo_url = '/funding-logos/nfb.png'
  where slug = 'nfb-filmmaker-assistance-program' and coalesce(logo_url, '') = '';
update public.funding_opportunities set logo_url = '/funding-logos/cbc.png'
  where slug = 'cbc-independent-producers' and coalesce(logo_url, '') = '';
update public.funding_opportunities set logo_url = '/funding-logos/iso.png'
  where slug = 'indigenous-screen-office-story-fund' and coalesce(logo_url, '') = '';
update public.funding_opportunities set logo_url = '/funding-logos/canada.png'
  where slug = 'canadian-film-or-video-production-tax-credit' and coalesce(logo_url, '') = '';
update public.funding_opportunities set logo_url = '/funding-logos/cfc.png'
  where slug = 'canadian-film-centre-programs' and coalesce(logo_url, '') = '';
