import { BRAND } from '../brand';

/**
 * Texts shared by the whole app, in German (Switzerland): «ss» instead of «ß», one person
 * addressed with «du». Each feature keeps its own texts in `features/<name>/messages.ts`;
 * `messages.test.ts` checks all of them.
 */
export const messages = {
  appName: BRAND.name,
  loading: 'Wird geladen …',
  navLabel: 'Hauptnavigation',
  update: {
    text: 'Eine neue Version ist bereit.',
    action: 'Neu laden',
    dismiss: 'Später',
  },
  skipToContent: 'Zum Inhalt springen',
  nav: {
    today: 'Heute',
    add: 'Erfassen',
    stock: 'Lager',
    purchasing: 'Einkauf',
    areas: 'Wo ist was?',
    articles: 'Artikel',
    suppliers: 'Lieferanten',
    recipes: 'Rezepte',
    production: 'Produktion',
    plan: 'Menüplan',
    dispatch: 'Auslieferung',
    menu: 'Speisekarte',
    numbers: 'Zahlen',
    haccp: 'Selbstkontrolle',
    more: 'Mehr',
    settings: 'Einstellungen',
    groups: {
      kitchen: 'Küche',
      stock: 'Lager',
      control: 'Kontrolle',
    },
  },
  shortcuts: {
    title: 'Tastenkürzel',
    rowDetail: 'Mit der Tastatur schneller unterwegs',
    intro: 'Die Kürzel gelten, solange du nicht in einem Feld schreibst.',
    general: 'Allgemein',
    goTo: 'Gehe zu',
    goToHint: 'Drücke zuerst G, dann den Buchstaben.',
    search: 'Suchen',
    add: 'Erfassen',
    help: 'Diese Liste zeigen',
    or: 'oder',
    then: 'dann',
  },
  actions: {
    save: 'Sichern',
    cancel: 'Abbrechen',
    done: 'Fertig',
    edit: 'Bearbeiten',
    remove: 'Löschen',
    add: 'Hinzufügen',
    back: 'Zurück',
    close: 'Schliessen',
    undo: 'Rückgängig',
    search: 'Suchen',
    print: 'Drucken',
    showAll: 'Alle anzeigen',
    choose: 'Auswählen',
    confirm: 'Bestätigen',
  },
  defaults: {
    businessName: 'Mein Betrieb',
    memberName: 'Ich',
    areas: { cold: 'Kühlzelle', frozen: 'Tiefkühlzelle', dry: 'Trockenlager' },
  },
  placeholder: {
    text: 'Dieser Bereich ist in Arbeit.',
  },
  // «Auslieferung» is hidden in 1.0 (ADR-0037); its address stays calm.
  dispatchLater: {
    text: 'Kommt in einer späteren Version.',
  },
  errors: {
    title: 'Das hat nicht geklappt',
    text: 'Die Seite konnte nicht angezeigt werden. Deine Daten sind auf dem Gerät und unverändert.',
    reload: 'Neu laden',
    home: 'Heute öffnen',
    updating: 'Neue Version',
    updatingText: 'Die App wird aktualisiert …',
    storage:
      'Der Speicher des Geräts ist nicht erreichbar. Öffne die App in einem normalen Fenster, nicht im privaten Modus.',
    notFoundTitle: 'Nicht gefunden',
    notFoundText: 'Diesen Eintrag gibt es nicht mehr.',
    codes: {
      not_found: 'Diesen Eintrag gibt es nicht mehr.',
      invalid: 'Diese Angabe passt nicht. Prüfe die Menge und versuche es noch einmal.',
      duplicate_name: 'Diesen Namen gibt es schon.',
      in_use: 'Das wird noch verwendet und kann nicht gelöscht werden.',
      insufficient_stock: 'Dafür ist zu wenig an Lager.',
      not_allowed: 'Das ist in diesem Zustand nicht möglich.',
    },
    unknown: 'Das hat nicht geklappt. Versuche es noch einmal.',
  },
} as const;
