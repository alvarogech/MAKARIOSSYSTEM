-- Identidade da inscricao: a PESSOA e o CPF; cada pessoa tem o seu e-mail e o seu WhatsApp.
--
-- Regra (a mesma do app, agora tambem no banco, para valer em qualquer via: formulario, edicao
-- pela coordenacao, importacao, corrida de dois envios):
--   * uma inscricao VIVA (pendente ou aprovada) nao pode usar e-mail ou WhatsApp que ja estejam
--     em outra inscricao viva do MESMO semestre;
--   * nem em outra inscricao viva de OUTRO semestre cujo CPF seja diferente (outra pessoa).
--   * a mesma pessoa (mesmo CPF) pode se inscrever de novo em outro semestre com os mesmos dados.
--
-- So confere quando o dado MUDA ou a inscricao passa a ser viva: as 15 repeticoes que ja existem
-- nao travam edicoes que nao mexem em e-mail ou telefone; elas so podem ser corrigidas (trocando o
-- dado), nunca repetidas de novo.
--
-- Reversao: drop trigger enrollment_requests_identity_guard on public.enrollment_requests;
--           drop function private.guard_enrollment_identity(), private.phone_key(text);

-- Chave do telefone: DDD + 8 ultimos digitos (sem codigo do pais e sem o 9 extra). Igual a phoneKey() do app.
create or replace function private.phone_key(p text)
returns text
language sql
immutable
as $$
  select case
    when length(d) >= 10 then left(d, 2) || right(d, 8)
    else null
  end
  from (
    select case
      when length(regexp_replace(coalesce(p, ''), '\D', '', 'g')) >= 12 and regexp_replace(coalesce(p, ''), '\D', '', 'g') like '55%'
        then substr(regexp_replace(coalesce(p, ''), '\D', '', 'g'), 3)
      else regexp_replace(coalesce(p, ''), '\D', '', 'g')
    end as d
  ) x;
$$;

create or replace function private.guard_enrollment_identity()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  v_email text := lower(btrim(coalesce(new.email, '')));
  v_phone text := private.phone_key(new.phone);
  v_live_before boolean := tg_op = 'UPDATE' and old.status in ('pending', 'approved');
begin
  if new.status not in ('pending', 'approved') then
    return new;
  end if;

  if v_email <> '' and (not v_live_before or lower(btrim(coalesce(old.email, ''))) is distinct from v_email) then
    -- Serializa envios simultaneos do mesmo e-mail (a corrida passaria pela conferencia dos dois lados).
    perform pg_advisory_xact_lock(hashtext('enrollment_email:' || v_email));
    if exists (
      select 1 from public.enrollment_requests o
      where o.id <> new.id
        and o.status in ('pending', 'approved')
        and lower(btrim(o.email)) = v_email
        and (o.season_id = new.season_id or o.cpf_hash <> new.cpf_hash)
    ) then
      raise exception 'Este e-mail já foi usado em outra inscrição. Cada pessoa precisa de um e-mail só dela.'
        using errcode = '23505', hint = 'email';
    end if;
  end if;

  if v_phone is not null
     and (not v_live_before or private.phone_key(old.phone) is distinct from v_phone) then
    perform pg_advisory_xact_lock(hashtext('enrollment_phone:' || v_phone));
    if exists (
      select 1 from public.enrollment_requests o
      where o.id <> new.id
        and o.status in ('pending', 'approved')
        and private.phone_key(o.phone) = v_phone
        and (o.season_id = new.season_id or o.cpf_hash <> new.cpf_hash)
    ) then
      raise exception 'Este WhatsApp já está em outra inscrição, de outra pessoa. Cada pessoa precisa de um número só dela.'
        using errcode = '23505', hint = 'phone';
    end if;
  end if;

  return new;
end;
$$;

revoke all on function private.guard_enrollment_identity() from public, anon, authenticated;
revoke all on function private.phone_key(text) from public, anon, authenticated;

drop trigger if exists enrollment_requests_identity_guard on public.enrollment_requests;
create trigger enrollment_requests_identity_guard
  before insert or update of email, phone, status on public.enrollment_requests
  for each row execute function private.guard_enrollment_identity();
