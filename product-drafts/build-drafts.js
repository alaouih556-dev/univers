/* Draft Luxor products (NOT published). Run: node product-drafts/build-drafts.js
 * Writes luxor-products.json and luxor-products.md next to this file.
 * `refs` = numbers of the pictures that only suggested the TYPE of product. Never give those pictures to the image generator. */
'use strict';
const fs = require('fs');
const path = require('path');

const C = 'canapes', F = 'fauteuils';
// [refs, category, name, price DH, material, colour, French description, original design brief for the image]
const rows = [
  [[1, 36], C, 'Ourika', 14900, 'Lin texturé et noyer', 'Ivoire', 'Canapé asymétrique à extrémité ouverte, dossier sculpté et piètement en noyer.', 'asymmetrical daybed sofa upholstered in ivory textured linen, one long flat seat cushion, a single smooth backrest behind only the left two thirds, higher and rounded on the left and sloping down to the right, one rounded bolster arm on the left side only, the right third is a bare open seat like a bench with no arm and no backrest, solid walnut platform base with rounded corners on two wide walnut supports'],
  [[35], C, 'Asilah', 9900, 'Laine mélangée et chêne', 'Gris perle', 'Canapé deux places compact aux accoudoirs fins gainés de tissu.', 'compact two-seat sofa, slim outward-leaning arms, one-piece bench seat, softly scalloped low back, four conical oak legs, pearl grey wool blend'],
  [[3], C, 'Anfa', 13500, 'Tissu chiné et laiton brossé', 'Grège', 'Canapé trois places aux lignes nettes, rehaussé d’un fin détail en laiton.', 'three-seat sofa, back higher in the centre and tapering to the sides, thin wing arms, single bench seat, small brushed brass vertical inlay on each arm front, greige melange fabric'],
  [[2], C, 'Oualidia', 22900, 'Lin lavé et frêne', 'Blanc cassé', 'Grand canapé d’angle familial avec méridienne arrondie.', 'corner sofa with a rounded teardrop chaise, continuous sloped back, exposed pale ash band wrapping the base, off-white washed linen'],
  [[4], C, 'Skoura', 12900, 'Velours côtelé', 'Sable', 'Canapé trois places en velours côtelé, au confort enveloppant.', 'three-seat sofa in wide sand corduroy running horizontally, gently arched back, arms shaped like half-moons, one long seat cushion, hidden base'],
  [[5], C, 'Zagora', 23900, 'Velours côtelé', 'Miel', 'Canapé modulable avec méridienne, pensé pour les grands salons.', 'modular chaise sofa made of three trapezoid modules fanning slightly outward, low angled backs, honey fine corduroy, dark stained wood feet visible only at the corners'],
  [[7], C, 'Imlil', 11900, 'Velours de coton et chêne', 'Vert sauge', 'Canapé deux places bas, posé sur une structure apparente en chêne.', 'low two-seat sofa, oak frame with rounded cane side panels, one seat cushion, two cylindrical back cushions, sage cotton velvet'],
  [[11], C, 'Toubkal', 14900, 'Velours de coton et noyer', 'Vert olive', 'Canapé trois places à structure en noyer et dossier incliné.', 'three-seat sofa, walnut frame with curved spindle back visible behind, pitched back cushions, rounded solid wood armrests, olive cotton velvet'],
  [[32, 34], C, 'Tafraout', 24900, 'Velours de coton et bois foncé', 'Vert mousse', 'Composition d’angle basse avec tablette en bois intégrée.', 'low corner sofa with a quarter-circle corner seat, round dark wood side table integrated at one end, sloped bolster backs, moss green cotton velvet'],
  [[8, 9], C, 'Agdal', 12500, 'Tissu tissé', 'Gris anthracite', 'Canapé trois places contemporain aux volumes doux.', 'three-seat sofa, soft trapezoid side profile, arms lower at the front than the back, three slim back cushions, charcoal woven fabric, recessed base'],
  [[12, 26], C, 'Larache', 14500, 'Bouclette', 'Écru', 'Canapé sculptural en bouclette, au dossier asymétrique.', 'sculptural ecru boucle sofa, asymmetrical back with a single high rounded peak on the left descending to a low right arm, pebble-shaped seat, small dark wood feet'],
  [[14, 33], C, 'Essaouira', 14900, 'Lin, noyer et cannage', 'Beige lin', 'Canapé trois places associant lin, noyer et cannage.', 'three-seat sofa, walnut frame with woven cane curved ends, loose linen-beige back cushions, two seat cushions, tapered turned walnut legs'],
  [[15, 30], C, 'Merzouga', 25900, 'Velours mat', 'Ocre', 'Grand canapé courbe inspiré du mouvement des dunes.', 'large curved sofa in ochre matte velvet, the backrest is one single smooth taut upholstered surface like a sand dune, its top edge flowing in two soft uneven waves, completely plain back without any vertical seams, tufting, channels or pleats, one continuous seat cushion, hidden dark wooden plinth, all fabric and wood'],
  [[27], C, 'Dadès', 21900, 'Laine bouclée', 'Crème', 'Canapé modulable à extrémité ouverte, aux formes organiques.', 'modular open-ended sofa of three smooth river-stone shaped seats with no tufting or channels, two separate curved leaf-shaped backs, cream curly wool'],
  [[28], C, 'Dakhla', 25500, 'Tissu déperlant et noyer', 'Blanc', 'Canapé d’angle épuré avec plateau en noyer intégré.', 'white performance fabric corner sofa, boat-shaped curved outer back, thin walnut shelf running along the back, low continuous seat, recessed feet'],
  [[31], C, 'Ifrane', 12900, 'Tissu doux et métal noir', 'Gris clair', 'Canapé trois places léger, sur un piètement fin en métal.', 'three-seat light grey sofa, arms rolled inward, gently curved bench seat, slim black metal sled base'],
  [[29], C, 'Azrou', 25900, 'Velours', 'Vert forêt', 'Grande composition modulable en velours pour un salon convivial.', 'large modular forest green velvet sectional, smooth faceted outer back with broad diagonal seams, low rounded arm ends, matching pouf, dark wood feet'],
  [[17], C, 'Ménara', 14500, 'Velours', 'Vert émeraude', 'Canapé trois places en velours émeraude, inspiré des jardins.', 'three-seat emerald velvet sofa, back formed by three overlapping petal shapes of different heights, slim arms, dark wood plinth'],
  [[18], C, 'Salé', 13900, 'Bouclette et noyer', 'Crème', 'Canapé lumineux en bouclette, souligné de noyer.', 'cream boucle sofa, shallow S-shaped back line, one arm only, opposite end finished by a curved walnut panel, plump bench seat'],
  [[19], C, 'Moulay', 14900, 'Velours', 'Bleu nuit', 'Canapé trois places bleu nuit à l’élégance théâtrale.', 'three-seat midnight blue velvet sofa, high arched centre back, narrow stepped sides, single seat, turned dark wood legs'],
  [[21], C, 'Safran', 13500, 'Tissu chenille', 'Prune', 'Canapé accueillant en chenille prune, aux courbes généreuses.', 'plum chenille sofa, two cushions meeting along a curved diagonal seam, tilted low back, flat crescent arms, small oak block feet'],
  [[22], C, 'Perle', 11900, 'Bouclette et bois foncé', 'Blanc nacré', 'Petit canapé arrondi en bouclette, idéal pour un coin lecture.', 'small pearl white boucle two-seat sofa, back shaped like an open seashell with a few wide soft folds, one round seat, small dark wood feet'],
  [[23], C, 'Riad', 14900, 'Velours', 'Bordeaux', 'Canapé trois places en velours bordeaux, inspiré des arcs marocains.', 'three-seat burgundy velvet sofa, smooth back outlined by three connected Moroccan horseshoe arches, straight single seat, thin brushed brass feet'],
  [[25], C, 'Cacao', 11900, 'Bouclette et chêne', 'Brun cacao', 'Banquette design en bouclette cacao, aux formes libres.', 'cocoa brown boucle daybed sofa, seat with an irregular kidney-shaped outline, one triangular soft back support set off-centre, curved oak base, no attached table'],
  [[24], C, 'Majesté', 23900, 'Velours', 'Violet profond', 'Grand canapé d’angle en velours violet, aux lignes élégantes.', 'deep purple velvet corner sofa, smooth untufted seats, outer back curving around the corner, narrow tapered arms, low dark walnut base'],
  [[13], F, 'Todra', 6500, 'Laine bouclée et noyer', 'Ivoire', 'Fauteuil enveloppant posé sur une structure sculptée en noyer.', 'ivory curly wool armchair, shield-shaped tilted back separate from a round seat, one curved walnut ribbon forming both arms and legs'],
  [[6], F, 'Galet', 7900, 'Bouclette', 'Beige rosé', 'Grand fauteuil cocon et son pouf, inspirés des galets polis.', 'oversized rose-beige boucle lounge chair and pouf, both smooth asymmetrical polished-pebble shapes, no channels or segments, chair with one side higher than the other'],
  [[16], F, 'Grenade', 7500, 'Velours et laiton', 'Bordeaux', 'Fauteuil bas en velours grenat, au dossier demi-lune, posé sur un socle en laiton.', 'low wide armchair in garnet velvet, thick square seat cushion with softly rounded corners, one plain low horizontal backrest shaped like a half-moon, two solid block arms of different widths, all surfaces smooth and plain, resting on a wide flat brushed brass plinth flush with the floor'],
  [[20], F, 'Cèdre', 6900, 'Bouclette et cèdre', 'Vert forêt', 'Fauteuil vert forêt associant bouclette et bois massif.', 'forest green boucle armchair, angular fan-shaped back, straight floating seat, two solid cedar side panels with a half-circle cutout, no loops or tubular arms']
];

