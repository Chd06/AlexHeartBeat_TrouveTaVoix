/* Affichage des contenus de data/ dans les pages. */
"use strict";

const $ = (selecteur, racine = document) => racine.querySelector(selecteur);
const parametre = (nom) => new URLSearchParams(location.search).get(nom);
const NOM_TYPE = { album: "Album", single: "Single" };

/* ---------- Composants musique ---------- */

/* Le visuel de remplacement est toujours dessous : si l'image échoue, elle est retirée. */
function pochette(s, classe = "") {
  // Un mot long et en capitales réduit la taille du titre pour tenir dans le carré.
  const mot = Math.max(...s.titre.split(/\s+/).map((m) => m.length * (m === m.toUpperCase() ? 0.82 : 0.62)));
  const corps = Math.min(12, 82 / mot).toFixed(1);
  return `<div class="pochette ${classe}" role="img" aria-label="${s.pochette ? "Pochette" : "Visuel provisoire"} : ${txt(s.titre)}">
    <span class="pochette-titre" style="--corps:${corps}cqi" aria-hidden="true">${txt(s.titre).replace(/-/g, "\u2060-\u2060")}</span>
    ${s.pochette ? `<img src="${attr(s.pochette)}" alt="" width="600" height="600" loading="lazy" onerror="this.remove()">` : ""}
    ${s.aVenir ? `<span class="badge badge-or" aria-hidden="true">À venir</span>` : ""}
  </div>`;
}

const legende = (s) => [NOM_TYPE[s.type] || s.type, s.annee].filter(Boolean).join(", ");
const urlSortie = (s) => `album.html?id=${encodeURIComponent(s.id)}`;

/* Même ordre et même apparence pour toutes les plateformes. */
const PLATEFORMES = [["spotify", "Spotify"], ["deezer", "Deezer"], ["apple", "Apple Music"], ["youtube", "YouTube"]];
const plateformes = (s) => (s.aVenir ? [] : PLATEFORMES.filter(([cle]) => s[cle]));

const LECTEURS = {
  spotify: {
    hauteur: 352,
    adresse: (url) => url.replace("open.spotify.com/", "open.spotify.com/embed/"),
    attributs: `allow="autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture"`
  },
  deezer: {
    hauteur: 300,
    adresse: (url) => url.replace(/^https:\/\/www\.deezer\.com\/(?:[a-z]{2}\/)?/, "https://widget.deezer.com/widget/auto/"),
    attributs: `allow="encrypted-media; clipboard-write"`
  },
  apple: {
    hauteur: 450,
    adresse: (url) => url.replace("music.apple.com", "embed.music.apple.com"),
    attributs: `allow="autoplay *; encrypted-media *; fullscreen *; clipboard-write"
      sandbox="allow-forms allow-popups allow-same-origin allow-scripts allow-storage-access-by-user-activation allow-top-navigation-by-user-activation"`
  }
};
const lecteursDe = (s) => plateformes(s).filter(([cle]) => LECTEURS[cle]);

/* Choix du visiteur. Le stockage peut être bloqué (navigation privée) :
   le choix vaut alors seulement pour la page en cours. */
const CLE_LECTEUR = "lecteur-prefere";
let lecteurChoisi = null;
try { lecteurChoisi = localStorage.getItem(CLE_LECTEUR); } catch { /* stockage indisponible */ }
function memoriserLecteur(cle) {
  lecteurChoisi = cle;
  try { localStorage.setItem(CLE_LECTEUR, cle); } catch { /* stockage indisponible */ }
}

