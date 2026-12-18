// Translations for catalogue content that lives in the database (category names, brand taglines,
// product descriptions). English comes from the database; anything missing here falls back to it.
// Next step: move these into translation columns so staff can edit them in the admin.
import type { Locale } from "./config";

type Table = Partial<Record<Exclude<Locale, "en">, Record<string, string>>>;

const categories: Table = {
  fr: {
    "foil-boards": "Planches de foil", "windsurf-boards": "Planches de windsurf",
    "3mm-wetsuit-boots": "Chaussons néoprène 3 mm", "3mm-wetsuit-shoes": "Chaussures néoprène 3 mm", "6mm-wetsuit-boots": "Chaussons néoprène 6 mm",
    accessories: "Accessoires", bags: "Sacs", bases: "Pieds de mât", "board-building": "Construction de planches", "boom-parts": "Pièces de wishbone",
    booms: "Wishbones", "build-and-repair": "Construction et réparation", clothing: "Vêtements", extensions: "Rallonges", "harness-lines": "Bouts de harnais",
    "kitesurf-packs": "Packs kitesurf", masts: "Mâts", "rig-packages": "Gréements complets", sails: "Voiles", wings: "Wings",
    scooters: "Scooters sous-marins", "batteries-charging": "Batteries et charge", mounts: "Supports et fixations", "spare-parts": "Pièces détachées",
  },
  de: {
    "foil-boards": "Foilboards", "windsurf-boards": "Windsurfboards",
    "3mm-wetsuit-boots": "3-mm-Neoprenschuhe (hoch)", "3mm-wetsuit-shoes": "3-mm-Neoprenschuhe", "6mm-wetsuit-boots": "6-mm-Neoprenschuhe (hoch)",
    accessories: "Zubehör", bags: "Taschen", bases: "Mastfüße", "board-building": "Boardbau", "boom-parts": "Gabelbaumteile",
    booms: "Gabelbäume", "build-and-repair": "Bau & Reparatur", clothing: "Bekleidung", extensions: "Verlängerungen", "harness-lines": "Trapeztampen",
    "kitesurf-packs": "Kitesurf-Sets", masts: "Masten", "rig-packages": "Komplettriggs", sails: "Segel", wings: "Wings",
    scooters: "Unterwasser-Scooter", "batteries-charging": "Akkus und Laden", mounts: "Halterungen", "spare-parts": "Ersatzteile",
  },
  es: {
    "foil-boards": "Tablas de foil", "windsurf-boards": "Tablas de windsurf",
    "3mm-wetsuit-boots": "Botas de neopreno 3 mm", "3mm-wetsuit-shoes": "Escarpines de neopreno 3 mm", "6mm-wetsuit-boots": "Botas de neopreno 6 mm",
    accessories: "Accesorios", bags: "Bolsas", bases: "Pies de mástil", "board-building": "Construcción de tablas", "boom-parts": "Piezas de botavara",
    booms: "Botavaras", "build-and-repair": "Construcción y reparación", clothing: "Ropa", extensions: "Alargadores", "harness-lines": "Cabos de arnés",
    "kitesurf-packs": "Packs de kitesurf", masts: "Mástiles", "rig-packages": "Aparejos completos", sails: "Velas", wings: "Wings",
    scooters: "Scooters submarinos", "batteries-charging": "Baterías y carga", mounts: "Soportes y anclajes", "spare-parts": "Repuestos",
  },
  it: {
    "foil-boards": "Tavole da foil", "windsurf-boards": "Tavole da windsurf",
    "3mm-wetsuit-boots": "Calzari in neoprene 3 mm", "3mm-wetsuit-shoes": "Scarpette in neoprene 3 mm", "6mm-wetsuit-boots": "Calzari in neoprene 6 mm",
    accessories: "Accessori", bags: "Borse", bases: "Piedi d'albero", "board-building": "Costruzione tavole", "boom-parts": "Ricambi boma",
    booms: "Boma", "build-and-repair": "Costruzione e riparazione", clothing: "Abbigliamento", extensions: "Prolunghe", "harness-lines": "Cime trapezio",
    "kitesurf-packs": "Pacchetti kitesurf", masts: "Alberi", "rig-packages": "Rig completi", sails: "Vele", wings: "Wing",
    scooters: "Scooter subacquei", "batteries-charging": "Batterie e ricarica", mounts: "Supporti e attacchi", "spare-parts": "Ricambi",
  },
  nl: {
    "foil-boards": "Foilboards", "windsurf-boards": "Windsurfplanken",
    "3mm-wetsuit-boots": "Neopreen laarzen 3 mm", "3mm-wetsuit-shoes": "Neopreen schoenen 3 mm", "6mm-wetsuit-boots": "Neopreen laarzen 6 mm",
    accessories: "Accessoires", bags: "Tassen", bases: "Mastvoeten", "board-building": "Boards bouwen", "boom-parts": "Giek-onderdelen",
    booms: "Gieken", "build-and-repair": "Bouw & reparatie", clothing: "Kleding", extensions: "Verlengers", "harness-lines": "Trapeziumlijnen",
    "kitesurf-packs": "Kitesurfsets", masts: "Masten", "rig-packages": "Complete tuigen", sails: "Zeilen", wings: "Wings",
    scooters: "Onderwaterscooters", "batteries-charging": "Accu's en opladen", mounts: "Bevestigingen", "spare-parts": "Reserveonderdelen",
  },
};

