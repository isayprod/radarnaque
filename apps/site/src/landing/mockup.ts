/**
 * Maquette du produit de la landing (spec landing §4) : une fenêtre de navigateur
 * qui montre une fiche d'annonce refaite à la main dans la mise en page d'une
 * fiche 2ememain (2dehands en néerlandais), avec la pastille Radarnaque après le
 * titre et son panneau ouvert.
 *
 * Annonce, prix, vendeur et analyse sont fictifs. Aucun logo, aucune image ni
 * aucun fichier du site imité ; le nom du site n'apparaît qu'en texte (adresse,
 * fil d'Ariane). Les photos du produit sont de vraies photos d'un iPhone 13 Pro
 * bleu Sierra, d'Anthony Choren sur Unsplash (Licence Unsplash, usage commercial
 * permis ; `public/mockup/`, spec 2026-12-21-maquette-vraies-photos).
 * Les couleurs du site imité sont des classes, définies dans le bloc de variables
 * de `mockup.css` ; celles de Radarnaque viennent des tokens.
 *
 * La maquette est une illustration (`role="img"` et sa description) : rien n'y
 * est cliquable, aucun titre n'entre dans le plan de la page.
 */
import type { Locale } from "@radarnaque/shared";
import { h, type VNode } from "../h.ts";
import { logoNode } from "../logo-node.ts";

type Severity = "danger" | "warning" | "info";

export interface MockupReason {
	severity: Severity;
	/** Libellé du badge de gravité (celui de l'extension). */
	label: string;
	text: string;
}

export interface MockupText {
	/** Description de l'illustration pour les lecteurs d'écran. */
	alt: string;
	/** Adresse affichée dans la barre de la fenêtre (texte seul). */
	address: string;
	/** Barre du haut du site imité. */
	search: string;
	messages: string;
	profile: string;
	post: string;
	otherLang: string;
	back: string;
	/** Fil d'Ariane, du site à la catégorie. */
	crumbs: readonly string[];
	/** Fiche : galerie, actions, titre, prix, mode de remise, vendeur, contact. */
	photoCount: string;
	save: string;
	share: string;
	title: string;
	price: string;
	delivery: string;
	sellerName: string;
	sellerSince: string;
	contact: string;
	descriptionTitle: string;
	description: string;
	/** Pastille et panneau : mêmes libellés que l'extension. */
	level: string;
	score: string;
	panelTitle: string;
	summary: string;
	reasonsLabel: string;
	reasons: readonly [MockupReason, MockupReason, MockupReason];
}

/** Score de l'analyse montrée (« Risque élevé »). */
const SCORE = 82;

