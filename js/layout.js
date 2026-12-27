/* Menu, pied de page et chargement des données : communs à toutes les pages. */
"use strict";

/* Page, nom, sous-pages. */
const MENU = [
  ["index.html", "Accueil"],
  ["creations.html", "Créations", [["creations-musique.html", "Musique"], ["creations-lecture.html", "Lecture"]]],
  ["prestations.html", "Prestations", [["trouve-ta-voix.html", "Trouve Ta Voix"], ["prestations-alexheartbeat.html", "Alex'Heartbeat"]]],
  ["echanges.html", "Échanges"]
];
/* Les fiches n'apparaissent pas au menu : elles y sont rattachées à leur liste. */
const RATTACHEMENT = { "album.html": "creations-musique.html", "livre.html": "creations-lecture.html" };

/* Protège le HTML et applique la typographie française (apostrophes, espaces insécables). */
function txt(valeur) {
  return String(valeur ?? "")
    .replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;")
    .replace(/'/g, "’").replace(/ ([?!:;€»])/g, "\u00a0$1").replace(/« /g, "«\u00a0");
}
/* Pour les attributs : protection seule. */
function attr(valeur) {
  return String(valeur ?? "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/"/g, "&quot;");
}

/* Lit un fichier de data/. Le navigateur revérifie toujours qu'il est à jour. */
async function donnees(nom) {
  const reponse = await fetch(`data/${nom}.json`, { cache: "no-cache" });
  if (!reponse.ok) throw new Error(`data/${nom}.json : ${reponse.status}`);
  return reponse.json();
}
const CONFIGURATION = donnees("configuration");
CONFIGURATION.catch(() => {}); // l'erreur est affichée par la page

/* Depuis une page Trouve Ta Voix ou Prestations, le lien Échanges emporte l'objet du message. */
const adresse = (url) => url === "echanges.html" && document.body.dataset.objet
  ? `${url}?objet=${document.body.dataset.objet}` : url;

const FICHIER = location.pathname.split("/").pop() || "index.html";
const PAGE_MENU = RATTACHEMENT[FICHIER] || FICHIER;
function lienMenu(url, nom, sous = []) {
  const courant = url === FICHIER ? "page" : (url === PAGE_MENU || sous.some(([u]) => u === PAGE_MENU)) ? "true" : "";
  return `<a href="${adresse(url)}"${courant ? ` aria-current="${courant}"` : ""}>${txt(nom)}</a>`;
}

const ICONES = {
  Instagram: `<rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4.2"/><circle cx="17.2" cy="6.8" r=".6" fill="currentColor"/>`,
  Facebook: `<path d="M14 21v-8h3l.5-3.5H14V7.6c0-1.1.5-1.8 1.9-1.8h1.7V2.9C17 2.8 16 2.7 15.2 2.7c-2.7 0-4.4 1.6-4.4 4.5v2.3H7.7V13h3.1v8"/>`,
  YouTube: `<rect x="2" y="5" width="20" height="14" rx="4"/><path d="M10 9l5.2 3-5.2 3z" fill="currentColor"/>`,
  TikTok: `<path d="M14 3v12.5a3.8 3.8 0 1 1-3.8-3.8M14 3c.3 2.9 2.2 4.6 5 4.8"/>`
};
const listeReseaux = (c) => c.reseaux.filter((r) => r.adresse).map((r) =>
  `<li><a href="${attr(r.adresse)}" target="_blank" rel="noopener"><svg class="icone" viewBox="0 0 24 24" aria-hidden="true">${ICONES[r.nom] || ""}</svg>${txt(r.nom)}<span class="visuellement-cache"> (nouvel onglet)</span></a></li>`).join("");
/* « 06 12 34 56 78 » devient « +33612345678 » dans le lien d'appel. */
const lienTelephone = (numero) => `tel:${numero.replace(/[^\d+]/g, "").replace(/^0/, "+33")}`;
const listeCoordonnees = (c) => [
  c.email && `<li><a href="mailto:${attr(c.email)}">${attr(c.email)}</a></li>`,
  c.telephone && `<li><a href="${attr(lienTelephone(c.telephone))}">${attr(c.telephone).replace(/ /g, "\u00a0")}</a></li>`
].filter(Boolean).join("");

const LOGO = `<a class="logo" href="index.html" aria-label="Alex’Heartbeat, accueil"><img src="images/logo-alexheartbeat.png" alt="" width="1536" height="1024"></a>`;

customElements.define("site-entete", class extends HTMLElement {
  connectedCallback() {
    this.innerHTML = `
      <a class="evitement" href="#contenu">Aller au contenu</a>
      <header class="entete"><div class="cadre entete-barre">
        ${LOGO}
        <button class="menu-bouton" type="button" aria-expanded="false" aria-controls="menu">
          <span class="menu-texte">Menu</span><span class="menu-icone" aria-hidden="true"></span>
        </button>
        <nav id="menu" class="menu" aria-label="Menu principal"><ul>${MENU.map(([url, nom, sous], i) => sous
          ? `<li class="menu-groupe">${lienMenu(url, nom, sous)}
              <button class="menu-fleche" type="button" aria-expanded="false" aria-controls="sous-menu-${i}" aria-label="Sous-menu ${nom}"></button>
              <ul class="sous-menu" id="sous-menu-${i}">${sous.map(([u, n]) => `<li>${lienMenu(u, n)}</li>`).join("")}</ul></li>`
          : `<li>${lienMenu(url, nom)}</li>`).join("")}<li class="menu-contact"><a href="${adresse("echanges.html")}">Contact</a></li></ul></nav>
      </div></header>`;
    const bouton = this.querySelector(".menu-bouton");
    const menu = this.querySelector(".menu");
    const fleches = [...this.querySelectorAll(".menu-fleche")];
    const basculer = (ouvert) => {
      bouton.setAttribute("aria-expanded", ouvert);
      bouton.querySelector(".menu-texte").textContent = ouvert ? "Fermer" : "Menu";
      menu.classList.toggle("ouvert", ouvert);
    };
    const fermerSousMenus = (sauf) => fleches.forEach((f) => { if (f !== sauf) f.setAttribute("aria-expanded", "false"); });
    const estOuvert = (b) => b.getAttribute("aria-expanded") === "true";
    bouton.addEventListener("click", () => basculer(!estOuvert(bouton)));
    fleches.forEach((f) => {
      f.addEventListener("click", () => { fermerSousMenus(f); f.setAttribute("aria-expanded", String(!estOuvert(f))); });
      f.parentElement.addEventListener("focusout", (e) => {
        if (!f.parentElement.contains(e.relatedTarget)) f.setAttribute("aria-expanded", "false");
      });
    });
    document.addEventListener("keydown", (e) => {
      if (e.key !== "Escape") return;
      const fleche = fleches.find(estOuvert);
      if (fleche) { fermerSousMenus(); fleche.focus(); }
      else if (estOuvert(bouton)) { basculer(false); bouton.focus(); }
    });
    document.addEventListener("click", (e) => {
      if (!this.contains(e.target)) { fermerSousMenus(); basculer(false); }
    });
  }
});

customElements.define("site-pied", class extends HTMLElement {
  connectedCallback() {
    this.innerHTML = `
      <footer class="pied"><div class="cadre pied-grille">
        ${LOGO}
        <nav aria-label="Pied de page"><ul>${MENU.map(([url, nom, sous]) => `<li>${lienMenu(url, nom, sous)}</li>`).join("")}</ul></nav>
        <ul class="coordonnees" data-coordonnees></ul>
        <ul class="reseaux" data-reseaux aria-label="Réseaux sociaux"></ul>
        <p class="pied-mention">© ${new Date().getFullYear()} Alex’Heartbeat</p>
      </div></footer>`;
    CONFIGURATION.then((c) => {
      document.querySelectorAll("[data-coordonnees]").forEach((el) => { el.innerHTML = listeCoordonnees(c); });
      document.querySelectorAll("[data-reseaux]").forEach((el) => { el.innerHTML = listeReseaux(c); });
    }, () => {});
  }
});
