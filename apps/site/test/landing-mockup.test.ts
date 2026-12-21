// @vitest-environment happy-dom
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import type { Locale } from "@radarnaque/shared";
import { describe, expect, it } from "vitest";
import { toHtml } from "../src/h";
import {
	MAIN_WIDTHS,
	MOCKUP_TEXT,
	mockupNode,
	SHOTS,
} from "../src/landing/mockup";
import { renderLanding } from "../src/landing/render";
import { PLANS } from "../src/pages-i18n";

const SITE = resolve(import.meta.dirname, "..");
const CSS = readFileSync(resolve(SITE, "src/landing/mockup.css"), "utf8");
const LOCALES: Locale[] = ["fr", "nl"];

/** Monte la maquette d'une langue dans le document et renvoie sa racine. */
function monter(locale: Locale): HTMLElement {
	document.body.innerHTML = toHtml(mockupNode(locale));
	const root = document.body.firstElementChild;
	if (!(root instanceof HTMLElement)) throw new Error("maquette absente");
	return root;
}

/** URL des images de la maquette (src et srcset). */
function imageUrls(root: HTMLElement): string[] {
	const urls = new Set<string>();
	for (const el of root.querySelectorAll("img, source")) {
		const src = el.getAttribute("src");
		if (src) urls.add(src);
		for (const part of (el.getAttribute("srcset") ?? "").split(","))
			if (part.trim()) urls.add(part.trim().split(/\s+/)[0] ?? "");
	}
	return [...urls];
}

/** Largeur et hauteur d'un AVIF (boîte `ispe`) ou d'un WebP avec perte (VP8). */
function dimensions(url: string, fichier: Buffer): [number, number] {
	if (url.endsWith(".avif")) {
		const ispe = fichier.indexOf("ispe");
		expect(ispe, url).toBeGreaterThan(0);
		return [fichier.readUInt32BE(ispe + 8), fichier.readUInt32BE(ispe + 12)];
	}
	expect(fichier.toString("latin1", 0, 4), url).toBe("RIFF");
	expect(fichier.toString("latin1", 12, 16), url).toBe("VP8 ");
	return [fichier.readUInt16LE(26) & 0x3fff, fichier.readUInt16LE(28) & 0x3fff];
}

/**
 * Métadonnées présentes : blocs RIFF autres que l'image pour un WebP ; pour un
 * AVIF, dans les boîtes avant les données (`mdat`), éléments EXIF ou XMP (`mime`)
 * et profils ICC (`prof`, `rICC`).
 */
function metadonnees(url: string, fichier: Buffer): string[] {
	if (url.endsWith(".webp")) {
		const blocs: string[] = [];
		for (let i = 12; i + 8 <= fichier.length; ) {
			blocs.push(fichier.toString("latin1", i, i + 4));
			const taille = fichier.readUInt32LE(i + 4);
			i += 8 + taille + (taille % 2);
		}
		return blocs.filter((bloc) => bloc !== "VP8 ");
	}
	const entete = fichier.subarray(0, fichier.indexOf("mdat"));
	return ["Exif", "mime", "prof", "rICC"].filter((type) =>
		entete.includes(type),
	);
}

/** Toutes les chaînes d'un objet de textes, en profondeur. */
function chaines(valeur: unknown): string[] {
	if (typeof valeur === "string") return [valeur];
	if (Array.isArray(valeur)) return valeur.flatMap(chaines);
	if (valeur && typeof valeur === "object")
		return Object.values(valeur).flatMap(chaines);
	return [];
}

