export const locales = ["fr", "en"] as const;
export type Locale = (typeof locales)[number];
export const defaultLocale: Locale = "fr";

export function isLocale(value: unknown): value is Locale {
  return value === "fr" || value === "en";
}

export function localize(lang: Locale, path = "/") {
  if (path.startsWith("/#")) return `/${lang}${path.slice(1)}`;
  if (path === "/") return `/${lang}`;
  return `/${lang}${path}`;
}

const fr = {
  meta: {
    title: "HerSmash · Dimanche 14 mars 2027",
    description:
      "HerSmash — tournoi de badminton pour les filles et les femmes, le 14 mars 2027 à la Salle Omnisports du Vieux-Moulin, Lausanne. Entraînements, matchs, podium et apéro.",
    registerTitle: "Inscription",
    verifyTitle: "Vérifier l’e-mail",
  },
  nav: {
    day: "La journée",
    info: "Infos",
    project: "Le projet",
    partners: "Partenaires",
    rules: "Règles",
    register: "S’inscrire",
    menu: "Menu",
    close: "Fermer",
    orgSpace: "Espace organisation",
  },
  hero: {
    ribbon: "Lausanne 2027",
    subtitle: "Tournoi et journée d’entraînement dédiés aux filles et aux femmes",
    when: "Quand",
    dateLabel: "Dimanche 14 mars 2027",
    where: "Où",
    venueShort: "Vieux-Moulin",
    cta: "Je m’inscris",
    programme: "Voir le programme",
    logoAlt: "Logo HerSmash — badge rond avec volant rose et bordeaux, Women’s Badminton Community, Lausanne 2027",
  },
  schedule: {
    kicker: "La journée",
    title: "Un dimanche, plusieurs formats",
    intro:
      "Programme indicatif. Les horaires des tableaux seront communiqués après la clôture des inscriptions.",
    items: [
      {
        title: "Accueil",
        detail: "Ouverture de la salle, remise des dossards, paiement sur place (espèces ou TWINT) et café.",
      },
      {
        title: "Entraînements",
        detail:
          "Séance destinée principalement aux débutantes. Les joueuses des autres niveaux sont également les bienvenues.",
      },
      {
        title: "Matchs",
        detail:
          "Tournoi en double, en trois catégories : débutantes, intermédiaires et avancées. Les tableaux seront publiés selon les inscriptions.",
      },
      {
        title: "Pause déjeuner et présentations",
        detail: "Pause de midi, suivie des présentations.",
      },
      {
        title: "Matchs et podium",
        detail: "Reprise des matchs, puis cérémonie du podium et remise des prix.",
      },
      {
        title: "Apéro",
        detail: "Réception de clôture. Inscription séparée (CHF 10.–).",
      },
    ],
    doubles: "Double",
    training: "Entraînement",
    aperitif: "Apéro",
    doublesNote: "Vous pouvez indiquer une partenaire, ou on vous en trouve une.",
    aperitifNote: "Optionnel. Ouvert aussi aux accompagnantes.",
    footnote:
      "Tournoi en double uniquement, en trois niveaux : débutante, intermédiaire, avancée. On peut aussi s’inscrire seulement à l’apéro. Les inscriptions ferment le {date} à {time}.",
    rulesLink: "Nouvelle au badminton ? Les règles en 2 minutes →",
  },
  venue: {
    kicker: "Infos pratiques",
    transport: "Transports.",
    parking: "Parking.",
    accessibility: "Accessibilité.",
    capacity: "Capacité.",
    bus: "Arrêt Casernes — bus tl 1, 3 et 20 (depuis la gare CFF, les lignes 3 et 20 sont les plus directes).",
    parkingText:
      "Aucune place devant la salle. Parkings du Vélodrome ou du Stade olympique, à environ 5 minutes à pied. Privilégiez les transports publics.",
    accessibilityText: "Accès à la salle et aux gradins pour les personnes à mobilité réduite.",
    capacityText:
      "{n} participantes maximum. Les inscriptions ferment le jour même, à l’ouverture de la salle.",
    maps: "Ouvrir dans Google Maps",
    mapTitle: "Carte de la Salle Omnisports du Vieux-Moulin",
  },
  project: {
    kicker: "Le projet",
    title: "Un tournoi, et une communauté qui dure",
    factsTitle: "Le constat",
    facts:
      "Au plus haut niveau, les femmes écrivent l’histoire du badminton. En Suisse, elles restent minoritaires : environ 37 % des rôles, joueuses, entraîneuses ou arbitres. À partir de la saison 2027-2028, chaque rencontre de Ligue nationale A comptera deux simples dames et deux doubles mixtes. Les clubs auront besoin de plus de joueuses — maintenant.",
    ambitionTitle: "L’ambition",
    ambition:
      "HerSmash n’est qu’un premier pas. Nous voulons un lieu où les filles et les femmes se sentent à l’aise, aussi bien pour jouer que pour tisser des liens : matchs avec des joueuses de haut niveau, discussions, démonstration, Polaroids, cadeaux, apéro. À plus long terme, une association dédiée, des événements réguliers, des modèles inspirants.",
    tagline: "Plus de filles. Plus de femmes. Plus de badminton.",
  },
  partners: {
    kicker: "Partenaires",
    title: "Devenez partenaire du tournoi",
    intro:
      "En soutenant HerSmash, vous vous associez à une initiative locale : la promotion du sport des femmes. Les fonds sont dédiés au développement du projet. Les dons en nature (boissons, goodies, prix, matériel) sont les bienvenus.",
    from: "dès {price}",
    cta: "Écrire pour un partenariat",
    mailSubject: "Partenariat HerSmash",
    tiers: {
      bronze: {
        name: "Bronze",
        perks: [
          "Remerciement sur nos réseaux sociaux",
          "Mention lors des discours d’ouverture et de clôture",
          "Logo sur les affiches et flyers",
        ],
      },
      silver: {
        name: "Argent",
        perks: [
          "Tous les avantages Bronze",
          "Publication dédiée sur nos réseaux sociaux",
          "Invitation à l’apéro du tournoi",
          "Panneau ou banderole dans la salle",
        ],
      },
      gold: {
        name: "Or",
        perks: [
          "Tous les avantages Argent",
          "Logo sur le t-shirt officiel",
          "Logo sur le cadre du photobooth",
          "Remise des prix en votre nom",
        ],
      },
    },
  },
  register: {
    ribbon: "Inscription",
    title: "Rejoindre HerSmash",
    intro:
      "{date}, {start}–{end}, {venue}. Les inscriptions ferment le jour du tournoi, à l’ouverture de la salle. Paiement sur place, en espèces ou par TWINT.",
    insuranceTitle: "Avis",
    insurance:
      "L’inscription ne comprend pas de couverture d’assurance. Celle-ci relève de la responsabilité de chaque participante.",
    closedTitle: "Inscriptions fermées",
    closedBody: "Rendez-vous le {date} au Vieux-Moulin.",
    fullTitle: "Complet",
    fullBody: "Les {n} places sont prises. Écrivez-nous pour la liste d’attente :",
    firstName: "Prénom",
    lastName: "Nom",
    email: "E-mail",
    emailCodeHelp: "Nous envoyons un code à 6 chiffres à cette adresse pour confirmer l’inscription.",
    phone: "Téléphone",
    club: "Club (optionnel)",
    events: "Épreuves",
    eventsHelp: "Le tournoi se joue uniquement en double.",
    doublesLabel: "Je joue en double",
    trainingLabel: "Je participe à l’entraînement",
    trainingHelp: "08h15 – 09h15. Gratuit.",
    free: "Gratuit",
    level: "Niveau",
    levelHelp: "Choisissez le niveau qui vous correspond, votre partenaire devrait être du même niveau.",
    levels: {
      beginner: { label: "Débutante", hint: "Peu ou pas d’expérience, je joue pour le plaisir" },
      intermediate: {
        label: "Intermédiaire",
        hint: "Je joue régulièrement et connais les règles et les coups de base",
      },
      advanced: { label: "Avancée", hint: "Je joue en club ou en compétition" },
    },
    partner: "Partenaire de double (si déjà connue)",
    partnerPlaceholder: "Prénom Nom — ou laissez vide",
    aperitifLabel: "Je m’inscris à l’apéro",
    aperitifHelp: "16h00 – 17h30, après le podium.",
    photoConsentLabel: "J’accepte d’être photographiée",
    photoConsentHelp:
      "Les photos du tournoi pourront être utilisées sur les réseaux sociaux de HerSmash.",
    summary: "Votre inscription",
    remaining: "{remaining} places restantes sur {capacity}",
    pickOne: "Choisissez au moins une option.",
    toBring: "À préparer",
    payOnsite: "Pas de paiement en ligne. Le jour du tournoi, apportez ce montant à l’accueil — espèces ou TWINT.",
    submit: "Recevoir le code",
    saving: "Envoi du code…",
    genericError: "Une erreur est survenue.",
  },
  thanks: {
    ribbon: "C’est dans la raquette",
    title: "Merci",
    body: "Votre inscription est enregistrée. Rendez-vous le 14 mars au Vieux-Moulin.",
    amountLabel: "À préparer le jour J",
    payHint: "Paiement à l’accueil, en espèces ou par TWINT.",
    back: "Retour à l’accueil",
    mail: {
      subject: "HerSmash — inscription confirmée · 14 mars 2027",
      hello: "Bonjour {name},",
      intro: "Votre inscription est confirmée. Nous avons hâte de vous retrouver au Vieux-Moulin.",
      whenLabel: "Quand",
      when: "{date}, {start}–{end}",
      whereLabel: "Où",
      maps: "Itinéraire",
      entry: "Votre inscription",
      amount: "À préparer à l’accueil : {amount} (espèces ou TWINT)",
      calendar: "Ajoutez HerSmash à votre agenda :",
      calendarGoogle: "Ouvrir dans Google Agenda",
      calendarIcs:
        "Un fichier .ics est joint à cet e-mail — ouvrez-le pour l’ajouter à Apple Agenda, Outlook ou un autre calendrier.",
      bye: "À dimanche !",
      signoff: "HerSmash · {org}",
    },
  },
  calendar: {
    summary: "HerSmash 2027",
    description:
      "HerSmash — tournoi de badminton pour les filles et les femmes.\n{date}, {start}–{end}\n{venue}\n{address}, {city}\nPaiement à l’accueil, espèces ou TWINT.\n{url}",
  },
  verify: {
    ribbon: "Vérification",
    title: "Votre code e-mail",
    sent: "Un code à 6 chiffres a été envoyé à {email}.",
    label: "Code",
    submit: "Valider",
    checking: "Vérification…",
    resend: "Renvoyer le code",
    resendIn: "Renvoyer dans {s} s",
    wrongEmail: "Mauvaise adresse ? Recommencer",
    devHint: "Mode local : le code n’est pas envoyé par e-mail. Utilisez {code}.",
    missing: "Inscription introuvable. Recommencez le formulaire.",
    email: {
      subject: "Votre code HerSmash : {code}",
      hello: "Bonjour,",
      body: "Voici votre code pour confirmer l’inscription HerSmash : {code}",
      expiry: "Il expire dans 15 minutes.",
      ignore: "Si vous n’êtes pas à l’origine de cette demande, ignorez cet e-mail.",
    },
  },
  admin: {
    title: "Organisation",
    password: "Mot de passe",
    enter: "Entrer",
    denied: "Accès refusé.",
    list: "Inscriptions",
    stats: "{taken} / {capacity} places · {remaining} restantes",
    export: "Exporter CSV",
    cols: ["Nom", "Contact", "Niveau", "Épreuves", "Entraînement", "Photos", "Montant", "Statut"],
    photoYes: "Oui",
    photoNo: "Non",
    statusLabel: {
      confirmed: "À payer sur place",
      demo: "Démo",
      paid: "Payé",
      pending: "En attente",
      cancelled: "Annulé",
      unverified: "E-mail à confirmer",
    },
    with: "avec {name}",
    qrTitle: "QR pour les flyers",
    qrIntro:
      "À coller sur les affiches : le QR d’accueil ouvre le site (FR/EN selon le téléphone). Le QR inscription va directement au formulaire.",
    qrHome: "Accueil du site",
    qrRegister: "Formulaire d’inscription",
    qrLockup: "Bloc flyer bilingue (SVG)",
    qrSvg: "Télécharger SVG",
    qrPng: "Télécharger PNG",
    qrPrint: "Imprimez le QR à 3–4 cm minimum, sur fond blanc, avec sa marge.",
    qrLocalhost:
      "Attention : ces QR pointent encore vers {url}. Pour les flyers, mettez l’adresse publique dans QR_SITE_URL puis lancez bun run qr.",
  },
  footer: {
    organisation: "Organisation",
    contact: "Contact",
  },
  errors: {
    incomplete: "Formulaire incomplet.",
    firstName: "Indiquez votre prénom.",
    lastName: "Indiquez votre nom.",
    email: "Adresse e-mail invalide.",
    phone: "Numéro de téléphone invalide.",
    level: "Choisissez votre niveau.",
    events: "Choisissez l’entraînement, le double et/ou l’apéro.",
    closed: "Les inscriptions sont fermées.",
    full: "Le tournoi est complet.",
    payment: "Impossible de créer la session de paiement.",
    server: "Erreur serveur.",
    registerFailed: "Inscription impossible pour le moment.",
    codeWrong: "Code incorrect.",
    codeExpired: "Ce code a expiré. Demandez-en un nouveau.",
    codeLocked: "Trop d’essais. Demandez un nouveau code.",
    codeResendWait: "Patientez avant de renvoyer un code.",
    codeResendMax: "Limite de renvois atteinte. Écrivez-nous.",
  },
};

