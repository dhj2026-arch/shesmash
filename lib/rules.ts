import type { Locale } from "./i18n";

const fr = {
  metaTitle: "Règles du badminton",
  metaDescription:
    "Les règles de base d’un match de badminton expliquées en 2 minutes : points, service, terrain, fautes et mini-quiz.",
  ribbon: "Règles express",
  title: "Le badminton en 2 minutes",
  intro:
    "Jamais joué en match ? Pas de panique. Voici l’essentiel pour être prête le jour J, expliqué par Plume, notre volant mascotte.",
  hello: "Salut, moi c’est Plume ! On y va ?",
  step: "Étape",
  video: {
    title: "La vidéo",
    text: "Pas envie de lire ? Plume vous explique tout en 2 minutes et demie, avec le son.",
    download: "Télécharger la vidéo (MP4)",
  },
  goal: {
    title: "Le but du jeu",
    points: [
      "Envoyer le volant par-dessus le filet pour qu’il tombe dans le terrain adverse.",
      "Chaque camp n’a droit qu’à un seul coup pour le renvoyer.",
      "Si le volant touche le sol de votre côté, l’échange est perdu.",
    ],
    bubble: "Règle n° 1 : je ne dois jamais toucher le sol. Jamais.",
  },
  score: {
    title: "Chaque échange = 1 point",
    points: [
      "Chaque échange gagné rapporte un point, peu importe qui servait.",
      "La première à 15 points remporte le set (nouvelle règle BWF depuis janvier 2027, avant c’était 21).",
      "À 14–14, il faut 2 points d’écart pour gagner.",
      "À 20–20, le point suivant décide : 21 points, c’est le maximum.",
    ],
    bubble: "15, c’est le nouveau chiffre magique !",
    you: "Vous",
    them: "Adversaire",
    steps: [
      { a: 13, b: 12, note: "Chaque échange rapporte un point." },
      { a: 14, b: 12, note: "14 points : plus qu’un point pour le set !" },
      { a: 14, b: 14, note: "Égalité à 14 : il faut maintenant 2 points d’écart." },
      { a: 15, b: 14, note: "15–14… pas encore gagné !" },
      { a: 16, b: 14, note: "16–14 : set gagné !" },
      { a: 20, b: 20, note: "Le cas extrême : 20–20…" },
      { a: 21, b: 20, note: "…le 21e point gagne le set." },
    ],
  },
  match: {
    title: "Sets, pauses et changements de côté",
    points: [
      "Un match se joue en 2 sets gagnants (3 sets au maximum).",
      "Pause de 60 secondes quand la joueuse en tête atteint 8 points.",
      "2 minutes de pause entre les sets.",
      "On change de côté après chaque set, et à 8 points dans le 3e set.",
      "Celle qui gagne un set sert en premier au set suivant.",
    ],
    bubble: "Pause à 8 : le temps de boire une gorgée !",
    sets: ["Set 1", "Set 2", "Set 3"],
    set3: "si 1–1",
    swap: "Changement de côté",
  },
  serve: {
    title: "Le service",
    points: [
      "Toujours en diagonale, dans le carré de service opposé.",
      "Le volant est frappé bas : entièrement sous 1,15 m du sol au moment de la frappe.",
      "Les deux pieds restent au sol, immobiles, sans toucher les lignes.",
      "Score pair : vous servez depuis la droite. Score impair : depuis la gauche.",
      "Celle qui gagne l’échange sert le point suivant.",
    ],
    bubble: "Pair à droite, impair à gauche. Facile !",
    even: "Score de la serveuse : 6 (pair) → à droite",
    odd: "Score de la serveuse : 7 (impair) → à gauche",
    evenShort: "Pair · 6",
    oddShort: "Impair · 7",
    server: "Serveuse",
    receiver: "Réceptrice",
  },
  court: {
    title: "Simple ou double ?",
    points: [
      "En simple, le terrain est long et étroit : on utilise les lignes de côté intérieures.",
      "En double, au service, la zone est courte et large : le volant ne doit pas dépasser la ligne de service arrière du double.",
      "Une fois l’échange lancé en double, tout le terrain compte.",
      "Un volant qui tombe sur la ligne est bon !",
    ],
    bubble: "Sur la ligne, c’est dedans. Toujours !",
    modes: {
      singles: {
        label: "Simple",
        note: "Long et étroit, au service comme pendant l’échange.",
      },
      doublesServe: {
        label: "Double · service",
        note: "Court et large : entre la ligne de service avant et la ligne de service arrière du double.",
      },
      doublesRally: {
        label: "Double · échange",
        note: "Tout le terrain, jusqu’aux lignes extérieures.",
      },
    },
  },
  faults: {
    title: "Les fautes les plus courantes",
    bubble: "Ouille ! Faute = point pour l’autre camp.",
    items: [
      { icon: "↗️", title: "Dehors", text: "Le volant tombe à l’extérieur des lignes." },
      { icon: "🕸️", title: "Filet", text: "Le volant ne passe pas le filet, ou passe dessous." },
      {
        icon: "✋",
        title: "Toucher le filet",
        text: "Avec la raquette, le corps ou les habits, pendant l’échange.",
      },
      {
        icon: "✌️",
        title: "Deux touches",
        text: "Frapper le volant deux fois de suite, ou votre partenaire juste après vous.",
      },
      { icon: "🙋‍♀️", title: "Volant sur le corps", text: "Le volant vous touche, vous ou vos habits." },
      {
        icon: "🥄",
        title: "Porter le volant",
        text: "Le garder sur la raquette puis le lancer, au lieu de le frapper.",
      },
    ],
  },
  quiz: {
    title: "Mini-quiz : prête pour le jour J ?",
    intro: "4 questions, 30 secondes. Plume compte les points.",
    questions: [
      {
        q: "Le volant tombe pile sur la ligne de fond. Alors ?",
        options: ["Bon", "Faute"],
        answer: 0,
        explain: "La ligne fait partie du terrain : c’est bon !",
      },
      {
        q: "Vous avez 7 points et c’est à vous de servir. D’où servez-vous ?",
        options: ["Côté droit", "Côté gauche"],
        answer: 1,
        explain: "7 est impair : service depuis la gauche.",
      },
      {
        q: "Le score est de 14–14. Le prochain point gagne-t-il le set ?",
        options: ["Oui", "Non"],
        answer: 1,
        explain: "Non : à 14–14 il faut 2 points d’écart (ou atteindre 21).",
      },
      {
        q: "Votre raquette frôle le filet pendant l’échange.",
        options: ["Pas grave", "Faute"],
        answer: 1,
        explain: "Toucher le filet pendant l’échange est une faute.",
      },
    ],
    correct: "Bravo !",
    wrong: "Raté !",
    result: "{score}/{total}",
    perfect: "Parfait, vous êtes prête pour HerSmash !",
    good: "Pas mal ! Relisez les étapes et retentez.",
    retry: "Recommencer",
  },
  formatNote:
    "Le format exact des matchs HerSmash (nombre de points par set selon les tableaux) sera communiqué avec le programme.",
  cta: {
    title: "Prête à jouer ?",
    text: "Débutante ou confirmée, il y a une place pour vous le 14 mars.",
    button: "Je m’inscris",
  },
};