const taglines: Table = {
  fr: { ezzy: "Voiles, mâts et accessoires de windsurf", rrd: "Windsurf, kite, wing, SUP et foil", chinook: "Wishbones, pieds de mât, rallonges et pièces", "mk-booms": "Wishbones 100 % carbone", atan: "Chaussons néoprène, sensation pieds nus", "windsurfing-hawaii": "Depuis 1974. T-shirts et casquettes", seasprite: "Nos mâts en marque propre", "av-boards": "Planches et vêtements", lefeet: "Scooters sous-marins" },
  de: { ezzy: "Windsurfsegel, Masten und Zubehör", rrd: "Windsurf, Kite, Wing, SUP und Foil", chinook: "Gabelbäume, Mastfüße, Verlängerungen und Teile", "mk-booms": "Gabelbäume aus 100 % Carbon", atan: "Neoprenschuhe mit Barfußgefühl", "windsurfing-hawaii": "Seit 1974. T-Shirts und Caps", seasprite: "Unsere Masten der Eigenmarke", "av-boards": "Boards und Bekleidung", lefeet: "Unterwasser-Scooter" },
  es: { ezzy: "Velas, mástiles y accesorios de windsurf", rrd: "Windsurf, kite, wing, SUP y foil", chinook: "Botavaras, pies de mástil, alargadores y piezas", "mk-booms": "Botavaras 100 % carbono", atan: "Botas de neopreno con sensación de ir descalzo", "windsurfing-hawaii": "Desde 1974. Camisetas y gorras", seasprite: "Nuestros mástiles de marca propia", "av-boards": "Tablas y ropa", lefeet: "Scooters submarinos" },
  it: { ezzy: "Vele, alberi e accessori da windsurf", rrd: "Windsurf, kite, wing, SUP e foil", chinook: "Boma, piedi d'albero, prolunghe e ricambi", "mk-booms": "Boma in carbonio 100%", atan: "Calzari in neoprene con sensazione a piedi nudi", "windsurfing-hawaii": "Dal 1974. T-shirt e cappellini", seasprite: "I nostri alberi a marchio proprio", "av-boards": "Tavole e abbigliamento", lefeet: "Scooter subacquei" },
  nl: { ezzy: "Windsurfzeilen, masten en accessoires", rrd: "Windsurf, kite, wing, SUP en foil", chinook: "Gieken, mastvoeten, verlengers en onderdelen", "mk-booms": "100% carbon gieken", atan: "Neopreen laarzen met een blotevoetengevoel", "windsurfing-hawaii": "Sinds 1974. T-shirts en petten", seasprite: "Onze eigen masten", "av-boards": "Boards en kleding", lefeet: "Onderwaterscooters" },
};