/* Au premier passage aucun lecteur n'est présélectionné : le visiteur choisit. */
function lecteur(s) {
  const dispo = lecteursDe(s);
  const actif = dispo.find(([cle]) => cle === lecteurChoisi);
  let cadre = `<p class="lecteur-invite">Choisissez votre lecteur. Votre choix sera retenu pour la prochaine fois.</p>`;
  if (actif) {
    const [cle, nom] = actif, l = LECTEURS[cle];
    cadre = `<iframe src="${attr(l.adresse(s[cle]))}" title="Lecteur ${nom} : ${txt(s.titre)}" height="${l.hauteur}" loading="lazy" ${l.attributs}></iframe>`;
  }
  return `<div class="lecteur" data-sortie="${attr(s.id)}">
    <div class="lecteur-choix" role="group" aria-label="Choix du lecteur">${dispo.map(([cle, nom]) =>
      `<button type="button" data-plateforme="${cle}" aria-pressed="${!!actif && actif[0] === cle}">${nom}</button>`).join("")}</div>
    <div class="lecteur-cadre">${cadre}</div></div>`;
}
document.addEventListener("click", (e) => {
  const bouton = e.target.closest("[data-plateforme]");
  if (!bouton || bouton.getAttribute("aria-pressed") === "true") return;
  const bloc = bouton.closest(".lecteur");
  const cle = bouton.dataset.plateforme;
  memoriserLecteur(cle);
  bloc.outerHTML = lecteur(MUSIQUE.find((s) => s.id === bloc.dataset.sortie));
  $(`.lecteur [data-plateforme="${cle}"]`).focus();
});

const liensEcoute = (s) => plateformes(s).map(([cle, nom]) =>
  `<a class="bouton bouton-contour" href="${attr(s[cle])}" target="_blank" rel="noopener" aria-label="Écouter ${txt(s.titre)} sur ${nom} (nouvel onglet)">${nom}</a>`).join("");

function menuEcouter(s) {
  if (!plateformes(s).length) return "";
  return `<details class="ecouter"><summary class="bouton" aria-label="Écouter : ${txt(s.titre)}">Écouter</summary>
    <div class="ecouter-choix">${liensEcoute(s)}</div></details>`;
}

function etat(s) {
  return s.aVenir ? `<p class="sortie-etat"><strong>À venir</strong>${s.note ? `<br>${txt(s.note)}` : ""}</p>`
    : `<p class="sortie-etat">${txt(legende(s))}${s.note ? `<br>${txt(s.note)}` : ""}</p>`;
}

function carteSortie(s, avecLecteur) {
  return `<li class="sortie">
    <a class="sortie-lien" href="${urlSortie(s)}">${pochette(s)}<h3>${txt(s.titre)}</h3></a>
    ${etat(s)}
    ${s.aVenir ? "" : `<div class="actions">${menuEcouter(s)}
      ${avecLecteur && lecteursDe(s).length ? `<button class="bouton bouton-contour" type="button" data-lecteur="${attr(s.id)}" aria-expanded="false" aria-label="Afficher le lecteur : ${txt(s.titre)}">Afficher le lecteur</button>` : ""}</div>`}
  </li>`;
}

/* ---------- Composants livres ---------- */

function couverture(l, classe = "") {
  const c = l.couverture || {};
  const motif = {
    souffle: [18, 30, 42, 54, 66].map((r) => `<circle cx="50" cy="150" r="${r}"/>`).join(""),
    soleil: `<circle cx="50" cy="112" r="17" class="plein"/>` + Array.from({ length: 16 }, (_, i) => {
      const a = i * Math.PI / 8, x = Math.cos(a), y = Math.sin(a);
      return `<path d="M${50 + 23 * x} ${112 + 23 * y}L${50 + 33 * x} ${112 + 33 * y}"/>`;
    }).join(""),
    portee: [0, 1, 2, 3, 4].map((i) => `<path d="M-5 ${92 + i * 9}C25 ${76 + i * 9} 60 ${122 + i * 9} 105 ${92 + i * 9}"/>`).join("") +
      `<circle cx="34" cy="103" r="4.5" class="plein"/><circle cx="66" cy="121" r="4.5" class="plein"/>`
  }[c.motif] || "";
  return `<div class="livre-couverture ${classe}" role="img" aria-label="Couverture : ${txt(l.titre)}"
      style="--fond:${attr(c.fond || "#5a0f24")};--encre:${attr(c.encre || "#fff")};--accent-livre:${attr(c.accent || "#e3b15b")}">
    <svg viewBox="0 0 100 150" preserveAspectRatio="xMidYMax slice" aria-hidden="true">${motif}</svg>
    <span class="livre-couverture-titre" aria-hidden="true">${txt(l.titre)}</span>
    ${l.image ? `<img src="${attr(l.image)}" alt="" loading="lazy" onerror="this.remove()">` : ""}
  </div>`;
}
const badgeExemple = (l) => (l.exemple ? `<span class="badge">Exemple</span>` : "");
const urlLivre = (l) => `livre.html?id=${encodeURIComponent(l.id)}`;
const urlCommande = (l) => `contact.html?livre=${encodeURIComponent(l.id)}`;
const listeThemes = (l) => `<ul class="themes" aria-label="Thèmes">${l.themes.map((t) => `<li>${txt(t)}</li>`).join("")}</ul>`;

