/* Affichage des contenus de data/ dans les pages. */
"use strict";

const $ = (selecteur, racine = document) => racine.querySelector(selecteur);
const parametre = (nom) => new URLSearchParams(location.search).get(nom);
const NOM_SITE = "Alex’Heartbeat";

/* ---------- Dates et tri ---------- */

const MOIS = ["janvier", "février", "mars", "avril", "mai", "juin", "juillet", "août", "septembre", "octobre", "novembre", "décembre"];
/* "2026" → 2026 ; "2026-06" → juin 2026 ; "2026-06-12" → 12 juin 2026. Rien n'est complété. */
function dateLisible(date) {
  const [annee, mois, jour] = String(date || "").split("-");
  if (!mois) return annee;
  return `${jour ? `${Number(jour) === 1 ? "1er" : Number(jour)} ` : ""}${MOIS[mois - 1]} ${annee}`;
}
/* « À venir » d'abord, puis du plus récent au plus ancien, puis les fiches sans date.
   "sortie_apres" classe une fiche juste au-dessus d'une autre quand seule son année est connue. */
function trier(creations) {
  const cle = (c) => {
    const date = String(c.date || "");
    const repere = date.length <= 4 && c.sortie_apres && creations.find((x) => x.id === c.sortie_apres && x !== c);
    return repere ? `${repere.date}~` : date;
  };
  const comparer = (a, b) => (a < b ? 1 : a > b ? -1 : 0);
  return [...creations].sort((a, b) => (b.a_venir === true) - (a.a_venir === true) || comparer(cle(a), cle(b)));
}

/* ---------- Composants communs ---------- */

const badge = (c) => `${c.a_venir ? `<span class="badge badge-venir">À venir</span>` : ""}${c.exemple ? `<span class="badge">Exemple</span>` : ""}`;
const NOM_TYPE = { album: "Album", single: "Single", livre: "Livre", meditation: "Méditation", autre: "Autre" };
const meta = (c) => `<p class="meta">${[NOM_TYPE[c.type], dateLisible(c.date)].filter(Boolean).map((m) => `<span>${txt(m)}</span>`).join("")}${badge(c)}</p>`;
const lienFiche = (c) => c.lien ? `<a class="bouton bouton-contour" href="${attr(c.lien)}"${/^https?:/.test(c.lien) ? ` target="_blank" rel="noopener"` : ""}>Découvrir<span class="visuellement-cache"> ${txt(c.titre)}</span></a>` : "";
const paragraphes = (texte) => String(texte || "").split(/\n\s*\n/).filter(Boolean).map((p) => `<p>${txt(p)}</p>`).join("");

const MOTIFS = {
  souffle: [18, 30, 42, 54, 66].map((r) => `<circle cx="50" cy="150" r="${r}"/>`).join(""),
  soleil: `<circle cx="50" cy="112" r="17" class="plein"/>` + Array.from({ length: 16 }, (_, i) => {
    const a = i * Math.PI / 8, x = Math.cos(a), y = Math.sin(a);
    return `<path d="M${50 + 23 * x} ${112 + 23 * y}L${50 + 33 * x} ${112 + 33 * y}"/>`;
  }).join(""),
  portee: [0, 1, 2, 3, 4].map((i) => `<path d="M-5 ${92 + i * 9}C25 ${76 + i * 9} 60 ${122 + i * 9} 105 ${92 + i * 9}"/>`).join("") +
    `<circle cx="34" cy="103" r="4.5" class="plein"/><circle cx="66" cy="121" r="4.5" class="plein"/>`
};
/* Visuel provisoire dessous ; l'image, si elle existe et se charge, le recouvre. */
function couverture(c, classe = "") {
  const mot = Math.max(...c.titre.split(/\s+/).map((m) => m.length * (m === m.toUpperCase() ? 0.76 : 0.52)));
  return `<span class="couverture ${c.motif ? `couverture-livre motif-${attr(c.motif)}` : ""} ${classe}" style="--corps:${Math.min(14, 80 / mot).toFixed(1)}cqi" aria-hidden="true">
    ${c.motif ? `<svg viewBox="0 0 100 150" preserveAspectRatio="xMidYMax slice">${MOTIFS[c.motif] || ""}</svg>` : ""}
    <span class="couverture-titre">${txt(c.titre).replace(/-/g, "\u2060-\u2060")}</span>
    ${c.couverture ? `<img src="${attr(c.couverture)}" alt="" width="600" height="600" loading="lazy" onerror="this.remove()">` : ""}</span>`;
}

