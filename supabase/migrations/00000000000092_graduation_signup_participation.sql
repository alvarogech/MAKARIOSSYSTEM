-- Quem se inscreve escolhe: participar da cerimonia ou receber apenas o certificado.
-- As inscricoes anteriores a esta escolha foram feitas para a cerimonia, por isso o padrao.
alter table public.graduation_signups
  add column if not exists participation text not null default 'cerimonia'
  check (participation in ('cerimonia', 'so_certificado'));

-- A coordenacao tambem pode ajustar (por exemplo, quando o aluno avisa pelo WhatsApp).
grant update (participation) on public.graduation_signups to authenticated;