// Pictures approved by the owner (slug -> file in product-drafts/images). Anything not listed here is not approved.
const APPROVED = { 'canapes-ourika': 'canapes-ourika-v2.webp' };
for (const f of Object.values(APPROVED)) if (!fs.existsSync(path.join(__dirname, 'images', f))) throw Error('approved picture missing: ' + f);

const STYLE = 'Original furniture design, not based on any existing brand, designer or product. Photorealistic catalogue photo, the whole piece fully visible and centred at a three-quarter angle, realistic proportions and upholstery seams, refined contemporary Moroccan interior, warm ivory plaster walls, pale stone floor, soft natural daylight, uncluttered. No people, no text, no logo, no watermark. Aspect ratio 4:3.';
const clean = s => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

const products = rows.map(([refs, category, name, price, material, color, description, design]) => {
  const slug = `${category}-${clean(name)}`;
  return { slug, name, category, price, material, color, description, imageFile: APPROVED[slug] || `${slug}.png`, imageApproved: slug in APPROVED, typeReferenceOnly: refs, imagePrompt: `${design.charAt(0).toUpperCase() + design.slice(1)}. ${STYLE}` };
});

// checks
const dup = (list, what) => { const d = list.filter((x, i) => list.indexOf(x) !== i); if (d.length) throw Error(`duplicate ${what}: ${d}`); };
dup(products.map(p => p.slug), 'slug');
const used = products.flatMap(p => p.typeReferenceOnly); dup(used, 'picture');
const missing = Array.from({ length: 36 }, (_, i) => i + 1).filter(n => !used.includes(n));
for (const slug of Object.keys(APPROVED)) if (!products.some(p => p.slug === slug)) throw Error('unknown approved product: ' + slug);
if (missing.join() !== '10') throw Error('pictures not covered: ' + missing);