const en: typeof fr = {
  meta: {
    title: "HerSmash · Sunday 14 March 2027",
    description:
      "HerSmash — a badminton tournament for girls and women, 14 March 2027 at Salle Omnisports du Vieux-Moulin, Lausanne. Training, matches, podium and apéro.",
    registerTitle: "Register",
    verifyTitle: "Verify your email",
  },
  nav: {
    day: "The day",
    info: "Info",
    project: "The project",
    partners: "Partners",
    rules: "Rules",
    register: "Register",
    menu: "Menu",
    close: "Close",
    orgSpace: "Organiser login",
  },
  hero: {
    ribbon: "Lausanne 2027",
    subtitle: "A tournament and training day for girls and women",
    when: "When",
    dateLabel: "Sunday 14 March 2027",
    where: "Where",
    venueShort: "Vieux-Moulin",
    cta: "Register",
    programme: "See the programme",
    logoAlt: "HerSmash logo — round badge with a pink and burgundy shuttlecock, Women’s Badminton Community, Lausanne 2027",
  },
  schedule: {
    kicker: "The day",
    title: "One Sunday, several formats",
    intro:
      "Indicative timetable. Draw times will be confirmed after registration closes.",
    items: [
      {
        title: "Welcome",
        detail: "The hall opens. Collect your number, pay on site (cash or TWINT), and coffee is served.",
      },
      {
        title: "Training",
        detail: "The session is intended mainly for beginners. Players of other levels are also welcome.",
      },
      {
        title: "Matches",
        detail:
          "Doubles tournament in three categories: beginner, intermediate and advanced. Draws will be published according to entries.",
      },
      {
        title: "Lunch break and presentations",
        detail: "Lunch break, followed by the presentations.",
      },
      {
        title: "Matches and podium",
        detail: "Matches resume, followed by the podium ceremony and prize-giving.",
      },
      {
        title: "Apéro",
        detail: "Closing reception. Separate registration (CHF 10.–).",
      },
    ],
    doubles: "Doubles",
    training: "Training",
    aperitif: "Apéro",
    doublesNote: "Name a partner if you have one, or we will find you one.",
    aperitifNote: "Optional. Open to companions as well.",
    footnote:
      "Doubles-only tournament, in three levels: beginner, intermediate, advanced. You can also sign up for the apéro only. Registration closes on {date} at {time}.",
    rulesLink: "New to badminton? The rules in 2 minutes →",
  },
  venue: {
    kicker: "Practical info",
    transport: "Transport.",
    parking: "Parking.",
    accessibility: "Accessibility.",
    capacity: "Capacity.",
    bus: "Casernes stop — tl buses 1, 3 and 20 (from the CFF station, lines 3 and 20 are the most direct).",
    parkingText:
      "No parking in front of the hall. Use the Vélodrome or Olympic Stadium car parks, about a 5-minute walk. Public transport is preferred.",
    accessibilityText: "The hall and stands are accessible to people with reduced mobility.",
    capacityText: "{n} participants maximum. Registration closes on the day, when the hall opens.",
    maps: "Open in Google Maps",
    mapTitle: "Map of Salle Omnisports du Vieux-Moulin",
  },
  project: {
    kicker: "The project",
    title: "A tournament, and a community that lasts",
    factsTitle: "The picture today",
    facts:
      "At the highest level, women are writing badminton history. In Switzerland they remain a minority: about 37% of roles, as players, coaches or umpires. From the 2027–2028 season, every National League A tie will include two women’s singles and two mixed doubles. Clubs will need more female players — now.",
    ambitionTitle: "The ambition",
    ambition:
      "HerSmash is only a first step. We want a place where girls and women feel at ease, both to play and to build friendships: matches with high-level players, discussions, a demonstration, Polaroids, gifts, apéro. Longer term, a dedicated association, regular events, and visible role models.",
    tagline: "More girls. More women. More badminton.",
  },
  partners: {
    kicker: "Partners",
    title: "Become a tournament partner",
    intro:
      "By supporting HerSmash you join a local initiative: promoting women’s sport. Funds go to developing the project. In-kind gifts (drinks, goodies, prizes, equipment) are welcome.",
    from: "from {price}",
    cta: "Write about a partnership",
    mailSubject: "HerSmash partnership",
    tiers: {
      bronze: {
        name: "Bronze",
        perks: [
          "Thanks on our social media",
          "Mention in the opening and closing speeches",
          "Logo on posters and flyers",
        ],
      },
      silver: {
        name: "Silver",
        perks: [
          "All Bronze benefits",
          "A dedicated social-media post",
          "Invitation to the tournament apéro",
          "A banner or board in the hall",
        ],
      },
      gold: {
        name: "Gold",
        perks: [
          "All Silver benefits",
          "Logo on the official t-shirt",
          "Logo on the photobooth frame",
          "Prizes presented in your name",
        ],
      },
    },
  },
  register: {
    ribbon: "Register",
    title: "Join HerSmash",
    intro:
      "{date}, {start}–{end}, {venue}. Registration closes on tournament day, when the hall opens. Pay on the day, in cash or by TWINT.",
    insuranceTitle: "Notice",
    insurance:
      "Registration does not include insurance cover. Participants are responsible for their own insurance.",
    closedTitle: "Registration closed",
    closedBody: "See you on {date} at Vieux-Moulin.",
    fullTitle: "Sold out",
    fullBody: "All {n} places are taken. Email us to join the waiting list:",
    firstName: "First name",
    lastName: "Last name",
    email: "Email",
    emailCodeHelp: "We send a 6-digit code to this address to confirm your entry.",
    phone: "Phone",
    club: "Club (optional)",
    events: "Events",
    eventsHelp: "The tournament is doubles only.",
    doublesLabel: "I’m playing doubles",
    trainingLabel: "I’ll participate in the training",
    trainingHelp: "08h15 – 09h15. Free.",
    free: "Free",
    level: "Level",
    levelHelp: "Pick the level that fits you; your partner should be at the same level.",
    levels: {
      beginner: { label: "Beginner", hint: "Little or no experience, I play for fun" },
      intermediate: { label: "Intermediate", hint: "I play regularly and know the rules and basic shots" },
      advanced: { label: "Advanced", hint: "I play in a club or in competitions" },
    },
    partner: "Doubles partner (if you already have one)",
    partnerPlaceholder: "First and last name — or leave blank",
    aperitifLabel: "I’ll join the apéro",
    aperitifHelp: "16h00 – 17h30, after the podium.",
    photoConsentLabel: "I agree to be photographed",
    photoConsentHelp: "Photos from the tournament may be used on HerSmash social media.",
    summary: "Your entry",
    remaining: "{remaining} places left of {capacity}",
    pickOne: "Choose at least one option.",
    toBring: "To bring",
    payOnsite: "No online payment. On the day, bring this amount to reception — cash or TWINT.",
    submit: "Send the code",
    saving: "Sending code…",
    genericError: "Something went wrong.",
  },
  thanks: {
    ribbon: "It’s in the racket",
    title: "Thank you",
    body: "Your entry is saved. See you on 14 March at Vieux-Moulin.",
    amountLabel: "To bring on the day",
    payHint: "Pay at reception, in cash or by TWINT.",
    back: "Back to the homepage",
    mail: {
      subject: "HerSmash — registration confirmed · 14 March 2027",
      hello: "Hello {name},",
      intro: "Your registration is confirmed. We look forward to seeing you at Vieux-Moulin.",
      whenLabel: "When",
      when: "{date}, {start}–{end}",
      whereLabel: "Where",
      maps: "Directions",
      entry: "Your entry",
      amount: "Bring to reception: {amount} (cash or TWINT)",
      calendar: "Add HerSmash to your calendar:",
      calendarGoogle: "Open in Google Calendar",
      calendarIcs:
        "An .ics file is attached — open it to add the event to Apple Calendar, Outlook, or another calendar.",
      bye: "See you on Sunday!",
      signoff: "HerSmash · {org}",
    },
  },
  calendar: {
    summary: "HerSmash 2027",
    description:
      "HerSmash — badminton tournament for girls and women.\n{date}, {start}–{end}\n{venue}\n{address}, {city}\nPay at reception, cash or TWINT.\n{url}",
  },
  verify: {
    ribbon: "Verification",
    title: "Your email code",
    sent: "A 6-digit code was sent to {email}.",
    label: "Code",
    submit: "Confirm",
    checking: "Checking…",
    resend: "Resend the code",
    resendIn: "Resend in {s} s",
    wrongEmail: "Wrong address? Start again",
    devHint: "Local mode: the code is not emailed. Use {code}.",
    missing: "We could not find this entry. Please fill the form again.",
    email: {
      subject: "Your HerSmash code: {code}",
      hello: "Hello,",
      body: "Here is your code to confirm the HerSmash registration: {code}",
      expiry: "It expires in 15 minutes.",
      ignore: "If you did not request this, you can ignore this email.",
    },
  },
  admin: {
    title: "Organisation",
    password: "Password",
    enter: "Enter",
    denied: "Access denied.",
    list: "Entries",
    stats: "{taken} / {capacity} places · {remaining} left",
    export: "Export CSV",
    cols: ["Name", "Contact", "Level", "Events", "Training", "Photos", "Amount", "Status"],
    photoYes: "Yes",
    photoNo: "No",
    statusLabel: {
      confirmed: "Pay on the day",
      demo: "Demo",
      paid: "Paid",
      pending: "Pending",
      cancelled: "Cancelled",
      unverified: "Email unconfirmed",
    },
    with: "with {name}",
    qrTitle: "QR codes for flyers",
    qrIntro:
      "For posters: the home QR opens the site (FR/EN from the phone language). The register QR goes straight to the form.",
    qrHome: "Site home",
    qrRegister: "Registration form",
    qrLockup: "Bilingual flyer block (SVG)",
    qrSvg: "Download SVG",
    qrPng: "Download PNG",
    qrPrint: "Print the QR at least 3–4 cm wide, on white, and keep the quiet margin.",
    qrLocalhost:
      "These QR codes still point to {url}. For flyers, set QR_SITE_URL to the public address, then run bun run qr.",
  },
  footer: {
    organisation: "Organisation",
    contact: "Contact",
  },
  errors: {
    incomplete: "The form is incomplete.",
    firstName: "Please enter your first name.",
    lastName: "Please enter your last name.",
    email: "Invalid email address.",
    phone: "Invalid phone number.",
    level: "Please choose your level.",
    events: "Choose training, doubles and/or the apéro.",
    closed: "Registration is closed.",
    full: "The tournament is full.",
    payment: "Could not create the payment session.",
    server: "Server error.",
    registerFailed: "Registration is not possible right now.",
    codeWrong: "Incorrect code.",
    codeExpired: "This code has expired. Request a new one.",
    codeLocked: "Too many tries. Request a new code.",
    codeResendWait: "Please wait before requesting another code.",
    codeResendMax: "Resend limit reached. Please write to us.",
  },
};

const dictionaries = { fr, en };

export type Messages = typeof fr;

export function getMessages(lang: Locale): Messages {
  return dictionaries[lang];
}

export function interpolate(template: string, vars: Record<string, string | number>) {
  return template.replace(/\{(\w+)\}/g, (_, key: string) => String(vars[key] ?? ""));
}