export const MOCKUP_TEXT: Record<Locale, MockupText> = {
	fr: {
		alt: "Exemple : une annonce d'iPhone 13 Pro sur 2ememain, avec la pastille Radarnaque « Risque élevé · 82/100 » après le titre et son analyse ouverte.",
		address: "www.2ememain.be/v/telephonie-mobile/…",
		search: "Que cherchez-vous ?",
		messages: "Messages",
		profile: "Mon profil",
		post: "Publier une annonce",
		otherLang: "NL",
		back: "Retour",
		crumbs: ["2ememain", "Téléphones", "Apple iPhone"],
		photoCount: "1/4",
		save: "Enregistrer",
		share: "Partager",
		title: "iPhone 13 Pro 128 Go, comme neuf",
		price: "€ 209,00",
		delivery: "Envoi",
		sellerName: "Kevin D.",
		sellerSince: "Particulier · membre depuis 3 jours",
		contact: "Envoyer un message",
		descriptionTitle: "Description",
		description:
			"iPhone 13 Pro bleu Sierra, 128 Go, comme neuf, jamais réparé. Câble fourni. Je travaille à l'étranger : paiement uniquement par le lien que je vous envoie, envoi le jour même.",
		level: "Risque élevé",
		score: `${SCORE}/100`,
		panelTitle: "Analyse Radarnaque",
		summary:
			"Arnaque probable : prix très bas, compte tout récent et paiement demandé hors de la plateforme.",
		reasonsLabel: "Pourquoi",
		reasons: [
			{
				severity: "danger",
				label: "Grave",
				text: "Paiement exigé par un lien envoyé par le vendeur.",
			},
			{
				severity: "warning",
				label: "Attention",
				text: "Prix 45 % sous les annonces comparables.",
			},
			{
				severity: "info",
				label: "Info",
				text: "Photos trouvées sur une autre annonce.",
			},
		],
	},
	nl: {
		alt: "Voorbeeld: een advertentie voor een iPhone 13 Pro op 2dehands, met de Radarnaque-badge „Hoog risico · 82/100” na de titel en de analyse open.",
		address: "www.2dehands.be/v/telefonie/…",
		search: "Waar ben je naar op zoek?",
		messages: "Berichten",
		profile: "Mijn profiel",
		post: "Advertentie plaatsen",
		otherLang: "FR",
		back: "Terug",
		crumbs: ["2dehands", "Telefoons", "Apple iPhone"],
		photoCount: "1/4",
		save: "Bewaren",
		share: "Delen",
		title: "iPhone 13 Pro 128 GB, zo goed als nieuw",
		price: "€ 209,00",
		delivery: "Verzenden",
		sellerName: "Kevin D.",
		sellerSince: "Particulier · 3 dagen lid",
		contact: "Bericht sturen",
		descriptionTitle: "Beschrijving",
		description:
			"Sierra-blauwe iPhone 13 Pro, 128 GB, zo goed als nieuw, nooit hersteld. Kabel inbegrepen. Ik werk in het buitenland: betalen kan alleen via de link die ik je stuur, verzending dezelfde dag.",
		level: "Hoog risico",
		score: `${SCORE}/100`,
		panelTitle: "Radarnaque-analyse",
		summary:
			"Waarschijnlijk oplichting: heel lage prijs, gloednieuw account en betaling buiten het platform gevraagd.",
		reasonsLabel: "Waarom",
		reasons: [
			{
				severity: "danger",
				label: "Ernstig",
				text: "Betaling geëist via een link van de verkoper.",
			},
			{
				severity: "warning",
				label: "Let op",
				text: "Prijs 45 % onder vergelijkbare advertenties.",
			},
			{
				severity: "info",
				label: "Info",
				text: "Foto's gevonden in een andere advertentie.",
			},
		],
	},
};

/** Icône au trait, 16 px (loupe, cœur, partage, retour, fermer). */
function icon(d: string, size = 16): VNode {
	return h(
		"svg",
		{
			xmlns: "http://www.w3.org/2000/svg",
			viewBox: "0 0 24 24",
			width: size,
			height: size,
			fill: "none",
			stroke: "currentColor",
			"stroke-width": "2",
			"stroke-linecap": "round",
			"stroke-linejoin": "round",
			"aria-hidden": "true",
		},
		h("path", { d }),
	);
}

const ICONS = {
	search: "M11 18a7 7 0 1 1 0-14 7 7 0 0 1 0 14Zm9 2-4.3-4.3",
	heart: "M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10Z",
	share: "M12 15V4m0 0L8 8m4-4 4 4M5 13v5a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-5",
	back: "M15 18l-6-6 6-6",
	close: "M6 6l12 12M18 6 6 18",
};

/** Photos de l'annonce, dans l'ordre de la galerie (`photo-1` : photo principale). */
export const SHOTS = [1, 2, 3, 4] as const;
type Shot = (typeof SHOTS)[number];

/** Dossier des photos dans `public/` (générées par `scripts/mockup-photos.sh`). */
const PHOTOS = "/mockup";

/** Largeurs de la photo principale (3:2), de 480 à 1200 px. */
export const MAIN_WIDTHS = [480, 720, 960, 1200] as const;

/**
 * Largeur peinte de la photo principale : elle tient entière (3:2) dans la galerie
 * en 16:10, soit 94 % de sa largeur (578 px dès 1060 px de large, la fenêtre fait
 * alors 980 px ; au-dessous, la galerie fait à peu près la fenêtre moins 380 px).
 * Sous 768 px la galerie est masquée : 1px, la plus petite suffit.
 */