const descriptions: Table = {
  fr: {
    "ezzy-zorro": "Voile de vague 4 lattes. Modèle 2027.", "ezzy-taka": "Voile de vague 3¾ lattes. Modèle 2027.", "ezzy-wave": "Voile de vague. Modèle 2027.",
    "ezzy-zeta": "Voile freewave 5 lattes. Modèle 2027.", "ezzy-cheetah": "Voile freeride sans cambers. Modèle 2027.", "ezzy-lion": "Voile freerace 2 cambers. Cambers SDM inclus. Modèle 2027.",
    "ezzy-cross": "Voile foil et freeride. Modèle 2027.", "ezzy-legacy": "Voile polyvalente. Couleurs variables.", "ezzy-kids-sail-set": "Deux voiles enfant en dacron.",
    "seasprite-40-carbon-rdm-mast": "Mât RDM 40 % carbone, complet.", "ezzy-quiver-bag-small": "Noir", "ezzy-quiver-bag-large": "Noir", "ezzy-nautical-duffel-bag": "Noir",
    "ezzy-beach-purse": "Couleurs variables", "ezzy-beach-bag": "Noir", "ezzy-colour-film-bag": "Couleurs variables",
    "ezzy-key-rings-trade-10-pack": "Couleurs variables. Vendu aux professionnels par lots de 10 ; prix public 4,50 £ l'unité.",
    "ezzy-t-shirt": "Jersey 100 % coton.", "ezzy-hoody": "100 % recyclé.", "ezzy-6-panel-cap": "Coton brossé.",
    "ezzy-flight-wing-v3": "Wing de wingfoil, wishbone inclus. v3 : tension de voile accrue, profil plus creux avec creux avancé, vrillage d'extrémité réduit, bord de fuite plus tendu, renfort Mylar au bord d'attaque, wishbone carbone pleine longueur.",
    "ezzy-zeta-4-0-2023-24": "Déstockage : modèle 2023/24, -30 %. Dans la limite des stocks disponibles.", "ezzy-wave-4-0-2023-24": "Déstockage : modèle 2023/24, -30 %. 1 vert, 1 bleu. Dans la limite des stocks disponibles.",
    "atan-gecko-wave-boot-strap": "Nouveauté 2026.", "atan-hot-wave-boot-strap": "Nouveauté 2026.",
    "windsurfing-hawaii-waikiki-classic-wave-logo-tee": "Devant : petit logo ovale centré. Dos : grand logo vague. Livré dans un sac cadeau en tissu.",
    "rrd-passion-y30-pack-with-cranck-board": "Aile Passion KBO Y30, planche Cranck et barre Global Y27.", "rrd-passion-y30-pack-with-bliss-board": "Aile Passion KBO Y30, planche Bliss et barre Global Y27.",
    "rrd-religion-y30-pack": "Aile Religion KBO Y30, planche Maquina LTE / Barracuda LTE / Kiatta LTE et barre Global Y27.",
  },
  de: {
    "ezzy-zorro": "Wavesegel mit 4 Latten. Modell 2027.", "ezzy-taka": "Wavesegel mit 3¾ Latten. Modell 2027.", "ezzy-wave": "Wavesegel. Modell 2027.",
    "ezzy-zeta": "Freewave-Segel mit 5 Latten. Modell 2027.", "ezzy-cheetah": "Freeride-Segel ohne Camber. Modell 2027.", "ezzy-lion": "Freerace-Segel mit 2 Cambern. SDM-Camber inklusive. Modell 2027.",
    "ezzy-cross": "Foil- und Freeride-Segel. Modell 2027.", "ezzy-legacy": "Allround-Segel. Farben variieren.", "ezzy-kids-sail-set": "Zwei Kindersegel aus Dacron.",
    "seasprite-40-carbon-rdm-mast": "RDM-Mast mit 40 % Carbon, komplett.", "ezzy-quiver-bag-small": "Schwarz", "ezzy-quiver-bag-large": "Schwarz", "ezzy-nautical-duffel-bag": "Schwarz",
    "ezzy-beach-purse": "Farben variieren", "ezzy-beach-bag": "Schwarz", "ezzy-colour-film-bag": "Farben variieren",
    "ezzy-key-rings-trade-10-pack": "Farben variieren. Für Händler im 10er-Pack; UVP 4,50 £ pro Stück.",
    "ezzy-t-shirt": "100 % Baumwoll-Jersey.", "ezzy-hoody": "100 % recycelt.", "ezzy-6-panel-cap": "Gebürstete Baumwolle.",
    "ezzy-flight-wing-v3": "Wingfoil-Wing mit Boom. v3: höhere Segelspannung, tieferes Profil mit Profiltiefe weiter vorn, weniger Twist an den Tips, straffere Achterliek, Mylar-Verstärkung an der Vorderkante, durchgehender Carbon-Boom.",
    "ezzy-zeta-4-0-2023-24": "Abverkauf: Modell 2023/24, 30 % reduziert. Solange der Vorrat reicht.", "ezzy-wave-4-0-2023-24": "Abverkauf: Modell 2023/24, 30 % reduziert. 1 × Grün, 1 × Blau. Solange der Vorrat reicht.",
    "atan-gecko-wave-boot-strap": "Neu für 2026.", "atan-hot-wave-boot-strap": "Neu für 2026.",
    "windsurfing-hawaii-waikiki-classic-wave-logo-tee": "Vorne: kleines ovales Logo mittig. Hinten: großes Wave-Logo. Im Stoff-Geschenkbeutel.",
    "rrd-passion-y30-pack-with-cranck-board": "Passion KBO Y30 Kite, Cranck Board und Global Bar Y27.", "rrd-passion-y30-pack-with-bliss-board": "Passion KBO Y30 Kite, Bliss Board und Global Bar Y27.",
    "rrd-religion-y30-pack": "Religion KBO Y30 Kite, Maquina LTE / Barracuda LTE / Kiatta LTE Board und Global Bar Y27.",
  },
  es: {
    "ezzy-zorro": "Vela de olas de 4 sables. Modelo 2027.", "ezzy-taka": "Vela de olas de 3¾ sables. Modelo 2027.", "ezzy-wave": "Vela de olas. Modelo 2027.",
    "ezzy-zeta": "Vela freewave de 5 sables. Modelo 2027.", "ezzy-cheetah": "Vela freeride sin camber. Modelo 2027.", "ezzy-lion": "Vela freerace de 2 cambers. Cambers SDM incluidos. Modelo 2027.",
    "ezzy-cross": "Vela de foil y freeride. Modelo 2027.", "ezzy-legacy": "Vela polivalente. Colores variados.", "ezzy-kids-sail-set": "Dos velas infantiles de dacron.",
    "seasprite-40-carbon-rdm-mast": "Mástil RDM 40 % carbono, completo.", "ezzy-quiver-bag-small": "Negro", "ezzy-quiver-bag-large": "Negro", "ezzy-nautical-duffel-bag": "Negro",
    "ezzy-beach-purse": "Colores variados", "ezzy-beach-bag": "Negro", "ezzy-colour-film-bag": "Colores variados",
    "ezzy-key-rings-trade-10-pack": "Colores variados. Venta a profesionales en packs de 10; PVP 4,50 £ la unidad.",
    "ezzy-t-shirt": "Punto 100 % algodón.", "ezzy-hoody": "100 % reciclada.", "ezzy-6-panel-cap": "Algodón cepillado.",
    "ezzy-flight-wing-v3": "Wing para wingfoil, botavara incluida. v3: mayor tensión de tela, perfil más profundo con la bolsa adelantada, menos torsión en las puntas, baluma más tensa, refuerzo de Mylar en el borde de ataque y botavara de carbono de longitud completa.",
    "ezzy-zeta-4-0-2023-24": "Liquidación: modelo 2023/24, 30 % de descuento. Hasta agotar existencias.", "ezzy-wave-4-0-2023-24": "Liquidación: modelo 2023/24, 30 % de descuento. 1 verde, 1 azul. Hasta agotar existencias.",
    "atan-gecko-wave-boot-strap": "Novedad 2026.", "atan-hot-wave-boot-strap": "Novedad 2026.",
    "windsurfing-hawaii-waikiki-classic-wave-logo-tee": "Delante: pequeño logo ovalado centrado. Detrás: gran logo de ola. Se entrega en una bolsa de regalo de tela.",
    "rrd-passion-y30-pack-with-cranck-board": "Cometa Passion KBO Y30, tabla Cranck y barra Global Y27.", "rrd-passion-y30-pack-with-bliss-board": "Cometa Passion KBO Y30, tabla Bliss y barra Global Y27.",
    "rrd-religion-y30-pack": "Cometa Religion KBO Y30, tabla Maquina LTE / Barracuda LTE / Kiatta LTE y barra Global Y27.",
  },
  it: {
    "ezzy-zorro": "Vela da onda a 4 stecche. Modello 2027.", "ezzy-taka": "Vela da onda a 3¾ stecche. Modello 2027.", "ezzy-wave": "Vela da onda. Modello 2027.",
    "ezzy-zeta": "Vela freewave a 5 stecche. Modello 2027.", "ezzy-cheetah": "Vela freeride senza camber. Modello 2027.", "ezzy-lion": "Vela freerace a 2 camber. Camber SDM inclusi. Modello 2027.",
    "ezzy-cross": "Vela da foil e freeride. Modello 2027.", "ezzy-legacy": "Vela allround. Colori assortiti.", "ezzy-kids-sail-set": "Due vele per bambini in dacron.",
    "seasprite-40-carbon-rdm-mast": "Albero RDM 40% carbonio, completo.", "ezzy-quiver-bag-small": "Nero", "ezzy-quiver-bag-large": "Nero", "ezzy-nautical-duffel-bag": "Nero",
    "ezzy-beach-purse": "Colori assortiti", "ezzy-beach-bag": "Nero", "ezzy-colour-film-bag": "Colori assortiti",
    "ezzy-key-rings-trade-10-pack": "Colori assortiti. Venduti ai rivenditori in confezioni da 10; prezzo al pubblico 4,50 £ l'uno.",
    "ezzy-t-shirt": "Jersey 100% cotone.", "ezzy-hoody": "100% riciclata.", "ezzy-6-panel-cap": "Cotone spazzolato.",
    "ezzy-flight-wing-v3": "Wing da wingfoil, boma incluso. v3: maggiore tensione della vela, profilo più profondo con grasso avanzato, meno svergolamento alle estremità, balumina più tesa, rinforzo in Mylar sul bordo d'attacco, boma in carbonio a tutta lunghezza.",
    "ezzy-zeta-4-0-2023-24": "Fine serie: modello 2023/24, sconto 30%. Fino a esaurimento scorte.", "ezzy-wave-4-0-2023-24": "Fine serie: modello 2023/24, sconto 30%. 1 verde, 1 blu. Fino a esaurimento scorte.",
    "atan-gecko-wave-boot-strap": "Novità 2026.", "atan-hot-wave-boot-strap": "Novità 2026.",
    "windsurfing-hawaii-waikiki-classic-wave-logo-tee": "Davanti: piccolo logo ovale centrale. Dietro: grande grafica con logo onda. Confezionata in un sacchetto regalo in tessuto.",
    "rrd-passion-y30-pack-with-cranck-board": "Aquilone Passion KBO Y30, tavola Cranck e barra Global Y27.", "rrd-passion-y30-pack-with-bliss-board": "Aquilone Passion KBO Y30, tavola Bliss e barra Global Y27.",
    "rrd-religion-y30-pack": "Aquilone Religion KBO Y30, tavola Maquina LTE / Barracuda LTE / Kiatta LTE e barra Global Y27.",
  },
  nl: {
    "ezzy-zorro": "Wavezeil met 4 latten. Model 2027.", "ezzy-taka": "Wavezeil met 3¾ latten. Model 2027.", "ezzy-wave": "Wavezeil. Model 2027.",
    "ezzy-zeta": "Freewavezeil met 5 latten. Model 2027.", "ezzy-cheetah": "Freeridezeil zonder cambers. Model 2027.", "ezzy-lion": "Freeracezeil met 2 cambers. SDM-cambers inbegrepen. Model 2027.",
    "ezzy-cross": "Foil- en freeridezeil. Model 2027.", "ezzy-legacy": "Allroundzeil. Kleuren variëren.", "ezzy-kids-sail-set": "Twee dacron kinderzeilen.",
    "seasprite-40-carbon-rdm-mast": "RDM-mast met 40% carbon, compleet.", "ezzy-quiver-bag-small": "Zwart", "ezzy-quiver-bag-large": "Zwart", "ezzy-nautical-duffel-bag": "Zwart",
    "ezzy-beach-purse": "Kleuren variëren", "ezzy-beach-bag": "Zwart", "ezzy-colour-film-bag": "Kleuren variëren",
    "ezzy-key-rings-trade-10-pack": "Kleuren variëren. Voor de handel per 10 verpakt; adviesprijs £4,50 per stuk.",
    "ezzy-t-shirt": "100% katoenen jersey.", "ezzy-hoody": "100% gerecycled.", "ezzy-6-panel-cap": "Geborsteld katoen.",
    "ezzy-flight-wing-v3": "Wingfoil-wing, giek inbegrepen. v3: hogere doekspanning, dieper profiel met de bolling naar voren, minder twist in de tips, strakker achterlijk, Mylar-versteviging op de voorlijst, carbon giek over de volle lengte.",
    "ezzy-zeta-4-0-2023-24": "Uitverkoop: model 2023/24, 30% korting. Zolang de voorraad strekt.", "ezzy-wave-4-0-2023-24": "Uitverkoop: model 2023/24, 30% korting. 1 × groen, 1 × blauw. Zolang de voorraad strekt.",
    "atan-gecko-wave-boot-strap": "Nieuw voor 2026.", "atan-hot-wave-boot-strap": "Nieuw voor 2026.",
    "windsurfing-hawaii-waikiki-classic-wave-logo-tee": "Voorkant: klein ovaal logo in het midden. Achterkant: groot golflogo. Geleverd in een stoffen cadeauzakje.",
    "rrd-passion-y30-pack-with-cranck-board": "Passion KBO Y30 kite, Cranck board en Global Bar Y27.", "rrd-passion-y30-pack-with-bliss-board": "Passion KBO Y30 kite, Bliss board en Global Bar Y27.",
    "rrd-religion-y30-pack": "Religion KBO Y30 kite, Maquina LTE / Barracuda LTE / Kiatta LTE board en Global Bar Y27.",
  },
};

const pick = (table: Table) => (locale: Locale, key: string | null | undefined, english: string | null | undefined) =>
  (locale !== "en" && key ? table[locale]?.[key] : undefined) ?? english ?? null;

export const categoryName = pick(categories) as (l: Locale, slug: string | null | undefined, english: string) => string;
export const brandTagline = pick(taglines);
export const productDescription = pick(descriptions);
