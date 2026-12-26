/* OFFRES TROUVE TA VOIX : utilisées sur l'accueil, la page Trouve Ta Voix et le formulaire de contact.
   groupe: "voix" (Progresser avec sa voix) ou "projets" (Vos projets, sur devis)
   prix  : montant affiché en grand ; "" affiche le badge « Sur devis »
   unite : précision affichée sous le prix
   heures: facultatif, dessine l'offre fidélité { payees, offertes } */
const OFFRES = [
  {
    id: "decouverte", groupe: "voix", nom: "Découverte", prix: "25 €", unite: "",
    accroche: "Et si tu découvrais ton potentiel vocal ?",
    texte: "À partir d'un enregistrement audio ou vidéo de 5 minutes maximum. Sous 48 heures, tu reçois :",
    points: ["Points forts vocaux", "Axes prioritaires d'amélioration", "Conseils personnalisés", "Fiche de retour artistique"],
    precision: ""
  },
  {
    id: "entrainement", groupe: "voix", nom: "Entraînement", prix: "40 €", unite: "par heure",
    accroche: "Développe ta technique et gagne en assurance.",
    texte: "Séances de coaching vocal, à son rythme.",
    points: [],
    fidelite: { payees: 3, offertes: 1, titre: "Offre fidélité : 4 heures réservées, 1 heure offerte", texte: "3 heures payées, 1 offerte, à utiliser sur 4 semaines consécutives." },
    precision: ""
  },
  {
    id: "studio", groupe: "voix", nom: "Studio", prix: "150 €", unite: "les 2 heures, 4 personnes maximum",
    accroche: "Donne vie à ton projet en studio.",
    texte: "",
    points: ["Direction des prises vocales", "Correction de l'interprétation", "Travail des harmonies", "Accompagnement pour le meilleur rendu vocal"],
    precision: "Uniquement pendant l'enregistrement : la préparation en amont n'est pas comprise."
  },
  {
    id: "ateliers", groupe: "voix", nom: "Ateliers collectifs", prix: "15 €", unite: "par heure et par personne, 20 personnes maximum",
    accroche: "Apprendre, pratiquer et progresser ensemble.",
    texte: "",
    points: ["Voix", "Technique vocale", "Nouvelles pratiques"],
    precision: ""
  },
  {
    id: "accompagnement", groupe: "projets", nom: "Accompagnement artistique", prix: "", unite: "Individuel ou collectif",
    accroche: "De l'idée à la concrétisation de ton projet musical.",
    texte: "",
    points: ["Aide à l'écriture", "Conception et structuration du projet", "Préparation artistique et vocale avant l'enregistrement", "Développement artistique"],
    precision: ""
  },
  {
    id: "chorale", groupe: "projets", nom: "Direction de chorale ou autre groupe musical", prix: "", unite: "",
    accroche: "Fédérer les voix autour d'une même dynamique musicale.",
    texte: "",
    points: ["Direction artistique et musicale", "Répétitions", "Préparation des prestations"],
    precision: ""
  },
  {
    id: "evenements", groupe: "projets", nom: "Événements", prix: "", unite: "",
    accroche: "La musique au service de vos événements.",
    texte: "",
    points: ["Concerts", "Événements culturels", "Prestations privées ou publiques", "Autres sur demande"],
    precision: ""
  }
];
