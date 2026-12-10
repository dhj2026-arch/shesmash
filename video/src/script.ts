export type Lang = "fr" | "en";
export type SceneId = "intro" | "goal" | "score" | "match" | "serve" | "court" | "faults" | "outro";

// `text` is the caption; `say` overrides what the voice reads when the two differ.
export type Line = { text: string; say?: string };
export type Scene = { id: SceneId; title: string; lines: Line[] };

export const voices: Record<Lang, { voice: string; pitch?: string; rate?: string; formantShift: number }> = {
  // No French child voice exists on the service: an adult Swiss voice is shifted up
  // (pitch + formants) and slowed beforehand so the tempo stays natural.
  fr: { voice: "fr-CH-ArianeNeural", pitch: "+10%", rate: "-12%", formantShift: 1.15 },
  en: { voice: "en-US-AnaNeural", rate: "-4%", formantShift: 1 },
};

const fr: Scene[] = [
  {
    id: "intro",
    title: "Les règles en 2 minutes",
    lines: [
      { text: "Salut ! Moi, c’est Plume, le volant mascotte de HerSmash.", say: "Salut ! Moi, c’est Plume, le volant mascotte de Her Smash." },
      { text: "En deux minutes, je t’explique les règles du badminton." },
      { text: "C’est parti !" },
    ],
  },
  {
    id: "goal",
    title: "Le but du jeu",
    lines: [
      { text: "Le but ? Envoyer le volant par-dessus le filet, pour qu’il tombe chez l’adversaire." },
      { text: "Chaque camp n’a droit qu’à un seul coup pour le renvoyer." },
      { text: "Et si le volant touche le sol de ton côté… l’échange est perdu !" },
      { text: "Moi, je déteste toucher le sol. Beurk !" },
    ],
  },
  {
    id: "score",
    title: "Chaque échange = 1 point",
    lines: [
      { text: "Chaque échange gagné rapporte un point, peu importe qui sert." },
      { text: "Nouvelle règle depuis 2027 : la première à 15 points gagne le set !", say: "Nouvelle règle depuis deux mille vingt-sept : la première à quinze points gagne le set !" },
      { text: "Mais attention : à 14 partout, il faut 2 points d’écart.", say: "Mais attention : à quatorze partout, il faut deux points d’écart." },
      { text: "15 à 14 ? Pas encore. 16 à 14 ? Gagné !", say: "Quinze à quatorze ? Pas encore. Seize à quatorze ? Gagné !" },
      { text: "Et à 20 partout, le point suivant décide : 21, c’est le maximum !", say: "Et à vingt partout, le point suivant décide : vingt-et-un, c’est le maximum !" },
    ],
  },
  {
    id: "match",
    title: "Sets, pauses et changements de côté",
    lines: [
      { text: "Un match se joue en deux sets gagnants. Trois sets au maximum." },
      { text: "À 8 points, pause de 60 secondes : le temps de boire une gorgée !", say: "À huit points, pause de soixante secondes : le temps de boire une gorgée !" },
      { text: "Entre deux sets, on souffle 2 minutes.", say: "Entre deux sets, on souffle deux minutes." },
      { text: "Et on change de côté après chaque set, et à 8 points dans le 3e.", say: "Et on change de côté après chaque set, et à huit points dans le troisième." },
    ],
  },
  {
    id: "serve",
    title: "Le service",
    lines: [
      { text: "Le service, maintenant ! Toujours en diagonale, dans le carré d’en face." },
      { text: "On frappe le volant bas, sous 1,15 m, les deux pieds au sol, sans toucher les lignes.", say: "On frappe le volant bas, sous un mètre quinze, les deux pieds au sol, sans toucher les lignes." },
      { text: "Ton score est pair ? Tu sers depuis la droite." },
      { text: "Impair ? Depuis la gauche. Facile !" },
    ],
  },
  {
    id: "court",
    title: "Simple ou double ?",
    lines: [
      { text: "En simple, le terrain est long et étroit." },
      { text: "En double, au service, la zone est courte et large." },
      { text: "Ensuite, pendant l’échange, tout le terrain compte." },
      { text: "Et retiens bien : un volant sur la ligne, c’est dedans !" },
    ],
  },
  {
    id: "faults",
    title: "Les fautes",
    lines: [
      { text: "Attention aux fautes !" },
      { text: "Le volant tombe dehors, ou il ne passe pas le filet." },
      { text: "Tu touches le filet, ou tu frappes le volant deux fois." },
      { text: "Le volant te touche, ou tu le portes sur ta raquette." },
      { text: "Chaque faute, c’est un point pour l’autre camp. Aïe !" },
    ],
  },
  {
    id: "outro",
    title: "Prête à jouer ?",
    lines: [
      { text: "Voilà, tu connais l’essentiel !" },
      { text: "On se retrouve le 14 mars à Lausanne pour HerSmash !", say: "On se retrouve le quatorze mars à Lausanne pour Her Smash !" },
      { text: "Inscris-toi sur hersmash.vercel.app. À bientôt !", say: "Inscris-toi sur her smash point vercel point app. À bientôt !" },
    ],
  },
];