describe("maquette du produit (spec landing §4)", () => {
	it("maquette : adresse en texte, aucune URL vers 2ememain.be hors du texte de l'adresse, aucune image distante", () => {
		for (const locale of LOCALES) {
			const html = toHtml(mockupNode(locale));
			const root = monter(locale);
			// L'adresse est un texte dans la barre de la fenêtre.
			const adresse = root.querySelector(".mk-url");
			expect(adresse?.textContent).toBe(MOCKUP_TEXT[locale].address);
			// Aucune ressource distante : ni <image>, ni href, ni url() ; les seules
			// images sont les photos de public/mockup/, servies par le site.
			expect(html).not.toMatch(/<image\b|\shref=|url\(/i);
			expect(imageUrls(root).length).toBeGreaterThan(0);
			for (const url of imageUrls(root)) expect(url).toMatch(/^\/mockup\//);
			// Seule URL du HTML : l'espace de noms SVG.
			expect(
				html
					.match(/https?:\/\/[^\s"<]+/g)
					?.filter((url) => url !== "http://www.w3.org/2000/svg") ?? [],
			).toEqual([]);
			// « 2ememain.be » n'apparaît qu'une fois au plus, dans le texte de l'adresse.
			const occurrences = html.match(/2ememain\.be/g) ?? [];
			expect(occurrences.length).toBe(
				(adresse?.textContent ?? "").includes("2ememain.be") ? 1 : 0,
			);
			// Rien d'interactif : la maquette est une illustration.
			expect(
				root.querySelectorAll("a, button, input, textarea, select"),
			).toHaveLength(0);
			expect(root.getAttribute("role")).toBe("img");
			expect(root.getAttribute("aria-label")).toBe(MOCKUP_TEXT[locale].alt);
		}
		expect(MOCKUP_TEXT.fr.address).toBe(
			"www.2ememain.be/v/telephonie-mobile/…",
		);
		// En néerlandais, la fiche est celle de 2dehands (le même site, en Flandre).
		expect(MOCKUP_TEXT.nl.address).toMatch(/^www\.2dehands\.be\/v\//);
		// La feuille de style ne charge rien non plus.
		expect(CSS).not.toMatch(/url\(|@import/);
	});

	it("photos du produit : la première en grand (3:2), quatre vignettes, AVIF avec repli WebP", () => {
		const root = monter("fr");
		// Photo principale : la première, dans toutes les largeurs, chargée tout de suite
		// (au-dessus de la ligne de flottaison à 1440 × 900).
		const principale = root.querySelector(".mk-photo picture");
		const avif = principale?.querySelector("source");
		expect(avif?.getAttribute("type")).toBe("image/avif");
		expect(avif?.getAttribute("srcset")).toBe(
			MAIN_WIDTHS.map((w) => `/mockup/photo-1-${w}.avif ${w}w`).join(", "),
		);
		const img = principale?.querySelector("img");
		expect(img?.getAttribute("src")).toBe("/mockup/photo-1-720.webp");
		expect(img?.getAttribute("srcset")).toBe(
			MAIN_WIDTHS.map((w) => `/mockup/photo-1-${w}.webp ${w}w`).join(", "),
		);
		expect(img?.getAttribute("sizes")).toBe(avif?.getAttribute("sizes"));
		expect(img?.getAttribute("sizes")).toMatch(/^\(max-width: 767px\) 1px, /);
		expect([img?.getAttribute("width"), img?.getAttribute("height")]).toEqual([
			"720",
			"480",
		]);
		expect(img?.getAttribute("loading")).toBeNull();
		// Illustration (role="img") : les photos elles-mêmes sont muettes.
		expect(img?.getAttribute("alt")).toBe("");

		// Vignettes : les quatre photos, la première en cours ; à l'approche.
		const vignettes = [...root.querySelectorAll(".mk-thumbs .mk-thumb")];
		expect(vignettes).toHaveLength(4);
		expect(vignettes[0]?.classList.contains("mk-thumb--current")).toBe(true);
		expect(SHOTS).toEqual([1, 2, 3, 4]);
		vignettes.forEach((vignette, i) => {
			const shot = SHOTS[i];
			expect(vignette.querySelector("source")?.getAttribute("srcset")).toBe(
				`/mockup/photo-${shot}-thumb-84.avif 1x, /mockup/photo-${shot}-thumb-168.avif 2x`,
			);
			const v = vignette.querySelector("img");
			expect(v?.getAttribute("src")).toBe(
				`/mockup/photo-${shot}-thumb-84.webp`,
			);
			expect(v?.getAttribute("loading")).toBe("lazy");
			expect(v?.getAttribute("alt")).toBe("");
			expect([v?.getAttribute("width"), v?.getAttribute("height")]).toEqual([
				"84",
				"58",
			]);
		});
		// Le compteur suit le nombre de photos.
		expect(root.querySelector(".mk-counter")?.textContent).toBe(
			`1/${SHOTS.length}`,
		);
	});

	it("fichiers des photos : présents dans public/, aux dimensions annoncées, sans métadonnée, légers", () => {
		const root = monter("fr");
		for (const url of imageUrls(root)) {
			const fichier = readFileSync(resolve(SITE, "public", url.slice(1)));
			const [w, h] = dimensions(url, fichier);
			const largeur = /-(\d+)\.(?:avif|webp)$/.exec(url)?.[1];
			if (url.includes("-thumb-")) {
				expect([w, h], url).toEqual(largeur === "84" ? [84, 58] : [168, 116]);
				expect(fichier.length, url).toBeLessThan(5_000);
			} else {
				expect([w, h], url).toEqual([
					Number(largeur),
					(Number(largeur) * 2) / 3,
				]);
				expect(fichier.length, url).toBeLessThan(80_000);
			}
			// Ni EXIF (position GPS comprise), ni XMP, ni profil couleur : sRGB nu.
			expect(metadonnees(url, fichier), url).toEqual([]);
		}
	});

	it("pastille et panneau : « Risque élevé », « 82 », trois raisons avec leurs badges de gravité", () => {
		const root = monter("fr");
		// La pastille suit le titre de l'annonce.
		const titre = root.querySelector(".mk-title");
		expect(titre?.textContent).toContain("iPhone 13 Pro 128 Go, comme neuf");
		const pastille = titre?.querySelector(".mk-pill");
		expect(pastille?.textContent).toBe("Risque élevé · 82/100");
		expect(pastille?.querySelector(".mk-dot--high")).not.toBeNull();

		const panneau = root.querySelector(".mk-panel");
		expect(panneau?.querySelector(".mk-panel__title")?.textContent).toBe(
			"Analyse Radarnaque",
		);
		expect(panneau?.querySelector(".mk-score__value")?.textContent).toBe("82");
		expect(panneau?.querySelector(".mk-score__max")?.textContent).toBe("/100");
		expect(panneau?.querySelector(".mk-verdict")?.textContent).toBe(
			"Risque élevé",
		);
		expect(
			panneau
				?.querySelector<HTMLElement>(".mk-bar__fill")
				?.getAttribute("style"),
		).toBe("width:82%");
		expect(panneau?.querySelector(".mk-summary")?.textContent).toBe(
			MOCKUP_TEXT.fr.summary,
		);
		const raisons = [...(panneau?.querySelectorAll(".mk-reasons li") ?? [])];
		expect(raisons).toHaveLength(3);
		expect(
			raisons.map((li) => [
				li.querySelector(".mk-sev")?.className,
				li.querySelector(".mk-sev")?.textContent,
			]),
		).toEqual([
			["mk-sev mk-sev--danger", "Grave"],
			["mk-sev mk-sev--warning", "Attention"],
			["mk-sev mk-sev--info", "Info"],
		]);
		// La troisième raison vient des photos : trop belles, déjà vues ailleurs.
		expect(raisons[2]?.textContent).toMatch(
			/photos trouvées sur une autre annonce/i,
		);
	});

	it("contenu fictif : prix, vendeur inscrit depuis 3 jours, paiement par lien dans la description", () => {
		const root = monter("fr");
		expect(root.querySelector(".mk-price")?.textContent).toBe(
			MOCKUP_TEXT.fr.price,
		);
		expect(root.querySelector(".mk-seller")?.textContent).toContain(
			"membre depuis 3 jours",
		);
		expect(root.querySelector(".mk-desc")?.textContent).toMatch(/lien/);
		expect(root.querySelector(".mk-search")).not.toBeNull();
		expect(
			root.querySelectorAll(".mk-crumbs li").length,
		).toBeGreaterThanOrEqual(3);
	});

	it("NL : textes de la maquette en néerlandais", () => {
		const root = monter("nl");
		expect(root.querySelector(".mk-pill")?.textContent).toBe(
			"Hoog risico · 82/100",
		);
		expect(root.querySelector(".mk-panel__title")?.textContent).toBe(
			"Radarnaque-analyse",
		);
		expect(
			[...root.querySelectorAll(".mk-sev")].map((badge) => badge.textContent),
		).toEqual(["Ernstig", "Let op", "Info"]);
		expect(root.querySelector(".mk-seller")?.textContent).toContain("3 dagen");
		// Aucun texte propre au français dans la maquette néerlandaise, et inversement.
		const fr = chaines(MOCKUP_TEXT.fr);
		const nl = chaines(MOCKUP_TEXT.nl);
		const propresFr = fr.filter((t) => !nl.some((n) => n.includes(t)));
		const propresNl = nl.filter((t) => !fr.some((f) => f.includes(t)));
		expect(propresFr.length).toBeGreaterThan(10);
		const htmlNl = root.textContent ?? "";
		for (const texte of propresFr) expect(htmlNl).not.toContain(texte);
		const htmlFr = monter("fr").textContent ?? "";
		for (const texte of propresNl) expect(htmlFr).not.toContain(texte);
	});

	it("la landing insère la maquette de sa langue dans son emplacement", () => {
		for (const locale of LOCALES) {
			document.body.innerHTML = renderLanding(locale, {
				offer: PLANS,
				storeUrl: null,
			});
			const place = document.querySelector("[data-mockup]");
			expect(place?.querySelector(".mk-panel")).not.toBeNull();
			expect(place?.textContent).toContain(MOCKUP_TEXT[locale].title);
		}
	});
});

describe("mockup.css", () => {
	const DEBUT = "couleurs du site tiers : début";
	const FIN = "couleurs du site tiers : fin";
	const COULEUR = /#[0-9a-f]{3,8}\b|\brgba?\(|\bhsla?\(/i;

	it("couleurs imitant le site tiers regroupées dans un seul bloc de variables commenté de mockup.css", () => {
		const lignes = CSS.split("\n");
		const debuts = lignes.flatMap((l, i) => (l.includes(DEBUT) ? [i] : []));
		const fins = lignes.flatMap((l, i) => (l.includes(FIN) ? [i] : []));
		expect(debuts).toHaveLength(1);
		expect(fins).toHaveLength(1);
		const [debut = 0] = debuts;
		const [fin = 0] = fins;
		expect(fin).toBeGreaterThan(debut);
		// Dans le bloc : seulement des variables --mk-…, des commentaires et des lignes vides.
		const bloc = lignes.slice(debut + 1, fin);
		const variables = bloc.filter((l) => /^\s*--mk-[a-z0-9-]+\s*:/.test(l));
		expect(variables.length).toBeGreaterThan(5);
		for (const ligne of bloc) {
			const vide = /^\s*$/.test(ligne);
			const commentaire = /^\s*(?:\/\*|\*)/.test(ligne);
			const variable =
				/^\s*--mk-[a-z0-9-]+:\s*[^;]+;\s*(?:\/\*.*\*\/)?\s*$/.test(ligne);
			expect(vide || commentaire || variable, ligne).toBe(true);
		}
		// Hors du bloc : aucune couleur brute.
		const dehors = [...lignes.slice(0, debut), ...lignes.slice(fin + 1)];
		expect(dehors.filter((l) => COULEUR.test(l))).toEqual([]);
		// Rayons et police de la fiche imitée : dans le bloc aussi (--mk-r-*, --mk-font).
		for (const nom of ["--mk-r-s", "--mk-r-m", "--mk-r-l", "--mk-font"])
			expect(
				variables.some((l) => l.includes(`${nom}:`)),
				nom,
			).toBe(true);
		const rayonsBruts = dehors.filter((l) =>
			/border-radius:[^;]*\b[1-9]\d*px/.test(l),
		);
		expect(rayonsBruts).toEqual([]);
		const polices = dehors.filter((l) => /font-family:/.test(l));
		expect(polices.length).toBeGreaterThan(0);
		for (const ligne of polices)
			expect(ligne, ligne).toMatch(/font-family:\s*var\(--[\w-]+\);/);
	});

	it("flottement de 6 s et 4 px coupé sous mouvement réduit ; sous 768 px, plus de fenêtre", () => {
		expect(CSS).toMatch(/animation:\s*mk-float 6s/);
		expect(CSS).toMatch(/translateY\(-4px\)/);
		expect(CSS).toMatch(
			/@media \(prefers-reduced-motion: reduce\)[^}]*\{[^}]*animation:\s*none/,
		);
		expect(CSS).toMatch(/@media \(max-width: 767px\)/);
		const mobile = CSS.slice(CSS.indexOf("@media (max-width: 767px)"));
		// Titre, pastille et panneau seuls : la fenêtre, la galerie, le prix et le
		// vendeur disparaissent.
		const cache = /^([^{]*)\{\s*display:\s*none;\s*\}/m.exec(
			mobile.slice(mobile.indexOf(".mk-chrome")),
		)?.[1];
		for (const sel of [".mk-chrome", ".mk-main", ".mk-price", ".mk-seller"])
			expect(cache?.split(",").map((s) => s.trim())).toContain(sel);
		// Panneau à plat, dans le flux.
		expect(mobile).toMatch(/\.mk-panel\s*\{[^}]*position:\s*static/);
		// Sans les marges négatives de 768-1023 px : le panneau reste dans la gouttière.
		expect(mobile).toMatch(/\.mk-panel\s*\{[^}]*margin:\s*8px 0 0;/);
		expect(mobile).toMatch(/\.mk\s*\{[^}]*animation:\s*none/);
	});

	it("entre 768 et 1023 px, le panneau ne couvre que la colonne de droite (la description reste lisible) et la fenêtre grandit avec lui", () => {
		const debut = CSS.indexOf("@media (max-width: 1023px)");
		expect(debut).toBeGreaterThan(-1);
		const bloc = CSS.slice(debut, CSS.indexOf("@media (max-width: 767px)"));
		// Dans le flux de la colonne de droite, jusqu'au bord de la fenêtre moins --mk-out.
		expect(bloc).toMatch(/\.mk-panel\s*\{[^}]*position:\s*static/);
		expect(bloc).toMatch(
			/\.mk-panel\s*\{[^}]*margin:\s*6px calc\(-16px - var\(--mk-pad\) - var\(--mk-out\)\) 0 -16px/,
		);
		// Le prix et le vendeur, sous le panneau, disparaissent.
		const cache = /^([^{]*)\{\s*display:\s*none;\s*\}/m.exec(
			bloc.slice(bloc.indexOf(".mk-price")),
		)?.[1];
		for (const sel of [".mk-price", ".mk-tag", ".mk-seller", ".mk-contact"])
			expect(cache?.split(",").map((s) => s.trim())).toContain(sel);
	});
});
