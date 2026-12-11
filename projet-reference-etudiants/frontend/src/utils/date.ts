/**
 * Affiche une date ISO (AAAA-MM-JJ) au format français JJ/MM/AAAA.
 * On évite new Date() pour ne pas subir de décalage de fuseau horaire.
 */
export function formatDate(isoDate: string | null): string {
  if (!isoDate) {
    return "—";
  }

  const [year, month, day] = isoDate.split("-");
  if (!year || !month || !day) {
    return isoDate;
  }

  return `${day}/${month}/${year}`;
}

/** Date du jour au format AAAA-MM-JJ, utilisée pour le max du champ date. */
export function todayIso(): string {
  const now = new Date();
  const offset = now.getTimezoneOffset();
  return new Date(now.getTime() - offset * 60_000).toISOString().slice(0, 10);
}