fs.writeFileSync(path.join(__dirname, 'luxor-products.json'), JSON.stringify(products, null, 2) + '\n');
const dh = n => String(n).replace(/\B(?=(\d{3})+$)/g, ' ') + ' DH';
const table = cat => ['| Nom | Prix conseillé | Matière | Coloris | Type vu sur photo n° |', '|---|---:|---|---|---|',
  ...products.filter(p => p.category === cat).map(p => `| ${p.name} | ${dh(p.price)} | ${p.material} | ${p.color} | ${p.typeReferenceOnly.join(', ')} |`)].join('\n');
fs.writeFileSync(path.join(__dirname, 'luxor-products.md'), `# Luxor : projets de canapés et fauteuils

**Brouillon, rien n'est publié.** Ces créations sont des propositions : avant publication, vérifier que Luxor peut fabriquer chaque modèle, avec ces matières et à ce prix. Les prix sont des estimations (milieu-haut de gamme au Maroc). La disponibilité juridique des noms n'a pas été vérifiée.

Les photos d'origine ont seulement servi à choisir le type de produit. **Ne pas les donner au générateur d'images.** La photo 10 (chaises) est exclue. Comparer chaque image obtenue aux modèles existants avant de la publier.

## Canapés (${products.filter(p => p.category === C).length})

${table(C)}

## Fauteuils (${products.filter(p => p.category === F).length})

${table(F)}

## Numéros des photos

| N° | Fichier |
|---:|---|
| 01 | 0079e149_Arya_Open_End_Scene_4x5_1.jpg |
| 02 | 0301a605_Milo_Sectional_Scene_4x5_1_3.jpg |
| 03 | 05c999f7__display_Milo_Sofa_FRONT_Alesund.jpg |
| 04 | 0b0b94aa_Display_image-1_Kaye_Sofa_Corduroy_Velvet_Silkstone.jpg |
| 05 | 1a40f11b_Kaye%20Sectional_Inspo_B-4x5.jpg |
| 06 | 2a490026-d6ce-4231-81df-e243c006ca95.png |
| 07 | 3c77d3d3__Display1_Kyoto_LoveSeat_KyotoTruffle_CottonVelvet_Verdant.jpg |
| 08 | 4a529c73__Display_Porter_Sofa_Oyster_Plush-Weave_1.jpg |
| 09 | 4bb5f758__DISPLAY_Porter_Sofa_FRONT_PlushWeave_Fin.jpg |
| 10 | 5649f6a4__Display-Solana_Dining_Set_Scene_product_image_1.jpg |
| 11 | 5da90fff__Display1_Kyoto_3Seater_KyotoTruffle_CottonVelvet_Verdant.jpg |
| 12 | 5e7aa7cf__Display1_Diane_Sofa_0.jpg |
| 13 | 618e5429_Pallas-Lounge-Chair-Scene_A-4x5.jpg |
| 14 | 69271196__display1_Maria_Sofa_PLush-Velvet_Warm_Taupe_0.jpg |
| 15 | 8dd7eeac__Display_Grand_Curved-Sectional_Chatou-Boucle_Pearl_1.jpg |
| 16 | Burgundy Bubble Armchair in a Grand Interior.png |
| 17 | Gemini_Generated_Image_3i2olq3i2olq3i2o.jpg |
| 18 | Gemini_Generated_Image_9t8rqy9t8rqy9t8r.jpg |
| 19 | Gemini_Generated_Image_cd9rnocd9rnocd9r.jpg |
| 20 | Gemini_Generated_Image_dcancrdcancrdcan.jpg |
| 21 | Gemini_Generated_Image_tuhy3xtuhy3xtuhy.jpg |
| 22 | Gemini_Generated_Image_ue915jue915jue91.jpg |
| 23 | Opulent Burgundy Mansion Living Room.png |
| 24 | Purple Velvet Villa Living Room.png |
| 25 | Warm Minimalist Bouclé Sofa Living Room.png |
| 26 | a2fac934_DianeSofa_FrenchInspired_BlackFridayScene_4x5.jpg |
| 27 | a82f1946_Belia_Open_End_Sofa_Alesund_Display_1_1.jpg |
| 28 | bfafdd72_dresden%20scene.jpg |
| 29 | c7ac46db_Berlin-Modular_Living-Room-Scene-_4.5_D2.jpg |
| 30 | cbd60bc4_Reya-Curved-Sectional_4x5.jpg |
| 31 | ce7d33f3__Display_Berlin-Sofa_Plush-Weave_Oyster-1.jpg |
| 32 | d5355498_Kyoto_L_Sectional_Shot_E_4x5.jpg |
| 33 | d9aa7fed_4x5_MariaxRove_Collection_photoshoot_product_14_0.jpg |
| 34 | e1c555d4_Kyoto_L_Sectional_Shot_A_4x5.jpg |
| 35 | f36d61f7__display1_Arya_Loveseat_Modern-Felt_Malmo.jpg |
| 36 | f6f1753b__Display1_Arya-Modular-Sofa-with-Open-End_Right_Malmo.jpg |

## Textes et prompts

${products.map(p => `### ${p.name} (${p.category})\n\n${p.description}\n\n${p.imageApproved ? 'Image approuvée' : 'Fichier à créer'} : \`${p.imageFile}\`\n\n\`\`\`text\n${p.imagePrompt}\n\`\`\``).join('\n\n')}
`);
const stat = cat => { const v = products.filter(p => p.category === cat).map(p => p.price); return `${v.length} (${Math.min(...v)}-${Math.max(...v)} DH)`; };
console.log(`canapes: ${stat(C)}; fauteuils: ${stat(F)}; all pictures covered except no. 10`);
