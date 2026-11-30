import { formatDay } from "./dates";

/** "Domingo, 06 de dezembro de 2026, no culto das 18h". Sem data definida, não inventa uma. */
export function eventLine(edition: { eventDate: string | null; eventTime: string | null; locationName: string | null }): string {
  if (!edition.eventDate) return "Data da cerimônia a confirmar.";
  const day = formatDay(edition.eventDate);
  const capitalized = day.charAt(0).toLocaleUpperCase("pt-BR") + day.slice(1);
  const time = edition.eventTime ? `, no culto das ${edition.eventTime.replace(/:00$/, "")}h` : "";
  return `${capitalized}${time}${edition.locationName ? ` · ${edition.locationName}` : ""}.`;
}
