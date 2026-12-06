/** Fout met een bericht dat al geschikt is om aan de gebruiker te tonen. */
export class AppError extends Error {}

const MESSAGES: Record<string, string> = {
  'auth/invalid-credential': 'E-mailadres of wachtwoord klopt niet.',
  'auth/wrong-password': 'E-mailadres of wachtwoord klopt niet.',
  'auth/user-not-found': 'E-mailadres of wachtwoord klopt niet.',
  'auth/invalid-email': 'Dit is geen geldig e-mailadres.',
  'auth/missing-email': 'Vul je e-mailadres in.',
  'auth/missing-password': 'Vul je wachtwoord in.',
  'auth/user-disabled': 'Dit account is uitgeschakeld.',
  'auth/too-many-requests': 'Te veel pogingen. Wacht even en probeer het dan opnieuw.',
  'auth/network-request-failed': 'Geen verbinding. Controleer je internet en probeer het opnieuw.',
  'auth/invalid-api-key': 'De Firebase-configuratie klopt niet. Controleer het .env-bestand.',
  'permission-denied': 'Geen toegang. Is jouw e-mailadres toegevoegd in de Firestore-regels?',
  unauthenticated: 'Je bent niet (meer) ingelogd. Log opnieuw in.',
  unavailable: 'Geen verbinding met de server. Je wijzigingen worden verstuurd zodra je weer online bent.',
  'deadline-exceeded': 'De server reageert te traag. Probeer het opnieuw.',
  'resource-exhausted': 'Het gebruikslimiet van Firebase is bereikt. Probeer het later opnieuw.',
  'not-found': 'Dit item bestaat niet meer.',
  aborted: 'Iemand anders wijzigde dit tegelijk. Probeer het opnieuw.',
  'failed-precondition': 'De actie kon niet worden uitgevoerd. Probeer het opnieuw.',
};

export function errorMessage(err: unknown): string {
  if (err instanceof AppError) return err.message;
  const code =
    typeof err === 'object' && err !== null && 'code' in err
      ? String((err as { code: unknown }).code).replace(/^firestore\//, '')
      : '';
  if (code && MESSAGES[code]) return MESSAGES[code];
  return 'Er ging iets mis. Probeer het opnieuw.';
}
