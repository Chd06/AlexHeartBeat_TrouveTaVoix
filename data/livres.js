/* LIVRES : une fiche par livre. Les trois livres ci-dessous sont FICTIFS.
   Pour ajouter un livre, copiez un bloc { ... } et modifiez-le.

   id         : identifiant unique, sans espace ni accent (livre.html?id=...)
   exemple    : true affiche le badge « Exemple » ; mettez false pour un vrai livre
   titre, resume, themes, message : textes de la fiche
   couverture : couleurs "fond", "encre" et "accent", et motif "souffle", "soleil" ou "portee"
   image      : facultatif, par exemple "images/mon-livre.jpg" ; remplace la couverture dessinée */
const LIVRES = [
  {
    id: "le-souffle-avant-le-chant",
    exemple: true,
    titre: "Le souffle avant le chant",
    resume: "Un court récit d'exemple : une choriste perd confiance à la veille d'un concert et réapprend à chanter en commençant par écouter sa respiration.",
    themes: ["Confiance", "Respiration", "Persévérance"],
    message: "On ne force pas une voix. On lui fait de la place.",
    couverture: { fond: "#5a0f24", encre: "#fff4ea", accent: "#e3b15b", motif: "souffle" },
    image: ""
  },
  {
    id: "matin-de-louange",
    exemple: true,
    titre: "Matin de louange",
    resume: "Un recueil d'exemple : de brèves méditations à lire au lever, chacune suivie d'une question à emporter dans la journée.",
    themes: ["Foi", "Gratitude", "Quotidien"],
    message: "La reconnaissance commence souvent par une seule phrase.",
    couverture: { fond: "#e3b15b", encre: "#43091a", accent: "#8c1d3a", motif: "soleil" },
    image: ""
  },
  {
    id: "les-lignes-de-ma-chanson",
    exemple: true,
    titre: "Les lignes de ma chanson",
    resume: "Un carnet d'exemple : des pages guidées pour passer d'une émotion à un premier couplet, puis à une chanson entière.",
    themes: ["Écriture", "Création", "Expression"],
    message: "Ce que tu n'arrives pas à dire peut parfois se chanter.",
    couverture: { fond: "#ead6d3", encre: "#43091a", accent: "#8c1d3a", motif: "portee" },
    image: ""
  }
];