const MAIN_SIZES =
	"(max-width: 767px) 1px, (min-width: 1060px) 578px, calc(94vw - 357px)";

/** `srcset` d'une liste de fichiers (`[chemin, descripteur]`). */
function srcset(list: readonly (readonly [string, string])[]): string {
	return list.map(([path, descriptor]) => `${path} ${descriptor}`).join(", ");
}

/**
 * Photo principale, entière sur le fond gris de la galerie (comme sur une vraie
 * fiche). AVIF, repli WebP. Chargée tout de suite : à 1440 × 900, elle est
 * au-dessus de la ligne de flottaison.
 */
function mainPhotoNode(): VNode {
	const files = (ext: string) =>
		srcset(
			MAIN_WIDTHS.map(
				(w) => [`${PHOTOS}/photo-1-${w}.${ext}`, `${w}w`] as const,
			),
		);
	return h(
		"picture",
		{},
		h("source", {
			type: "image/avif",
			srcset: files("avif"),
			sizes: MAIN_SIZES,
		}),
		h("img", {
			src: `${PHOTOS}/photo-1-720.webp`,
			srcset: files("webp"),
			sizes: MAIN_SIZES,
			width: 720,
			height: 480,
			alt: "",
			decoding: "async",
		}),
	);
}

/** Vignette (84 × 58, en 1x et 2x), chargée seulement à l'approche. */
function thumbNode(shot: Shot): VNode {
	const files = (ext: string) =>
		srcset([
			[`${PHOTOS}/photo-${shot}-thumb-84.${ext}`, "1x"],
			[`${PHOTOS}/photo-${shot}-thumb-168.${ext}`, "2x"],
		]);
	return h(
		"picture",
		{},
		h("source", { type: "image/avif", srcset: files("avif") }),
		h("img", {
			src: `${PHOTOS}/photo-${shot}-thumb-84.webp`,
			srcset: files("webp"),
			width: 84,
			height: 58,
			alt: "",
			loading: "lazy",
			decoding: "async",
		}),
	);
}

/** Pastille de résultat après le titre (BadgePill de l'extension, en statique). */
function pillNode(t: MockupText): VNode {
	return h(
		"span",
		{ class: "mk-pill" },
		h("span", { class: "mk-dot mk-dot--high", "aria-hidden": "true" }),
		h("span", {}, t.level),
		// Filet de 1 px à l'écran ; « · » lu sans CSS.
		h("span", { class: "mk-sep" }, " · "),
		h("span", { class: "mk-pill__score" }, t.score),
	);
}

/** Panneau ouvert sous la pastille (RiskBadge et AiSection de l'extension, en statique). */
function panelNode(t: MockupText): VNode {
	return h(
		"div",
		{ class: "mk-panel" },
		h(
			"div",
			{ class: "mk-panel__head" },
			logoNode({ size: 14 }),
			h("p", { class: "mk-panel__title" }, t.panelTitle),
			h("span", { class: "mk-panel__close" }, icon(ICONS.close)),
		),
		h(
			"div",
			{ class: "mk-panel__body" },
			h(
				"div",
				{ class: "mk-score-block" },
				// Verdict avant le score dans le DOM, à droite à l'écran (comme l'extension).
				h(
					"div",
					{ class: "mk-score-row" },
					h(
						"span",
						{ class: "mk-verdict" },
						h("span", { class: "mk-dot mk-dot--high", "aria-hidden": "true" }),
						h("span", {}, t.level),
					),
					h(
						"p",
						{ class: "mk-score" },
						h("span", { class: "mk-score__value" }, String(SCORE)),
						h("span", { class: "mk-score__max" }, "/100"),
					),
				),
				h(
					"div",
					{ class: "mk-bar" },
					h("div", { class: "mk-bar__fill", style: `width:${SCORE}%` }),
				),
			),
			h("p", { class: "mk-summary" }, t.summary),
			h(
				"div",
				{ class: "mk-why" },
				h("p", { class: "mk-label" }, t.reasonsLabel),
				h(
					"ul",
					{ class: "mk-reasons" },
					t.reasons.map((reason) =>
						h(
							"li",
							{},
							h(
								"span",
								{ class: `mk-sev mk-sev--${reason.severity}` },
								reason.label,
							),
							h("span", {}, reason.text),
						),
					),
				),
			),
		),
	);
}