/* ---------- Écoute ---------- */

const PLATEFORMES = [["spotify", "Spotify"], ["deezer", "Deezer"], ["apple_music", "Apple Music"], ["youtube", "YouTube"]];
const plateformes = (s) => (s.a_venir ? [] : PLATEFORMES.filter(([cle]) => s[cle]));
const LECTEURS = {
  spotify: {
    hauteur: 352,
    adresse: (url) => url.replace("open.spotify.com/", "open.spotify.com/embed/"),
    attributs: `allow="autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture"`
  },
  deezer: {
    hauteur: 300,
    adresse: (url) => url.replace(/^https:\/\/www\.deezer\.com\/(?:[a-z]{2}\/)?/, "https://widget.deezer.com/widget/dark/"),
    attributs: `allow="encrypted-media; clipboard-write"`
  },
  apple_music: {
    hauteur: 450,
    adresse: (url) => url.replace("music.apple.com", "embed.music.apple.com"),
    attributs: `allow="autoplay *; encrypted-media *; fullscreen *; clipboard-write"
      sandbox="allow-forms allow-popups allow-same-origin allow-scripts allow-storage-access-by-user-activation allow-top-navigation-by-user-activation"`
  }
};
/* Choix du visiteur. Le stockage peut être bloqué : le choix vaut alors pour la page en cours. */
const CLE_LECTEUR = "lecteur-prefere";
let lecteurChoisi = null;
try { lecteurChoisi = localStorage.getItem(CLE_LECTEUR); } catch { /* stockage indisponible */ }
if (lecteurChoisi === "apple") lecteurChoisi = "apple_music"; // ancien nom
function memoriserLecteur(cle) {
  lecteurChoisi = cle;
  try { localStorage.setItem(CLE_LECTEUR, cle); } catch { /* stockage indisponible */ }
}

/* Lecteur intégré (au choix du visiteur) et liens vers les plateformes. */
function lecteur(s) {
  const dispo = plateformes(s).filter(([cle]) => LECTEURS[cle]);
  if (!dispo.length) return "";
  const actif = dispo.find(([cle]) => cle === lecteurChoisi);
  let cadre = `<p class="lecteur-invite">Choisissez votre lecteur. Votre choix sera retenu pour la prochaine fois.</p>`;
  if (actif) {
    const [cle, nom] = actif, l = LECTEURS[cle];
    cadre = `<iframe src="${attr(l.adresse(s[cle]))}" title="Lecteur ${nom} : ${txt(s.titre)}" height="${l.hauteur}" loading="lazy" ${l.attributs}></iframe>`;
  }
  return `<div class="lecteur" data-sortie="${attr(s.id)}">
    <div class="lecteur-choix" role="group" aria-label="Choix du lecteur">${dispo.map(([cle, nom]) =>
      `<button type="button" data-plateforme="${cle}" aria-pressed="${actif?.[0] === cle}">${nom}</button>`).join("")}</div>
    <div class="lecteur-cadre">${cadre}</div></div>`;
}
const liensEcoute = (s) => `<ul class="liens-ecoute">${plateformes(s).map(([cle, nom]) =>
  `<li><a href="${attr(s[cle])}" target="_blank" rel="noopener" aria-label="Écouter ${txt(s.titre)} sur ${nom} (nouvel onglet)">${nom}</a></li>`).join("")}</ul>`;

function activerLecteurs(sorties) {
  document.addEventListener("click", (e) => {
    const bouton = e.target.closest("[data-plateforme]");
    if (!bouton || bouton.getAttribute("aria-pressed") === "true") return;
    const bloc = bouton.closest(".lecteur");
    const parent = bloc.parentElement;
    const cle = bouton.dataset.plateforme;
    memoriserLecteur(cle);
    bloc.outerHTML = lecteur(sorties.find((s) => s.id === bloc.dataset.sortie));
    $(`[data-plateforme="${cle}"]`, parent).focus();
  });
}

