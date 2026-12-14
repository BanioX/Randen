/**
 * Texts of «Verkäufe» (de-CH, «ss», «du»): sales typed in by hand, the margin per dish and the
 * menu engineering. Calm and exact; amounts arrive formatted (`useMoney`).
 */

const portions = (n: number) => (n === 1 ? '1 Portion' : `${String(n)} Portionen`);

export const salesMessages = {
  title: 'Verkäufe',
  back: 'Zahlen',
  errorTitle: 'Die Verkäufe konnten nicht geladen werden.',
  portions,
  /** The page of one day: its sales, added, changed and removed here. */
  day: {
    add: 'Verkauf erfassen',
    previous: 'Vortag',
    next: 'Nächster Tag',
    today: 'Heute',
    pick: 'Tag',
    weekdays: ['So', 'Mo', 'Di', 'Mi', 'Do', 'Fr', 'Sa'],
    total: 'Umsatz an diesem Tag',
    totalText: (count: number, amount: string) =>
      `${count === 1 ? '1 Eintrag' : `${String(count)} Einträge`}, ${amount} inklusive Mehrwertsteuer`,
    list: 'Verkäufe des Tages',
    line: (n: number, price: string) => `${portions(n)} à ${price}`,
    labelOnly: 'Ohne Gericht',
    empty: {
      title: 'Kein Verkauf an diesem Tag',
      text: 'Erfasse, was verkauft wurde: je Gericht mit Portionen und Preis, oder den Umsatz ohne Gericht.',
    },
    margins: 'Margen ansehen',
  },
  sheet: {
    createTitle: 'Verkauf erfassen',
    editTitle: 'Verkauf ändern',
    kind: 'Was wurde verkauft',
    dish: 'Gericht',
    noDish: 'Ohne Gericht',
    recipe: 'Gericht',
    label: 'Bezeichnung',
    labelHint: 'Zum Beispiel «Getränke» oder «Bankett Müller».',
    day: 'Tag',
    portions: 'Portionen',
    price: 'Preis pro Portion',
    priceHint: 'Mit Mehrwertsteuer. Bei einem Gericht steht sein Preis schon drin.',
    priceFor: (name: string, price: string) => `${name}: ${price}`,
    save: 'Sichern',
    cancel: 'Abbrechen',
    remove: 'Verkauf entfernen',
    removeTitle: 'Verkauf entfernen?',
    removeText: (name: string) =>
      `«${name}» verschwindet aus den Verkäufen. Das Lager ändert sich dadurch nicht.`,
    keep: 'Behalten',
    saved: (name: string) => `«${name}» erfasst`,
    changed: (name: string) => `«${name}» geändert`,
    removed: (name: string) => `«${name}» entfernt`,
    dishGone:
      'Das Gericht dieses Verkaufs gibt es nicht mehr. Der Verkauf bleibt, wie er ist. Du kannst ihn nur noch entfernen.',
    dishMissing: 'Wähle ein Gericht aus.',
    labelMissing: 'Gib eine Bezeichnung ein.',
    priceMissing: 'Gib den Preis pro Portion ein.',
    portionsMissing: 'Gib die Portionen ein.',
  },
  period: {
    label: 'Zeitraum',
    week: '7 Tage',
    days: '30 Tage',
    month: 'Monat',
  },
  /** «Margen»: the contribution margin per dish from the costing and the sales. */
  margins: {
    title: 'Margen',
    lead: (amount: string) => `Umsatz der Gerichte ohne Mehrwertsteuer: ${amount}.`,
    leadMargin: (amount: string) =>
      `Deckungsbeitrag, wo der Wareneinsatz vollständig ist: ${amount}.`,
    table: 'Deckungsbeitrag je Gericht',
    dish: 'Gericht',
    portions: 'Portionen',
    revenue: 'Umsatz netto',
    cost: 'Wareneinsatz',
    margin: 'Deckungsbeitrag',
    share: 'Wareneinsatz in %',
    noPrice: (names: string) => `Ohne Preis für ${names}`,
    noIngredients: 'Ohne Zutaten im Rezept',
    unknownDish: 'Gelöschtes Gericht',
    incomplete: (n: number) =>
      n === 1
        ? 'Bei einem Gericht fehlt der Wareneinsatz. Sein Deckungsbeitrag steht nicht in der Summe.'
        : `Bei ${String(n)} Gerichten fehlt der Wareneinsatz. Der Deckungsbeitrag dieser Gerichte steht nicht in der Summe.`,
    incompleteAction: 'Preise in den Artikeln ergänzen',
    withoutDish: (count: number, amount: string) =>
      `${count === 1 ? '1 Eintrag' : `${String(count)} Einträge`} ohne Gericht: ${amount} Umsatz netto. Ohne Rezept gibt es dazu keinen Deckungsbeitrag.`,
    totals: 'Summe mit vollständigem Wareneinsatz',
    empty: {
      title: 'Noch keine Verkäufe in diesem Zeitraum',
      text: 'Ohne Verkäufe gibt es keinen Deckungsbeitrag. Erfasse, was du verkauft hast.',
      action: 'Verkäufe erfassen',
    },
    engineering: 'Menu-Engineering',
  },
  /** «Menu-Engineering»: every dish placed by how often it sells and what a portion earns. */
  engineering: {
    title: 'Menu-Engineering',
    lead: (count: number, sold: string) =>
      `${count === 1 ? '1 Gericht' : `${String(count)} Gerichte`} mit ${sold} verkauft.`,
    rule: (threshold: string, average: string) =>
      `Beliebt ist ein Gericht ab ${threshold} aller Portionen. Rentabel ist es ab ${average} Deckungsbeitrag je Portion, dem Durchschnitt der verkauften Portionen.`,
    table: 'Gerichte nach Beliebtheit und Deckungsbeitrag',
    dish: 'Gericht',
    portions: 'Portionen',
    share: 'Anteil',
    margin: 'Deckungsbeitrag je Portion',
    kind: 'Einordnung',
    advice: 'Was jetzt',
    without: (names: string) => `Nicht eingeordnet, weil der Wareneinsatz fehlt: ${names}.`,
    empty: {
      title: 'Noch nichts einzuordnen',
      text: 'Das Menu-Engineering braucht Verkäufe mit vollständigem Wareneinsatz.',
      action: 'Verkäufe erfassen',
    },
    detailedOnly: {
      title: 'Nur in der Ansicht «Erweitert»',
      text: 'Das Menu-Engineering ist eine Auswertung. Schalte unter «Einstellungen» die Ansicht «Erweitert» ein, um es zu sehen.',
      action: 'Zu den Einstellungen',
    },
  },
} as const;