/** Barre du haut du site imité : emplacement du logo, recherche, liens et bouton. */
function headerNode(t: MockupText): VNode {
	return h(
		"div",
		{ class: "mk-header" },
		// Pas de logo du site : une forme neutre à sa place.
		h("span", { class: "mk-logo", "aria-hidden": "true" }),
		h(
			"div",
			{ class: "mk-search" },
			h("span", { class: "mk-search__field" }, t.search),
			h("span", { class: "mk-search__button" }, icon(ICONS.search)),
		),
		h(
			"div",
			{ class: "mk-header__links" },
			h("span", { class: "mk-link" }, t.messages),
			h("span", { class: "mk-link" }, t.profile),
			h("span", { class: "mk-cta" }, t.post),
			h("span", { class: "mk-link" }, t.otherLang),
		),
	);
}

/** Maquette du produit dans la langue de la page. */
export function mockupNode(locale: Locale): VNode {
	const t = MOCKUP_TEXT[locale];
	return h(
		"div",
		{ class: "mk", role: "img", "aria-label": t.alt },
		h(
			"div",
			{ class: "mk-chrome" },
			h(
				"span",
				{ class: "mk-dots", "aria-hidden": "true" },
				h("span", {}),
				h("span", {}),
				h("span", {}),
			),
			h("span", { class: "mk-url" }, t.address),
			h("span", { class: "mk-ext" }, logoNode({ size: 14 })),
		),
		h(
			"div",
			{ class: "mk-page" },
			headerNode(t),
			h(
				"div",
				{ class: "mk-body" },
				h(
					"div",
					{ class: "mk-nav" },
					h("span", { class: "mk-back" }, icon(ICONS.back, 14), t.back),
					h(
						"ol",
						{ class: "mk-crumbs" },
						t.crumbs.map((crumb) => h("li", {}, crumb)),
					),
				),
				h(
					"div",
					{ class: "mk-grid" },
					h(
						"div",
						{ class: "mk-main" },
						h(
							"div",
							{ class: "mk-gallery" },
							h("div", { class: "mk-photo" }, mainPhotoNode()),
							h("span", { class: "mk-counter" }, t.photoCount),
						),
						h(
							"div",
							{ class: "mk-thumbs" },
							SHOTS.map((shot, i) =>
								h(
									"span",
									{
										class: i === 0 ? "mk-thumb mk-thumb--current" : "mk-thumb",
									},
									thumbNode(shot),
								),
							),
						),
						h("p", { class: "mk-desc-title" }, t.descriptionTitle),
						h("p", { class: "mk-desc" }, t.description),
					),
					h(
						"div",
						{ class: "mk-side" },
						h(
							"div",
							{ class: "mk-actions" },
							h("span", { class: "mk-link" }, icon(ICONS.heart), t.save),
							h("span", { class: "mk-link" }, icon(ICONS.share), t.share),
						),
						h(
							"div",
							{ class: "mk-heading" },
							h("p", { class: "mk-title" }, `${t.title} `, pillNode(t)),
							panelNode(t),
						),
						h("p", { class: "mk-price" }, t.price),
						h("span", { class: "mk-tag" }, t.delivery),
						h(
							"div",
							{ class: "mk-seller" },
							h(
								"span",
								{ class: "mk-avatar", "aria-hidden": "true" },
								t.sellerName.slice(0, 1),
							),
							h(
								"span",
								{ class: "mk-seller__text" },
								h("span", { class: "mk-seller__name" }, t.sellerName),
								" ",
								h("span", { class: "mk-seller__since" }, t.sellerSince),
							),
						),
						h("span", { class: "mk-contact" }, t.contact),
					),
				),
			),
		),
	);
}
