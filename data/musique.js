/* MUSIQUE : une fiche par sortie, de la plus récente à la plus ancienne.
   Pour ajouter une sortie, copiez un bloc { ... }, collez-le en haut de la liste et modifiez-le.

   id        : identifiant unique, sans espace ni accent (il sert dans l'adresse album.html?id=...)
   type      : "album" ou "single"
   titre     : titre de la sortie
   annee     : année, ou "" si elle n'est pas connue
   aVenir    : true pour une sortie annoncée (aucun lien ni lecteur affiché), sinon false
   note      : petite phrase facultative
   pochette  : adresse de l'image, ou chemin relatif comme "images/ma-pochette.jpg" ;
               "" affiche un visuel provisoire avec le titre
   apple     : lien Apple Music (le lecteur intégré en est déduit automatiquement)
   spotify, deezer, youtube : liens facultatifs, boutons masqués si ""
   titres    : liste des titres ; ajoutez  avec: "Nom"  pour un featuring */
const MUSIQUE = [
  {
    id: "revele-nous-jesus",
    type: "single",
    titre: "Révèle-nous Jésus",
    annee: "",
    aVenir: true,
    note: "Projet de sortie de Noël",
    pochette: "",
    apple: "", spotify: "", deezer: "", youtube: "",
    titres: []
  },
  {
    id: "encore-une-fois",
    type: "single",
    titre: "Encore une fois",
    annee: 2026,
    aVenir: false,
    note: "",
    pochette: "https://is1-ssl.mzstatic.com/image/thumb/Music211/v4/96/41/92/9641926e-caed-25b1-e06d-3175af6379f1/cover.jpg/600x600bf-60.jpg",
    apple: "https://music.apple.com/ca/album/encore-une-fois-single/6800340066",
    spotify: "", deezer: "", youtube: "",
    titres: []
  },
  {
    id: "ton-regne",
    type: "single",
    titre: "Ton règne",
    annee: 2026,
    aVenir: false,
    note: "",
    pochette: "https://is1-ssl.mzstatic.com/image/thumb/Music221/v4/d9/87/e5/d987e5f6-4ede-9409-bf09-d5ad018fdc23/cover.jpg/600x600bf-60.jpg",
    apple: "https://music.apple.com/ca/album/ton-r%C3%A8gne-single/6776155402",
    spotify: "", deezer: "", youtube: "",
    titres: []
  },
  {
    id: "bon-papa",
    type: "single",
    titre: "Bon Papa",
    annee: 2025,
    aVenir: false,
    note: "",
    pochette: "https://is1-ssl.mzstatic.com/image/thumb/Music221/v4/73/35/3a/73353ae4-5fbb-6c38-4dab-99fd35bacc62/cover.jpg/600x600bf-60.jpg",
    apple: "https://music.apple.com/ca/album/bon-papa-single/1813174621",
    spotify: "", deezer: "", youtube: "",
    titres: []
  },
  {
    id: "il-y-a-de-lespoir",
    type: "album",
    titre: "IL Y A DE L'ESPOIR",
    annee: 2024,
    aVenir: false,
    note: "",
    pochette: "https://is1-ssl.mzstatic.com/image/thumb/Music221/v4/7f/07/cf/7f07cf2e-0aae-b6d1-ce57-997b02dac348/cover.jpg/600x600bf-60.jpg",
    apple: "https://music.apple.com/ca/album/il-y-a-de-lespoir/1756694220",
    spotify: "", deezer: "", youtube: "",
    titres: [
      { titre: "Crie" },
      { titre: "Tellement Besoin" },
      { titre: "Puissant" },
      { titre: "Il t'aime" },
      { titre: "Il y a de l'espoir" },
      { titre: "I Trust" },
      { titre: "Calme" },
      { titre: "Maintenant" },
      { titre: "Dans la joie" },
      { titre: "Ma louange ne cessera pas" }
    ]
  },
  {
    id: "dieu-de-limpossible",
    type: "single",
    titre: "Dieu de l'impossible",
    annee: 2023,
    aVenir: false,
    note: "",
    pochette: "https://is1-ssl.mzstatic.com/image/thumb/Music126/v4/e5/45/57/e5455736-045a-cb13-3b23-63378cae6537/cover.jpg/600x600bf-60.jpg",
    apple: "https://music.apple.com/ca/album/dieu-de-limpossible-single/1675114183",
    spotify: "", deezer: "", youtube: "",
    titres: []
  },
  {
    id: "inebranlable",
    type: "album",
    titre: "INÉBRANLABLE",
    annee: 2021,
    aVenir: false,
    note: "",
    pochette: "https://is1-ssl.mzstatic.com/image/thumb/Music124/v4/4f/6f/fa/4f6ffa28-b9b0-52c4-948a-b46ef72f19d7/cover.jpg/600x600bf-60.jpg",
    apple: "https://music.apple.com/ca/album/inebranlable/1558864882",
    spotify: "", deezer: "", youtube: "",
    titres: [
      { titre: "Cris de joie" },
      { titre: "Couverts purifiés" },
      { titre: "Comblée" },
      { titre: "Tu reconstruis" },
      { titre: "Je t'aime Seigneur" },
      { titre: "Augmente en moi", avec: "Noémie Music" },
      { titre: "Inébranlable" },
      { titre: "Je résiste" },
      { titre: "L'éclat de ton esprit" },
      { titre: "Honorer" },
      { titre: "Demeurer avec toi" },
      { titre: "Ta grâce" }
    ]
  }
];