const en: typeof fr = {
  metaTitle: "Badminton rules",
  metaDescription:
    "The basic rules of a badminton match explained in 2 minutes: scoring, serving, the court, faults and a mini quiz.",
  ribbon: "Rules in a flash",
  title: "Badminton in 2 minutes",
  intro:
    "Never played a match? No panic. Here is everything you need for the big day, explained by Plume, our shuttlecock mascot.",
  hello: "Hi, I’m Plume! Ready?",
  step: "Step",
  video: {
    title: "The video",
    text: "Rather watch than read? Plume explains it all in 3 minutes, with sound.",
    download: "Download the video (MP4)",
  },
  goal: {
    title: "The aim of the game",
    points: [
      "Send the shuttle over the net so that it lands in your opponent’s court.",
      "Each side gets only one hit to send it back.",
      "If the shuttle touches the floor on your side, you lose the rally.",
    ],
    bubble: "Rule no. 1: I must never touch the floor. Ever.",
  },
  score: {
    title: "Every rally = 1 point",
    points: [
      "Every rally you win scores a point, whoever was serving.",
      "The first to 15 points wins the game (new BWF rule since January 2027; it used to be 21).",
      "At 14–14, you need a 2-point lead to win.",
      "At 20–20, the next point decides it: 21 points is the maximum.",
    ],
    bubble: "15 is the new magic number!",
    you: "You",
    them: "Opponent",
    steps: [
      { a: 13, b: 12, note: "Every rally scores a point." },
      { a: 14, b: 12, note: "14 points: one more for the game!" },
      { a: 14, b: 14, note: "14–14: now you need a 2-point lead." },
      { a: 15, b: 14, note: "15–14… not won yet!" },
      { a: 16, b: 14, note: "16–14: game won!" },
      { a: 20, b: 20, note: "The extreme case: 20–20…" },
      { a: 21, b: 20, note: "…the 21st point wins the game." },
    ],
  },
  match: {
    title: "Games, breaks and changing ends",
    points: [
      "A match is the best of 3 games: win 2 and you win the match.",
      "60-second break when the leading player reaches 8 points.",
      "2-minute break between games.",
      "Players change ends after each game, and at 8 points in the 3rd game.",
      "Whoever wins a game serves first in the next one.",
    ],
    bubble: "Break at 8: time for a sip of water!",
    sets: ["Game 1", "Game 2", "Game 3"],
    set3: "if 1–1",
    swap: "Change ends",
  },
  serve: {
    title: "The serve",
    points: [
      "Always diagonal, into the opposite service court.",
      "Hit it low: the whole shuttle below 1.15 m from the floor when you hit it.",
      "Both feet stay on the floor, still, without touching the lines.",
      "Even score: serve from the right. Odd score: serve from the left.",
      "Whoever wins the rally serves the next point.",
    ],
    bubble: "Even on the right, odd on the left. Easy!",
    even: "Server’s score: 6 (even) → right side",
    odd: "Server’s score: 7 (odd) → left side",
    evenShort: "Even · 6",
    oddShort: "Odd · 7",
    server: "Server",
    receiver: "Receiver",
  },
  court: {
    title: "Singles or doubles?",
    points: [
      "In singles, the court is long and narrow: use the inner side lines.",
      "In doubles, the serve area is short and wide: the shuttle must not go past the doubles back service line.",
      "Once a doubles rally is under way, the whole court counts.",
      "A shuttle that lands on the line is in!",
    ],
    bubble: "On the line is in. Always!",
    modes: {
      singles: {
        label: "Singles",
        note: "Long and narrow, for the serve and the rally.",
      },
      doublesServe: {
        label: "Doubles · serve",
        note: "Short and wide: between the front service line and the doubles back service line.",
      },
      doublesRally: {
        label: "Doubles · rally",
        note: "The whole court, up to the outer lines.",
      },
    },
  },
  faults: {
    title: "The most common faults",
    bubble: "Ouch! A fault = a point for the other side.",
    items: [
      { icon: "↗️", title: "Out", text: "The shuttle lands outside the lines." },
      { icon: "🕸️", title: "Net", text: "The shuttle doesn’t clear the net, or goes under it." },
      {
        icon: "✋",
        title: "Touching the net",
        text: "With your racket, body or clothes, during the rally.",
      },
      {
        icon: "✌️",
        title: "Double hit",
        text: "Hitting the shuttle twice in a row, or your partner hitting it right after you.",
      },
      { icon: "🙋‍♀️", title: "Shuttle on the body", text: "The shuttle touches you or your clothes." },
      {
        icon: "🥄",
        title: "Carrying",
        text: "Holding the shuttle on the racket and slinging it, instead of hitting it.",
      },
    ],
  },
  quiz: {
    title: "Mini quiz: ready for the big day?",
    intro: "4 questions, 30 seconds. Plume is keeping score.",
    questions: [
      {
        q: "The shuttle lands right on the back line. So?",
        options: ["In", "Fault"],
        answer: 0,
        explain: "The line is part of the court: it’s in!",
      },
      {
        q: "You have 7 points and it’s your serve. Where do you serve from?",
        options: ["Right side", "Left side"],
        answer: 1,
        explain: "7 is odd: serve from the left.",
      },
      {
        q: "The score is 14–14. Does the next point win the game?",
        options: ["Yes", "No"],
        answer: 1,
        explain: "No: at 14–14 you need a 2-point lead (or reach 21).",
      },
      {
        q: "Your racket brushes the net during the rally.",
        options: ["No problem", "Fault"],
        answer: 1,
        explain: "Touching the net during a rally is a fault.",
      },
    ],
    correct: "Well done!",
    wrong: "Not quite!",
    result: "{score}/{total}",
    perfect: "Perfect, you’re ready for HerSmash!",
    good: "Not bad! Read the steps again and have another go.",
    retry: "Try again",
  },
  formatNote:
    "The exact HerSmash match format (points per game depending on the draw) will be announced with the programme.",
  cta: {
    title: "Ready to play?",
    text: "Beginner or experienced, there’s a place for you on 14 March.",
    button: "Register",
  },
};

export type RulesCopy = typeof fr;

export function getRules(lang: Locale): RulesCopy {
  return lang === "en" ? en : fr;
}
