/* Menu, pied de page et onde : communs à toutes les pages. */
"use strict";

const PAGES = [
  ["index.html", "Accueil"],
  ["musique.html", "Musique"],
  ["livres.html", "Livres"],
  ["trouve-ta-voix.html", "Trouve Ta Voix"],
  ["contact.html", "Contact"]
];

/* Protège le HTML et applique la typographie française (apostrophes, espaces insécables). */
function txt(valeur) {
  return String(valeur ?? "")
    .replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;")
    .replace(/'/g, "’").replace(/ ([?!:;€»])/g, "\u00a0$1").replace(/« /g, "«\u00a0");
}
/* Pour les attributs (adresses) : protection seule. */
function attr(valeur) {
  return String(valeur ?? "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/"/g, "&quot;");
}

function liensMenu() {
  const fichier = location.pathname.split("/").pop() || "index.html";
  const parent = { "album.html": "musique.html", "livre.html": "livres.html" };
  const actif = parent[fichier] || fichier;
  return PAGES.map(([url, nom]) =>
    `<li><a href="${url}"${url === actif ? ` aria-current="${url === fichier ? "page" : "true"}"` : ""}>${nom}</a></li>`
  ).join("");
}

const EMAIL_PROVISOIRE = CONFIG.email === "contact@example.com";
const lienEmail = () => (EMAIL_PROVISOIRE ? "Adresse à venir" : `<a href="mailto:${attr(CONFIG.email)}">${attr(CONFIG.email)}</a>`);

const ICONES = {
  Instagram: `<rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4.2"/><circle cx="17.2" cy="6.8" r=".6" fill="currentColor"/>`,
  Facebook: `<path d="M14 21v-8h3l.5-3.5H14V7.6c0-1.1.5-1.8 1.9-1.8h1.7V2.9C17 2.8 16 2.7 15.2 2.7c-2.7 0-4.4 1.6-4.4 4.5v2.3H7.7V13h3.1v8"/>`,
  YouTube: `<rect x="2" y="5" width="20" height="14" rx="4"/><path d="M10 9l5.2 3-5.2 3z" fill="currentColor"/>`,
  TikTok: `<path d="M14 3v12.5a3.8 3.8 0 1 1-3.8-3.8M14 3c.3 2.9 2.2 4.6 5 4.8"/>`
};
/* Liens des réseaux renseignés dans data/config.js, sous forme d'éléments de liste. */
function liensReseaux(classe = "") {
  return Object.entries(CONFIG.reseaux).filter(([, url]) => url).map(([nom, url]) =>
    `<li><a class="${classe}" href="${attr(url)}" target="_blank" rel="noopener">
      <svg class="icone" viewBox="0 0 24 24" aria-hidden="true">${ICONES[nom] || ""}</svg><span>${txt(nom)}</span><span class="visuellement-cache"> (nouvel onglet)</span></a></li>`).join("");
}

const MARQUE = `<a class="marque" href="index.html" aria-label="Alex'HeartBeat et Trouve Ta Voix, accueil">
  <span>Alex'HeartBeat</span><span>Trouve Ta Voix</span></a>`;

customElements.define("site-entete", class extends HTMLElement {
  connectedCallback() {
    this.innerHTML = `
      <a class="evitement" href="#contenu">Aller au contenu</a>
      <header class="entete"><div class="cadre entete-barre">
        ${MARQUE}
        <button class="menu-bouton" type="button" aria-expanded="false" aria-controls="menu">
          <span class="menu-texte">Menu</span><span class="menu-icone" aria-hidden="true"></span>
        </button>
        <nav id="menu" class="menu" aria-label="Menu principal"><ul>${liensMenu()}</ul></nav>
      </div></header>`;
    const bouton = this.querySelector(".menu-bouton");
    const menu = this.querySelector(".menu");
    const basculer = (ouvert) => {
      bouton.setAttribute("aria-expanded", ouvert);
      bouton.querySelector(".menu-texte").textContent = ouvert ? "Fermer" : "Menu";
      menu.classList.toggle("ouvert", ouvert);
    };
    const estOuvert = () => bouton.getAttribute("aria-expanded") === "true";
    bouton.addEventListener("click", () => basculer(!estOuvert()));
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && estOuvert()) { basculer(false); bouton.focus(); }
    });
    document.addEventListener("click", (e) => {
      if (estOuvert() && !this.contains(e.target)) basculer(false);
    });
  }
});

customElements.define("site-pied", class extends HTMLElement {
  connectedCallback() {
    const reseaux = liensReseaux();
    this.innerHTML = `
      <footer class="pied"><div class="cadre pied-grille">
        <div>${MARQUE}<p>© ${new Date().getFullYear()} Alex'HeartBeat</p></div>
        <nav aria-label="Pied de page"><ul>${liensMenu()}</ul></nav>
        <div><p>Vous avez un projet&nbsp;?</p>
          <p>${lienEmail()}</p>
          ${reseaux ? `<ul class="pied-reseaux">${reseaux}</ul>` : ""}</div>
      </div></footer>`;
  }
});

/* L'onde : une note tenue dont le vibrato s'ouvre puis se pose.
   <site-onde></site-onde> horizontale, <site-onde sens="vertical"></site-onde> verticale. */
customElements.define("site-onde", class extends HTMLElement {
  connectedCallback() {
    const vertical = this.getAttribute("sens") === "vertical";
    const points = [];
    for (let i = 0; i <= 240; i++) {
      const t = i / 240;
      const ampleur = 44 * Math.pow(Math.sin(Math.PI * t), 1.6) * (0.35 + 0.65 * t);
      const long = (t * 1000).toFixed(1);
      const large = (50 + ampleur * Math.sin(t * Math.PI * 13)).toFixed(1);
      points.push(vertical ? `${large} ${long}` : `${long} ${large}`);
    }
    const ligne = "M" + points.join("L");
    const fond = ligne + (vertical ? "L101 1000L101 0Z" : "L1000 101L0 101Z");
    this.setAttribute("aria-hidden", "true");
    this.innerHTML = `<svg viewBox="${vertical ? "0 0 100 1000" : "0 0 1000 100"}" preserveAspectRatio="none" focusable="false">
      <path class="onde-fond" d="${fond}"/><path class="onde-ligne" d="${ligne}" vector-effect="non-scaling-stroke"/></svg>`;
  }
});