/* ---------- Listes de créations ---------- */

function ligne(c, url) {
  return `<li class="ligne" id="${attr(c.id)}">
    <a class="ligne-lien" href="${url}">${couverture(c)}
      <span class="ligne-titre">${txt(c.titre)}</span></a>
    <div class="ligne-infos">${meta(c)}${c.descriptif ? `<p class="ligne-descriptif">${txt(c.descriptif)}</p>` : ""}</div>
    <div class="ligne-actions">${plateformes(c).length
      ? `<button class="bouton bouton-contour" type="button" data-ecouter="${attr(c.id)}" aria-expanded="false" aria-controls="ecoute-${attr(c.id)}">Écouter<span class="visuellement-cache"> ${txt(c.titre)}</span></button>` : ""}${lienFiche(c)}</div>
    ${plateformes(c).length ? `<div class="ligne-ecoute" id="ecoute-${attr(c.id)}" hidden></div>` : ""}
  </li>`;
}

/* filtres : [type, nom au pluriel, ancre] ; l'ancre permet un lien direct, par exemple #albums. */
function listeFiltree(creations, urlFiche, filtres) {
  const triees = trier(creations);
  const zone = $("#filtres");
  zone.innerHTML = [["", "Tout", ""], ...filtres].map(([type, nom, ancre]) =>
    `<button type="button" data-type="${type}" data-ancre="${ancre}">${nom}</button>`).join("");
  const afficher = (type) => {
    const visibles = triees.filter((c) => !type || (type === "autre" ? !filtres.some(([t]) => t !== "autre" && t === c.type) : c.type === type));
    $("#liste").innerHTML = visibles.map((c) => ligne(c, `${urlFiche}?id=${encodeURIComponent(c.id)}`)).join("")
      || `<li class="vide">Aucune création dans cette rubrique pour le moment.</li>`;
    zone.querySelectorAll("button").forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.type === type)));
    return visibles.length;
  };
  const depuisAncre = () => filtres.find(([, , ancre]) => `#${ancre}` === location.hash)?.[0] || "";
  afficher(depuisAncre());
  window.addEventListener("hashchange", () => afficher(depuisAncre()));
  zone.addEventListener("click", (e) => {
    const b = e.target.closest("button");
    if (!b) return;
    const n = afficher(b.dataset.type);
    $("#filtre-etat").textContent = `${n} ${n > 1 ? "créations affichées" : "création affichée"}`;
    history.replaceState(null, "", b.dataset.ancre ? `#${b.dataset.ancre}` : location.pathname + location.search);
  });
}

/* ---------- Offres ---------- */

const boutonOffre = (o) => {
  const nom = o.prix ? "Demander cette offre" : "Demander un devis";
  return `<a class="bouton" href="echanges.html?offre=${encodeURIComponent(o.id)}" aria-label="${nom} : ${txt(o.nom)}">${nom}</a>`;
};
function fidelite(o) {
  if (!o.fidelite_titre) return "";
  return `<div class="fidelite"><div class="fidelite-heures" aria-hidden="true">
      ${"<span>1 h</span>".repeat(o.fidelite_payees)}${"<span class=\"offerte\">Offerte</span>".repeat(o.fidelite_offertes)}</div>
    <p><strong>${txt(o.fidelite_titre)}</strong><br>${txt(o.fidelite_texte)}</p></div>`;
}

/* ---------- Pages ---------- */

function introuvable(quoi, url, lien) {
  document.title = `${quoi} | ${NOM_SITE}`;
  $("#contenu").innerHTML = `<div class="cadre titre-page fin-page"><h1>${quoi}</h1>
    <p class="chapeau">Le lien est peut-être incomplet ou la fiche a été renommée.</p>
    <p class="actions"><a class="bouton" href="${url}">${lien}</a></p></div>`;
}