/* ---------- Composants offres ---------- */

const tarif = (o) => (o.prix ? `<strong class="prix">${txt(o.prix)}</strong>` : `<strong class="badge badge-devis">Sur devis</strong>`);

function fidelite(f) {
  if (!f) return "";
  return `<div class="fidelite"><div class="fidelite-heures" aria-hidden="true">
      ${"<span>1 h</span>".repeat(f.payees)}${"<span class=\"offerte\">Offerte</span>".repeat(f.offertes)}</div>
    <p><strong>${txt(f.titre)}</strong><br>${txt(f.texte)}</p></div>`;
}

/* ---------- Pages ---------- */

function introuvable(zone, quoi, url, lien) {
  document.title = `${quoi} | Alex'HeartBeat`;
  zone.innerHTML = `<div class="cadre section"><h1>${quoi}</h1>
    <p class="chapeau">Le lien est peut-être incomplet ou la fiche a été renommée.</p>
    <p><a class="bouton" href="${url}">${lien}</a></p></div>`;
}

const RENDU = {
  accueil() {
    $("#eventail").innerHTML = CONFIG.eventail.map((id) => MUSIQUE.find((s) => s.id === id)).filter(Boolean)
      .map((s) => `<li><a href="${urlSortie(s)}">${pochette(s)}</a></li>`).join("");
    const albums = MUSIQUE.filter((s) => s.type === "album").slice(0, 2);
    $("#apercu-musique").innerHTML = albums.map((s) => `<a class="apercu-album" href="${urlSortie(s)}">${pochette(s)}
      <span class="apercu-album-titre">${txt(s.titre)}</span><span>${txt(s.annee)}</span></a>`).join("");
    $("#apercu-livres").innerHTML = LIVRES.slice(0, 3).map((l) => `<div class="apercu-livre">${couverture(l)}${badgeExemple(l)}</div>`).join("");
    $("#actualites").innerHTML = MUSIQUE.slice(0, 3).map((s) => carteSortie(s, false)).join("");
    $("#apercu-offres").innerHTML = OFFRES.map((o) =>
      `<li><a href="trouve-ta-voix.html#${o.id}"><span class="apercu-nom">${txt(o.nom)}</span>
        <span class="apercu-prix">${o.prix ? `<strong>${txt(o.prix)}</strong> ${txt(o.unite.split(",")[0])}` : `<span class="badge badge-devis">Sur devis</span>`}</span></a></li>`).join("");
  },

  musique() {
    for (const type of ["album", "single"]) {
      $(`#liste-${type}`).innerHTML = MUSIQUE.filter((s) => s.type === type).map((s) => carteSortie(s, true)).join("");
    }
    if (location.hash) document.getElementById(location.hash.slice(1))?.scrollIntoView();

    // Un seul lecteur ouvert à la fois, sur toute la largeur, sous la rangée de la sortie.
    const reglerBouton = (bouton, ouvert) => {
      const nom = ouvert ? "Masquer le lecteur" : "Afficher le lecteur";
      bouton.textContent = nom;
      bouton.setAttribute("aria-label", `${nom} : ${MUSIQUE.find((s) => s.id === bouton.dataset.lecteur).titre}`);
      bouton.setAttribute("aria-expanded", String(ouvert));
    };
    document.addEventListener("click", (e) => {
      const bouton = e.target.closest("[data-lecteur]");
      if (!bouton) return;
      const ouvrir = bouton.getAttribute("aria-expanded") !== "true";
      const precedent = $("[data-lecteur][aria-expanded='true']");
      if (precedent) { reglerBouton(precedent, false); $(".ligne-lecteur").remove(); }
      if (!ouvrir) return;
      const s = MUSIQUE.find((x) => x.id === bouton.dataset.lecteur);
      bouton.closest(".sortie").insertAdjacentHTML("afterend", `<li class="ligne-lecteur"><h3>${txt(s.titre)}</h3>${lecteur(s)}</li>`);
      reglerBouton(bouton, true);
      $(".ligne-lecteur").scrollIntoView({ block: "nearest" });
    });
  },

  album() {
    const zone = $("#contenu");
    const s = MUSIQUE.find((x) => x.id === parametre("id"));
    if (!s) return introuvable(zone, "Sortie introuvable", "musique.html", "Voir toute la musique");
    document.title = `${s.titre} | Alex'HeartBeat`;
    zone.innerHTML = `
      <div class="fiche-haut"><div class="cadre">
        <p class="retour"><a href="musique.html">Toute la musique</a></p>
        <div class="fiche">
          ${pochette(s, "pochette-grande")}
          <div class="fiche-texte"><h1>${txt(s.titre)}</h1>${etat(s)}${plateformes(s).length ? `<div class="plateformes">${liensEcoute(s)}</div>` : ""}</div>
        </div></div></div>
      ${s.titres.length || lecteursDe(s).length ? `<div class="cadre section ecoute${s.titres.length ? "" : " ecoute-seule"}">
        ${s.titres.length ? `<section><h2>Les ${s.titres.length} titres</h2><ol class="titres">${s.titres.map((t) =>
          `<li><span>${txt(t.titre)}${t.avec ? ` <small>avec ${txt(t.avec)}</small>` : ""}</span></li>`).join("")}</ol></section>` : ""}
        ${lecteursDe(s).length ? `<section><h2>Écouter ici</h2>${lecteur(s)}</section>` : ""}
      </div>` : ""}`;
  },

  livres() {
    $("#liste-livres").innerHTML = LIVRES.map((l) => `<li class="livre">
      <a class="livre-visuel" href="${urlLivre(l)}" tabindex="-1" aria-hidden="true">${couverture(l)}</a>
      <div class="livre-texte">${badgeExemple(l)}
        <h2><a href="${urlLivre(l)}">${txt(l.titre)}</a></h2>
        <p>${txt(l.resume)}</p>${listeThemes(l)}
        <p class="livre-message">${txt(l.message)}</p>
        <div class="actions"><a class="bouton" href="${urlCommande(l)}" aria-label="Commander : ${txt(l.titre)}">Commander</a>
          <a class="bouton bouton-contour" href="${urlLivre(l)}" aria-label="Voir la fiche : ${txt(l.titre)}">Voir la fiche</a></div>
      </div></li>`).join("");
  },

  livre() {
    const zone = $("#contenu");
    const l = LIVRES.find((x) => x.id === parametre("id"));
    if (!l) return introuvable(zone, "Livre introuvable", "livres.html", "Voir tous les livres");
    document.title = `${l.titre} | Alex'HeartBeat`;
    zone.innerHTML = `
      <div class="fiche-haut"><div class="cadre">
        <p class="retour"><a href="livres.html">Tous les livres</a></p>
        <div class="fiche fiche-livre">${couverture(l)}
          <div class="fiche-texte">${badgeExemple(l)}<h1>${txt(l.titre)}</h1><p class="chapeau">${txt(l.resume)}</p>
            <div class="actions"><a class="bouton" href="${urlCommande(l)}">Commander</a></div></div>
        </div></div></div>
      <div class="cadre section fiche-details">
        <section><h2>Le message</h2><p class="livre-message">${txt(l.message)}</p></section>
        <section><h2>Les thèmes</h2>${listeThemes(l)}</section>
      </div>`;
  },

  offres() {
    const fiche = (o) => `<li class="offre" id="${o.id}">
      <div class="offre-tete"><h3>${txt(o.nom)}</h3><p class="offre-accroche">${txt(o.accroche)}</p></div>
      <div class="offre-corps">
        ${o.texte ? `<p>${txt(o.texte)}</p>` : ""}
        ${o.points.length ? `<ul class="points">${o.points.map((p) => `<li>${txt(p)}</li>`).join("")}</ul>` : ""}
        ${fidelite(o.fidelite)}
        ${o.precision ? `<p class="precision">${txt(o.precision)}</p>` : ""}
      </div>
      <div class="offre-tarif"><p>${tarif(o)}${o.unite ? `<span>${txt(o.unite)}</span>` : ""}</p>
        <a class="bouton" href="contact.html?offre=${o.id}" aria-label="${o.prix ? "Choisir cette offre" : "Demander un devis"} : ${txt(o.nom)}">${o.prix ? "Choisir cette offre" : "Demander un devis"}</a></div>
    </li>`;
    for (const groupe of ["voix", "projets"]) {
      $(`#offres-${groupe}`).innerHTML = OFFRES.filter((o) => o.groupe === groupe).map(fiche).join("");
    }
    const cible = location.hash && document.getElementById(location.hash.slice(1));
    if (cible) cible.scrollIntoView();
  },

  contact() {
    const f = $("#formulaire");
    const choix = f.elements.offre;
    const offre = OFFRES.find((o) => o.id === parametre("offre"));
    const livre = LIVRES.find((l) => l.id === parametre("livre"));
    const option = (texte, choisi) => {
      const o = new Option(texte, texte, choisi, choisi);
      return o;
    };
    const groupe = (nom, options) => {
      const g = document.createElement("optgroup");
      g.label = nom;
      g.append(...options);
      return g;
    };
    choix.append(
      groupe("Trouve Ta Voix", OFFRES.map((o) => option(`${o.nom} (${o.prix ? [o.prix, o.unite.split(",")[0]].filter(Boolean).join(" ") : "sur devis"})`, o === offre))),
      groupe("Alex'HeartBeat", LIVRES.map((l) => option(`Livre : ${l.titre}${l.exemple ? " (exemple)" : ""}`, l === livre))),
      option("Autre projet", false)
    );
    if (livre) f.elements.message.value = `Bonjour,\n\nJe souhaite commander le livre « ${livre.titre} ».\n`;
    if (offre) document.body.dataset.univers = "voix";
    $("#adresse").innerHTML = lienEmail();
    const reseaux = liensReseaux("reseau");
    if (reseaux) $("#reseaux").innerHTML = reseaux;
    else $("#suivre").remove();

    f.addEventListener("submit", (e) => {
      e.preventDefault();
      const v = (nom) => f.elements[nom].value.trim();
      const vide = ["nom", "message"].find((nom) => !v(nom));
      if (vide) { f.elements[vide].value = ""; f.reportValidity(); return; }
      const corps = `Nom : ${v("nom")}\nE-mail : ${v("email")}\nOffre : ${v("offre")}\n\n${v("message")}`.replace(/\r?\n/g, "\r\n");
      location.href = `mailto:${CONFIG.email}?subject=${encodeURIComponent(`${v("offre")}, demande de ${v("nom")}`)}&body=${encodeURIComponent(corps)}`;
      $("#etat-envoi").textContent = "Votre messagerie s’ouvre avec le message prérempli : il reste à l’envoyer. Si rien ne s’ouvre, écrivez directement à l’adresse indiquée sur cette page.";
    });
  }
};

RENDU[document.body.dataset.page]?.();

/* Menus « Écouter » : un seul ouvert à la fois, fermé par Échap ou un clic à côté. */
document.addEventListener("click", (e) => {
  document.querySelectorAll(".ecouter[open]").forEach((menu) => { if (!menu.contains(e.target)) menu.open = false; });
});
document.addEventListener("keydown", (e) => {
  const menu = e.key === "Escape" && $(".ecouter[open]");
  if (menu) { menu.open = false; $("summary", menu).focus(); }
});