const en: Scene[] = [
  {
    id: "intro",
    title: "The rules in 2 minutes",
    lines: [
      { text: "Hi! I’m Plume, the HerSmash shuttlecock mascot.", say: "Hi! I’m Plume, the Her Smash shuttlecock mascot." },
      { text: "In two minutes, I’ll explain the rules of badminton." },
      { text: "Let’s go!" },
    ],
  },
  {
    id: "goal",
    title: "The aim of the game",
    lines: [
      { text: "The aim? Hit the shuttle over the net so it lands on your opponent’s side." },
      { text: "Each side gets just one hit to send it back." },
      { text: "And if the shuttle touches the floor on your side… you lose the rally!" },
      { text: "I hate touching the floor. Yuck!" },
    ],
  },
  {
    id: "score",
    title: "Every rally = 1 point",
    lines: [
      { text: "Every rally you win scores a point, whoever is serving." },
      { text: "New rule since 2027: the first to 15 points wins the game!", say: "New rule since twenty twenty-seven: the first to fifteen points wins the game!" },
      { text: "But watch out: at 14 all, you need a 2-point lead.", say: "But watch out: at fourteen all, you need a two-point lead." },
      { text: "15–14? Not yet. 16–14? You win!", say: "Fifteen, fourteen? Not yet. Sixteen, fourteen? You win!" },
      { text: "And at 20 all, the next point decides it: 21 is the maximum!", say: "And at twenty all, the next point decides it: twenty-one is the maximum!" },
    ],
  },
  {
    id: "match",
    title: "Games, breaks and changing ends",
    lines: [
      { text: "A match is the best of three games. Win two and you win the match." },
      { text: "When the leader reaches 8 points, there’s a 60-second break: time for a sip of water!", say: "When the leader reaches eight points, there’s a sixty-second break: time for a sip of water!" },
      { text: "Between games, you get 2 minutes to catch your breath.", say: "Between games, you get two minutes to catch your breath." },
      { text: "And you change ends after each game, and at 8 points in the third.", say: "And you change ends after each game, and at eight points in the third." },
    ],
  },
  {
    id: "serve",
    title: "The serve",
    lines: [
      { text: "Now, the serve! Always diagonal, into the box across from you." },
      { text: "Hit it low, below 1.15 m, with both feet on the floor and off the lines.", say: "Hit it low, below one metre fifteen, with both feet on the floor and off the lines." },
      { text: "Is your score even? Serve from the right." },
      { text: "Odd? Serve from the left. Easy!" },
    ],
  },
  {
    id: "court",
    title: "Singles or doubles?",
    lines: [
      { text: "In singles, the court is long and narrow." },
      { text: "In doubles, the serve area is short and wide." },
      { text: "Then, once the rally starts, the whole court counts." },
      { text: "And remember: a shuttle on the line is in!" },
    ],
  },
  {
    id: "faults",
    title: "Faults",
    lines: [
      { text: "Watch out for faults!" },
      { text: "The shuttle lands out, or doesn’t clear the net." },
      { text: "You touch the net, or hit the shuttle twice." },
      { text: "The shuttle hits you, or you carry it on your racket." },
      { text: "Every fault is a point for the other side. Ouch!" },
    ],
  },
  {
    id: "outro",
    title: "Ready to play?",
    lines: [
      { text: "That’s it, you know the basics!" },
      { text: "See you on 14 March in Lausanne for HerSmash!", say: "See you on the fourteenth of March in Lausanne for Her Smash!" },
      { text: "Sign up at hersmash.vercel.app. See you soon!", say: "Sign up at her smash dot vercel dot app. See you soon!" },
    ],
  },
];

export const script: Record<Lang, Scene[]> = { fr, en };

export const labels = {
  fr: {
    you: "Toi",
    them: "Adversaire",
    sets: ["Set 1", "Set 2", "Set 3"],
    set3: "si 1–1",
    swap: "Changement de côté",
    server: "Serveuse",
    receiver: "Réceptrice",
    even: "Pair → droite",
    odd: "Impair → gauche",
    singles: "Simple",
    doublesServe: "Double · service",
    doublesRally: "Double · échange",
    in: "DEDANS !",
    oneHit: "1 seul coup",
    oops: "Point perdu !",
    faults: [
      ["↗️", "Dehors"],
      ["🕸️", "Filet"],
      ["✋", "Toucher le filet"],
      ["✌️", "Deux touches"],
      ["🙋‍♀️", "Volant sur le corps"],
      ["🥄", "Porter le volant"],
    ],
    plusOne: "+1 pour l’adversaire",
    date: "Dimanche 14 mars 2027",
    venue: "Salle omnisports du Vieux-Moulin · Lausanne",
    url: "hersmash.vercel.app",
    step: "Étape",
    feet: "Pieds au sol",
    target: "15 points = set · nouveau 2027",
    lead: "2 points d’écart",
    bestOf: "2 sets gagnants",
    fault: "FAUTE",
    bravo: "Bravo !",
    diagonal: "En diagonale",
    rules: "Les règles du badminton",
  },
  en: {
    you: "You",
    them: "Opponent",
    sets: ["Game 1", "Game 2", "Game 3"],
    set3: "if 1–1",
    swap: "Change ends",
    server: "Server",
    receiver: "Receiver",
    even: "Even → right",
    odd: "Odd → left",
    singles: "Singles",
    doublesServe: "Doubles · serve",
    doublesRally: "Doubles · rally",
    in: "IN!",
    oneHit: "Just 1 hit",
    oops: "Rally lost!",
    faults: [
      ["↗️", "Out"],
      ["🕸️", "Net"],
      ["✋", "Touching the net"],
      ["✌️", "Double hit"],
      ["🙋‍♀️", "Shuttle on the body"],
      ["🥄", "Carrying"],
    ],
    plusOne: "+1 for the opponent",
    date: "Sunday 14 March 2027",
    venue: "Vieux-Moulin sports hall · Lausanne",
    url: "hersmash.vercel.app",
    step: "Step",
    feet: "Feet on the floor",
    target: "15 points = game · new in 2027",
    lead: "2-point lead",
    bestOf: "Best of 3 games",
    fault: "FAULT",
    bravo: "Well done!",
    diagonal: "Diagonal",
    rules: "Badminton rules",
  },
} satisfies Record<Lang, unknown>;

export type Labels = (typeof labels)["fr"];