const RENDU = {
  async accueil() {
    const c = await CONFIGURATION;
    if (!c.photo_accueil) return;
    const photo = new Image();
    photo.alt = c.photo_accueil_description || "";
    photo.onerror = () => photo.remove();
    photo.src = c.photo_accueil;
    const zone = $("#photo-accueil");
    if (photo.alt) zone.removeAttribute("aria-hidden");
    zone.append(photo);
  },

  async musique() {
    const { creations } = await donnees("musique");
    listeFiltree(creations, "album.html", [["album", "Albums", "albums"], ["single", "Singles", "singles"], ["autre", "Autres", "autres"]]);
    activerLecteurs(creations);
    // Un seul panneau d'écoute ouvert à la fois.
    $("#liste").addEventListener("click", (e) => {
      const bouton = e.target.closest("[data-ecouter]");
      if (!bouton) return;
      const ouvrir = bouton.getAttribute("aria-expanded") !== "true";
      document.querySelectorAll("[data-ecouter][aria-expanded='true']").forEach((b) => {
        b.setAttribute("aria-expanded", "false");
        const p = document.getElementById(b.getAttribute("aria-controls"));
        p.hidden = true; p.innerHTML = "";
      });
      if (!ouvrir) return;
      const s = creations.find((x) => x.id === bouton.dataset.ecouter);
      const panneau = document.getElementById(bouton.getAttribute("aria-controls"));
      panneau.innerHTML = `${lecteur(s)}<p class="liens-titre">Ouvrir sur une plateforme</p>${liensEcoute(s)}`;
      panneau.hidden = false;
      bouton.setAttribute("aria-expanded", "true");
      panneau.scrollIntoView({ block: "nearest" });
    });
  },

  async lecture() {
    const { creations } = await donnees("lecture");
    listeFiltree(creations, "livre.html", [["livre", "Livres", "livres"], ["meditation", "Méditations", "meditations"], ["autre", "Autres", "autres"]]);
  },

  async album() {
    const { creations } = await donnees("musique");
    const s = creations.find((x) => x.id === parametre("id"));
    if (!s) return introuvable("Sortie introuvable", "creations-musique.html", "Voir toute la musique");
    document.title = `${s.titre} | ${NOM_SITE}`;
    activerLecteurs(creations);
    $("#contenu").innerHTML = `
      <div class="cadre fiche">
        <p class="retour"><a href="creations-musique.html">Toute la musique</a></p>
        ${couverture(s, "couverture-grande")}
        <div class="fiche-texte"><h1>${txt(s.titre)}</h1>${meta(s)}
          ${s.descriptif ? `<p class="chapeau">${txt(s.descriptif)}</p>` : ""}${lienFiche(s)}
          ${plateformes(s).length ? liensEcoute(s) : ""}</div>
      </div>
      <div class="cadre fin-page ecoute">
        ${s.titres.length ? `<section><h2>Les ${s.titres.length} titres</h2><ol class="titres">${s.titres.map((t) =>
          `<li><span>${txt(t.titre)}${t.avec ? ` <small>avec ${txt(t.avec)}</small>` : ""}</span></li>`).join("")}</ol></section>` : ""}
        ${lecteur(s) ? `<section><h2>Écouter ici</h2>${lecteur(s)}</section>` : ""}
      </div>`;
  },

  async livre() {
    const { creations } = await donnees("lecture");
    const l = creations.find((x) => x.id === parametre("id"));
    if (!l) return introuvable("Fiche introuvable", "creations-lecture.html", "Voir toute la lecture");
    document.title = `${l.titre} | ${NOM_SITE}`;
    const demande = l.type === "livre" ? "Commander" : l.type === "meditation" ? "Échanger sur cette méditation" : "Poser une question";
    $("#contenu").innerHTML = `
      <div class="cadre fiche">
        <p class="retour"><a href="creations-lecture.html">Toute la lecture</a></p>
        ${couverture(l, "couverture-grande")}
        <div class="fiche-texte"><h1>${txt(l.titre)}</h1>${meta(l)}
          <p class="chapeau">${txt(l.descriptif)}</p>
          ${l.themes.length ? `<ul class="themes" aria-label="Thèmes">${l.themes.map((t) => `<li>${txt(t)}</li>`).join("")}</ul>` : ""}
          <div class="actions">${lienFiche(l) || `<a class="bouton" href="echanges.html?lecture=${encodeURIComponent(l.id)}">${demande}</a>`}</div></div>
      </div>
      <div class="cadre fin-page lecture">
        ${l.texte ? `<div class="lecture-texte">${paragraphes(l.texte)}</div>` : ""}
        ${l.message ? `<p class="message">${txt(l.message)}</p>` : ""}
      </div>`;
  },

  async offres() {
    const { besoins, offres } = await donnees("offres");
    $("#besoins").innerHTML = besoins.map((b) => `<li><a href="#${attr(b.offre)}"><span class="besoin-nom">${txt(b.titre)}</span><span>${txt(b.detail)}</span></a></li>`).join("");
    const fiche = (o) => `<li class="offre" id="${attr(o.id)}" tabindex="-1">
      <div class="offre-tete"><h3>${txt(o.nom)}</h3><p>${txt(o.accroche)}</p></div>
      <div class="offre-corps">
        ${o.texte ? `<p>${txt(o.texte)}</p>` : ""}
        ${o.points.length ? `<ul class="points">${o.points.map((p) => `<li>${txt(p)}</li>`).join("")}</ul>` : ""}
        ${fidelite(o)}
        ${o.precision ? `<p class="precision">${txt(o.precision)}</p>` : ""}
      </div>
      <div class="offre-tarif"><p><strong class="prix">${txt(o.prix || "Sur devis")}</strong>${o.unite ? `<span>${txt(o.unite)}</span>` : ""}</p>${boutonOffre(o)}</div>
    </li>`;
    for (const groupe of ["voix", "projets"]) {
      $(`#offres-${groupe}`).innerHTML = offres.filter((o) => o.groupe === groupe).map(fiche).join("");
    }
    if (location.hash) document.getElementById(location.hash.slice(1))?.scrollIntoView();
  },

  async "prestations-alex"() {
    const { prestations } = await donnees("prestations");
    $("#prestations").innerHTML = prestations.map((p) => `<li><h3>${txt(p.nom)}</h3><p>${txt(p.texte)}</p>
      <a class="lien" href="echanges.html?prestation=${encodeURIComponent(p.id)}" aria-label="En parler : ${txt(p.nom)}">En parler</a></li>`).join("");
  },

  async echanges() {
    const f = $("#formulaire");
    const etat = $("#etat-envoi");
    const c = await CONFIGURATION;
    f.elements.objet.append(...c.objets.map((o) => new Option(o.libelle.replace(/'/g, "’"), o.id)));
    if (c.utiliser_google_form === true) return afficherGoogleForm(f, c);
    const envoiDirect = Boolean(c.web3forms_cle.trim());
    const libelleBouton = envoiDirect ? "Envoyer le message" : "Préparer l’e-mail";
    const bouton = $("#envoyer");
    bouton.textContent = libelleBouton;
    bouton.disabled = false;
    if (!envoiDirect) bouton.insertAdjacentHTML("afterend", `<p class="aide">Votre messagerie s’ouvrira avec le message prêt à envoyer.</p>`);

    // Le reste ne doit pas bloquer le formulaire si un fichier manque.
    preremplir(f).catch(() => {});

    // Les accès choisissent l'objet sans recharger la page : le texte déjà saisi est conservé.
    $("#acces").addEventListener("click", (e) => {
      const lien = e.target.closest("[data-choix]");
      if (!lien || e.ctrlKey || e.metaKey || e.shiftKey || e.altKey) return;
      e.preventDefault();
      f.elements.objet.value = lien.dataset.choix;
      $("#acces-etat").textContent = `Objet choisi : ${f.elements.objet.selectedOptions[0].text}`;
      f.focus({ preventScroll: true });
      f.scrollIntoView();
    });

    const secours = `Vous pouvez aussi écrire à <a href="mailto:${attr(c.email)}">${attr(c.email)}</a>${c.telephone ? ` ou appeler le <a href="${attr(lienTelephone(c.telephone))}">${attr(c.telephone).replace(/ /g, "\u00a0")}</a>` : ""}.`;
    const annoncer = (genre, html) => { etat.className = `etat-envoi ${genre}`; etat.innerHTML = html; };
    const v = (nom) => f.elements[nom].value.trim();

    for (const nom of ["nom", "prenom", "message"]) {
      const champ = f.elements[nom];
      const controler = () => champ.setCustomValidity(champ.value && !champ.value.trim() ? "Ce champ ne peut pas contenir seulement des espaces." : "");
      champ.addEventListener("input", controler);
    }

    f.addEventListener("submit", async (e) => {
      e.preventDefault();
      if (bouton.disabled) return;
      const objet = f.elements.objet.selectedOptions[0].text;
      const sujet = `${objet} : ${v("prenom")} ${v("nom")}`;

      if (!envoiDirect) {
        const entete = [["Nom", v("nom")], ["Prénom", v("prenom")], ["E-mail", v("email")], ["Téléphone", v("telephone")], ["Objet", objet]];
        const corps = `${entete.filter(([, valeur]) => valeur).map((l) => l.join(" : ")).join("\n")}\n\n${v("message")}`.replace(/\r?\n/g, "\r\n");
        annoncer("info", `Votre messagerie s’ouvre avec le message prérempli : il reste à l’envoyer. Si rien ne s’ouvre, ${secours.replace("Vous pouvez aussi écrire", "écrivez").replace("ou appeler", "ou appelez")}`);
        location.href = `mailto:${c.email}?subject=${encodeURIComponent(sujet)}&body=${encodeURIComponent(corps)}`;
        return;
      }

      bouton.disabled = true;
      bouton.textContent = "Envoi en cours…";
      annoncer("", "");
      const arret = new AbortController();
      const minuteur = setTimeout(() => arret.abort(), 20000);
      try {
        const reponse = await fetch("https://api.web3forms.com/submit", {
          method: "POST",
          headers: { "Content-Type": "application/json", Accept: "application/json" },
          signal: arret.signal,
          body: JSON.stringify({
            access_key: c.web3forms_cle.trim(), subject: sujet, from_name: `${v("prenom")} ${v("nom")}`,
            nom: v("nom"), prenom: v("prenom"), email: v("email"), telephone: v("telephone"),
            objet, message: v("message"), botcheck: f.elements.botcheck.checked
          })
        });
        const resultat = await reponse.json();
        if (!reponse.ok || resultat.success !== true) throw new Error(resultat.message || `Erreur ${reponse.status}`);
        f.reset();
        annoncer("succes", "Message envoyé. Merci, nous vous répondrons par e-mail.");
      } catch (erreur) {
        console.error("Envoi du formulaire :", erreur);
        annoncer("erreur", erreur.name === "AbortError"
          ? `L’envoi a pris trop de temps et n’a pas pu être confirmé. Votre texte est conservé : réessayez dans un instant. ${secours}`
          : `Le message n’a pas été envoyé. Votre texte est conservé : vérifiez votre connexion, puis réessayez. ${secours}`);
      } finally {
        clearTimeout(minuteur);
        bouton.disabled = false;
        bouton.textContent = libelleBouton;
        etat.focus();
      }
    });
  }
};

/* Formulaire de secours : le Google Form remplace celui du site, dont la liste d'objets sert encore à la présélection. */
async function afficherGoogleForm(f, c) {
  const zone = document.createElement("section");
  zone.id = f.id;
  zone.className = "google-form";
  zone.tabIndex = -1;
  zone.setAttribute("aria-label", "Formulaire");
  zone.innerHTML = `<p><a class="lien" target="_blank" rel="noopener">Ouvrir le formulaire dans un nouvel onglet</a></p>`;
  f.replaceWith(zone);
  const lien = $("a", zone);

  // Google attend le libellé exact de son formulaire, avec l'apostrophe droite, tel qu'il figure dans la configuration.
  const adresseGoogle = (parametres) => {
    const url = new URL(c.google_form_adresse);
    const objet = c.objets.find((o) => o.id === f.elements.objet.value);
    for (const [nom, valeur] of Object.entries(parametres)) url.searchParams.set(nom, valeur);
    if (objet) {
      url.searchParams.set("usp", "pp_url");
      url.searchParams.set(c.google_form_champ_objet, objet.libelle);
    }
    return url.href;
  };
  // Un cadre neuf à chaque choix : changer son adresse ajouterait une étape au bouton Retour.
  const afficher = () => {
    lien.href = adresseGoogle({ hl: "fr" });
    $("iframe", zone)?.remove();
    const cadre = document.createElement("iframe");
    cadre.title = "Formulaire de demande (Google Forms)";
    cadre.src = adresseGoogle({ embedded: "true", hl: "fr" });
    // Après l'envoi, Google affiche sa confirmation en haut du cadre : on y ramène le visiteur, resté en bas.
    cadre.addEventListener("load", () => cadre.addEventListener("load", () => zone.scrollIntoView()), { once: true });
    zone.append(cadre);
  };

  await preremplir(f).catch(() => {});
  afficher();

  $("#acces").addEventListener("click", (e) => {
    const choix = e.target.closest("[data-choix]");
    if (!choix || e.ctrlKey || e.metaKey || e.shiftKey || e.altKey) return;
    e.preventDefault();
    // Même objet : le cadre reste en place, avec le texte déjà saisi.
    if (f.elements.objet.value !== choix.dataset.choix) {
      f.elements.objet.value = choix.dataset.choix;
      afficher();
    }
    $("#acces-etat").textContent = `Objet choisi : ${f.elements.objet.selectedOptions[0].text}`;
    zone.focus({ preventScroll: true });
    zone.scrollIntoView();
  });
}

/* Objet et message selon la page d'origine : ?objet=, ?offre=, ?prestation= ou ?lecture= (ancien ?livre=). */
async function preremplir(f) {
  const choisir = (id) => { if ([...f.elements.objet.options].some((o) => o.value === id)) f.elements.objet.value = id; };
  // Ne remplace jamais un texte déjà saisi pendant le chargement.
  const ecrire = (phrase) => { if (!f.elements.message.value) f.elements.message.value = `Bonjour,\n\n${phrase.replace(/'/g, "’").replace(/« /g, "«\u00a0").replace(/ ([»:])/g, "\u00a0$1")}\n\n`; };
  if (parametre("objet")) choisir(parametre("objet"));
  if (parametre("offre")) {
    const o = (await donnees("offres")).offres.find((x) => x.id === parametre("offre"));
    if (!o) return;
    choisir(o.id === "offre-personnalisee" ? "devis" : "trouve-ta-voix");
    ecrire(o.prix ? `L'offre « ${o.nom} » m'intéresse (${[o.prix, o.unite].filter(Boolean).join(", ")}).` : `Je souhaite un devis pour l'offre « ${o.nom} ».`);
  }
  if (parametre("prestation")) {
    const p = (await donnees("prestations")).prestations.find((x) => x.id === parametre("prestation"));
    if (!p) return;
    choisir("alexheartbeat");
    ecrire(`Je souhaite échanger au sujet d'une prestation Alex'Heartbeat : « ${p.nom} ».`);
  }
  const lecture = parametre("lecture") || parametre("livre");
  if (lecture) {
    const l = (await donnees("lecture")).creations.find((x) => x.id === lecture);
    if (!l) return;
    choisir(l.type === "meditation" ? "bible" : "autre");
    ecrire(l.type === "livre" ? `Je souhaite commander le livre « ${l.titre} ».` : `Je souhaite échanger au sujet de « ${l.titre} ».`);
  }
}

RENDU[document.body.dataset.page]?.().catch((erreur) => {
  console.error(erreur);
  if (document.body.dataset.page === "accueil") return; // l'accueil reste complet sans données
  $("#contenu").insertAdjacentHTML("beforeend", `<div class="cadre fin-page"><p class="etat-envoi erreur" role="alert">Les contenus n’ont pas pu être chargés. Vérifiez votre connexion, puis rechargez la page.</p></div>`);
});
