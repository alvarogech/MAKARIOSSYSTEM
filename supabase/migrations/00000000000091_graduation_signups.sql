-- Inscricao para a cerimonia de formatura.
--
-- Diferente do convite da Central (so para aptos), aqui o proprio formando se
-- inscreve por um link: quem cursou o Voz neste semestre (logado, com a
-- conferencia de frequencia e prova na hora) e quem cursou em semestre anterior
-- (pagina publica, sem login, que so vale depois de aprovada pela coordenacao).
-- Quem grava e sempre o servidor (service_role), depois de conferir; o navegador
-- nunca escreve aqui nem decide a propria situacao.

alter table public.graduation_editions
  add column if not exists signups_open boolean not null default false,
  add column if not exists contact_phone text check (contact_phone is null or contact_phone ~ '^[0-9]{10,13}$'),
  add column if not exists contact_name text check (contact_name is null or char_length(contact_name) <= 80);

create table if not exists public.graduation_signups (
  id uuid primary key default gen_random_uuid(),
  edition_id uuid not null references public.graduation_editions (id) on delete restrict,
  student_id uuid references public.profiles (id) on delete restrict,
  enrollment_request_id uuid references public.enrollment_requests (id) on delete set null,
  origin text not null check (origin in ('aluno_atual', 'semestre_anterior')),
  -- Como deve sair no certificado.
  full_name text not null check (char_length(full_name) between 5 and 160),
  phone text not null check (phone ~ '^[0-9]{10,13}$'),
  cpf_hash text,
  cpf_last4 text check (cpf_last4 is null or cpf_last4 ~ '^[0-9]{4}$'),
  -- Declaracoes de quando cursou (a coordenacao confere).
  essencia_when text check (essencia_when is null or char_length(essencia_when) <= 120),
  caminho_when text check (caminho_when is null or char_length(caminho_when) <= 120),
  voz_when text check (voz_when is null or char_length(voz_when) <= 120),
  note text check (note is null or char_length(note) <= 1000),
  status text not null check (status in ('confirmada', 'pendente', 'recusada')),
  pendencies text[] not null default '{}'
    check (pendencies <@ array['frequencia', 'avaliacao', 'sem_voz', 'conferir_historico']::text[]),
  reviewed_by uuid references auth.users (id) on delete set null,
  reviewed_at timestamptz,
  review_note text check (review_note is null or char_length(review_note) <= 500),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint graduation_signups_has_identity check (student_id is not null or cpf_hash is not null)
);
-- Uma inscricao por pessoa em cada edicao: por conta e, sem conta, por CPF.
create unique index if not exists graduation_signups_student
  on public.graduation_signups (edition_id, student_id) where student_id is not null;
create unique index if not exists graduation_signups_cpf_anterior
  on public.graduation_signups (edition_id, cpf_hash) where origin = 'semestre_anterior';
create index if not exists graduation_signups_edition on public.graduation_signups (edition_id, status);

drop trigger if exists graduation_signups_updated_at on public.graduation_signups;
create trigger graduation_signups_updated_at before update on public.graduation_signups
  for each row execute function public.set_updated_at();

alter table public.graduation_signups enable row level security;
revoke all on public.graduation_signups from anon, authenticated;
grant select on public.graduation_signups to authenticated;
grant update (status, reviewed_by, reviewed_at, review_note) on public.graduation_signups to authenticated;
grant all on public.graduation_signups to service_role;

drop policy if exists graduation_signups_staff_select on public.graduation_signups;
create policy graduation_signups_staff_select on public.graduation_signups for select to authenticated
  using (public.has_role('coordinator') or public.has_role('admin'));
drop policy if exists graduation_signups_staff_update on public.graduation_signups;
create policy graduation_signups_staff_update on public.graduation_signups for update to authenticated
  using (public.has_role('coordinator') or public.has_role('admin'))
  with check (public.has_role('coordinator') or public.has_role('admin'));
drop policy if exists graduation_signups_student_select_own on public.graduation_signups;
create policy graduation_signups_student_select_own on public.graduation_signups for select to authenticated
  using (student_id = auth.uid());

-- Link secreto para a organizacao do evento acompanhar a lista (so nomes e situacao).
-- Guarda-se apenas o hash do codigo; a coordenacao gera um novo ou desativa quando quiser.
create table if not exists public.graduation_share_links (
  id uuid primary key default gen_random_uuid(),
  edition_id uuid not null references public.graduation_editions (id) on delete restrict,
  token_hash text not null unique,
  created_by uuid references auth.users (id) on delete set null,
  created_at timestamptz not null default now(),
  revoked_at timestamptz
);
create index if not exists graduation_share_links_edition on public.graduation_share_links (edition_id) where revoked_at is null;

alter table public.graduation_share_links enable row level security;
revoke all on public.graduation_share_links from anon, authenticated;
grant select, insert, update on public.graduation_share_links to authenticated;
grant all on public.graduation_share_links to service_role;

drop policy if exists graduation_share_links_staff on public.graduation_share_links;
create policy graduation_share_links_staff on public.graduation_share_links for all to authenticated
  using (public.has_role('coordinator') or public.has_role('admin'))
  with check (public.has_role('coordinator') or public.has_role('admin'));
