/* 46 products from Sofas_duplicates_without_omnikit/Tables and /sofas (lowercase). AI-generated pictures, no shop marks found.
 * node product-drafts/add-batch2.js images  -> makes the compressed website pictures (originals are only read)
 * node product-drafts/add-batch2.js cards   -> makes the 4:3 pictures for the catalogue tiles (tall pictures only)
 * node product-drafts/add-batch2.js sql     -> prints the SQL (one transaction, stops if anything is unexpected) */
'use strict';
const fs = require('fs');
const path = require('path');
const { execFileSync } = require('child_process');

const ROOT = path.join(__dirname, '..');
const SRC = path.join(ROOT, 'frontend/assets/Sofas_duplicates_without_omnikit');
const OUT = path.join(ROOT, 'frontend/assets');
const NOTE = ' Image d’illustration : le décor et les autres éléments visibles ne sont pas inclus. Dimensions, matières et finitions à confirmer avec notre équipe.';
const clean = s => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

// [folder, [start of each picture's file name], category, name, price DH, material, colour, description, optional ffmpeg crop]
const T = 'Tables', S = 'sofas';
const rows = [
  // --- Tables folder: each piece in its real category
  [T, ['54a1c410'], 'tables', 'Souss', 8900, 'Bois, pierre et métal', 'Noyer, beige et bronze', 'Ensemble de trois tables basses aux formes organiques, à composer selon votre salon.'],
  [T, ['65193938'], 'tables', 'Thuya', 11900, 'Bois', 'Noyer', 'Table à manger rectangulaire en bois, posée sur deux pieds cannelés.'],
  [T, ['69f5b757'], 'tables', 'Jemaa', 12900, 'Bois', 'Bois naturel', 'Grande table à manger carrée en bois, pour des repas conviviaux.'],
  [T, ['6acf169d'], 'tables', 'Moulouya', 6900, 'Bois et pierre', 'Noyer et beige', 'Table basse avec un plateau ovale en bois et un pied en pierre claire.'],
  [T, ['6d354e3d'], 'tables', 'Rubis', 7900, 'Finition laquée', 'Rouge', 'Console rouge laquée aux bords arrondis, portée par trois pieds cylindriques.'],
  [T, ['74bb6bf9'], 'tables', 'Noria', 11500, 'Bois', 'Noyer', 'Table à manger ronde en bois, avec un piètement central croisé.'],
  [T, ['8bc84d73'], 'tables', 'Lagune', 6500, 'Bois', 'Noyer et crème', 'Table basse à deux plateaux organiques en bois, sur une base claire.'],
  [T, ['a89888d9'], 'tables', 'Médina', 5900, 'Bois', 'Noyer', 'Table basse rectangulaire en bois, posée sur des pieds massifs.', 'crop=760:602:0:800'],
  [T, ['af2bce1f'], 'tables', 'Tazka', 2200, 'Bois', 'Bois foncé', 'Petite table d’appoint en bois foncé, au piètement sculpté.'],
  [T, ['ca48a264'], 'rangements', 'Bahia', 9500, 'Bois', 'Noyer', 'Buffet bas à trois portes, aux lignes sobres.'],
  [T, ['d0631c53'], 'rangements', 'Vague', 12900, 'Relief sculpté', 'Vert olive', 'Buffet sculptural vert olive, à la façade ornée de reliefs ondulés.'],
  [T, ['ed95c4b8'], 'rangements', 'Arabesque', 8900, 'Bois et métal', 'Noyer et noir', 'Étagère ouverte à plusieurs niveaux, aux montants courbes.'],
  [T, ['cf6779c6'], 'decoration', 'Relief', 2900, 'Panneau en relief', 'Vert sauge', 'Panneau mural vert sauge, animé de vagues en relief.'],
  [T, ['e1b3031f'], 'decoration', 'Silhouette', 4900, 'Finition mate', 'Vert olive', 'Lampadaire sculptural vert olive, avec une lumière ronde intégrée.'],
  [T, ['05598497'], 'canapes', 'Tiznit', 12900, 'Bois et tissu', 'Noyer et écru', 'Banquette en bois aux côtés arrondis, avec une assise matelassée et deux traversins.'],
  [T, ['8595eec5'], 'exterieur', 'Palmeraie', 25900, 'Tissu', 'Brun', 'Grand canapé d’angle modulable, présenté sur une terrasse couverte. Compatibilité avec un usage extérieur à confirmer.'],
  // --- sofas folder
  [S, ['07b89ab4'], 'canapes', 'Rif', 21900, 'Tissu texturé', 'Anthracite', 'Canapé d’angle modulable anthracite, à l’assise basse et profonde.'],
  [S, ['0d76f73b'], 'canapes', 'Atlas', 16900, 'Velours et métal doré', 'Cognac', 'Canapé courbe en velours cognac, sur un socle doré.'],
  [S, ['0edac088', '6e8112cb'], 'canapes', 'Saïdia', 22900, 'Tissu', 'Sable', 'Canapé d’angle modulable au style décontracté, avec une assise profonde.'],
  [S, ['10d46fc2'], 'canapes', 'Volubilis', 24900, 'Tissu et bois', 'Beige et noyer', 'Canapé d’angle au dossier cannelé, souligné de bois.'],
  [S, ['129a1652'], 'canapes', 'Talassemtane', 25900, 'Velours', 'Vert olive', 'Grand canapé en U en velours vert, aux côtés cannelés.'],
  [S, ['15c1375f'], 'canapes', 'Taroudant', 21900, 'Velours', 'Terracotta', 'Canapé avec méridienne en velours terracotta, aux volumes généreux.'],
  [S, ['24816ab9'], 'canapes', 'Mogador', 12900, 'Tissu et bois', 'Beige', 'Canapé trois places aux lignes épurées, sur de fins pieds.'],
  [S, ['2c5a4bb5'], 'canapes', 'Oukaïmeden', 25500, 'Tissu bouclette', 'Crème', 'Grand canapé modulable en bouclette, aux formes rondes et enveloppantes.'],
  [S, ['3b4b3cbe'], 'canapes', 'Tamuda', 22900, 'Tissu texturé', 'Beige', 'Canapé modulable beige, à l’assise capitonnée.'],
  [S, ['435f61a8'], 'canapes', 'Taghazout', 23900, 'Tissu bouclette', 'Crème', 'Grand canapé courbe en bouclette, aux formes douces et fluides.'],
  [S, ['47a478b5'], 'canapes', 'Lixus', 21900, 'Tissu cannelé', 'Beige', 'Canapé avec méridienne, habillé d’un tissu cannelé.'],
  [S, ['6274b4ec'], 'canapes', 'Erg', 25900, 'Tissu texturé', 'Beige', 'Grande banquette courbe, pour créer un vaste espace de réception.'],
  [S, ['7d9e8d65'], 'canapes', 'Chefchaouen', 22900, 'Velours', 'Bleu roi', 'Canapé courbe en velours bleu roi, aux volumes sculpturaux.'],
  [S, ['7f444d6d'], 'canapes', 'Bouregreg', 14900, 'Velours et bois', 'Vert mousse', 'Canapé deux places vert, sur une plateforme en bois avec tablette intégrée.'],
  [S, ['822c5962'], 'canapes', 'Fès', 23900, 'Tissu et bois', 'Beige et noyer', 'Canapé avec méridienne, à l’assise cannelée et aux accoudoirs habillés de bois.'],
  [S, ['87cbe015'], 'canapes', 'Argan', 15000, 'Velours et bois', 'Vert kaki et noyer', 'Canapé trois places sur une plateforme en bois, avec tablette intégrée.'],
  [S, ['913d02bd'], 'canapes', 'Nador', 14900, 'Tissu bouclette', 'Crème', 'Canapé courbe en bouclette, au dossier arrondi.'],
  [S, ['9449fa3f'], 'canapes', 'Tétouan', 14500, 'Tissu bouclette', 'Blanc cassé', 'Canapé en bouclette aux lignes arrondies, avec deux coussins cylindriques.'],
  [S, ['a89888d9'], 'canapes', 'Médina', 14900, 'Tissu texturé et bois', 'Écru et noyer', 'Canapé écru à structure en bois, posé sur de gros pieds ronds.'],
  [S, ['af0897bf'], 'canapes', 'Al Hoceïma', 25900, 'Tissu', 'Blanc', 'Grande composition modulable en U, aux assises capitonnées.'],
  [S, ['b50eda11'], 'canapes', 'Rabat', 12500, 'Tissu', 'Écru', 'Canapé écru à assise profonde, avec un côté ouvert.'],
  [S, ['bd83fda8'], 'canapes', 'Settat', 11900, 'Tissu', 'Gris clair', 'Canapé deux places contemporain, aux larges accoudoirs.'],
  [S, ['d0985f7c'], 'canapes', 'Ouarzazate', 25900, 'Velours', 'Camel', 'Grande composition modulable en velours camel, aux assises capitonnées.'],
  [S, ['d1bf0fb3'], 'canapes', 'Safi', 9900, 'Tissu chiné', 'Gris', 'Canapé deux places gris, aux lignes simples et structurées.'],
  [S, ['e6197859'], 'canapes', 'Agadir', 25900, 'Velours', 'Vert sauge', 'Grande composition courbe et modulable en velours vert.'],
  [S, ['ece6584d'], 'canapes', 'Bouznika', 12900, 'Velours côtelé', 'Crème', 'Canapé en velours côtelé crème, aux accoudoirs moelleux.'],
  [S, ['f323a2a4'], 'canapes', 'Mirleft', 15000, 'Tissu bouclette', 'Crème', 'Grand canapé courbe en bouclette, au dessin asymétrique.'],
  [S, ['f435290d'], 'canapes', 'Michlifen', 24900, 'Tissu bouclette', 'Blanc cassé', 'Canapé d’angle en bouclette, aux formes rondes et chaleureuses.'],
  [S, ['ffaa6002'], 'canapes', 'Drâa', 25900, 'Tissu bouclette', 'Sable', 'Grande composition basse en bouclette sable, pour les vastes salons.'],
  [S, ['14d37948'], 'fauteuils', 'Azilal', 5900, 'Tissu bouclette', 'Gris beige', 'Fauteuil bas et rond en bouclette, sans accoudoirs.']
];

const all = { [T]: fs.readdirSync(path.join(SRC, T)), [S]: fs.readdirSync(path.join(SRC, S)) };
const pictures = f => all[f].filter(n => /\.(png|webp|jpe?g)$/i.test(n));
const products = rows.map(([folder, starts, category, name, price, material, color, text, crop]) => {
  const slug = `${category}-${clean(name)}`;
  const src = starts.map(s => { const m = pictures(folder).filter(n => n.startsWith(s)); if (m.length !== 1) throw Error(`${folder}/${s}: ${m.length} files match`); return path.join(folder, m[0]); });
  return { slug, name, category, price, material, color, description: text + NOTE, src, crop, images: src.map((_, i) => `produit-${slug}${i ? '-' + (i + 1) : ''}.webp`) };
});

/* Catalogue tiles are 4:3: for tall pictures, keep the part that shows the product (start = share of the height above the crop). */
const CARD_START = { 'decoration-relief': 0.12, 'decoration-silhouette': 0.25, 'rangements-arabesque': 0.25, 'rangements-bahia': 0.25 };
const isTall = f => { const [w, h] = execFileSync('ffprobe', ['-v', 'error', '-select_streams', 'v:0', '-show_entries', 'stream=width,height', '-of', 'csv=p=0', 'file:' + f]).toString().trim().split(',').map(Number); return h > w; };
for (const p of products) p.card = !p.crop && isTall(path.join(SRC, p.src[0])) ? `produit-${p.slug}-carte.webp` : p.images[0];

// every picture in both folders is used exactly once, and every slug is unique
const used = products.flatMap(p => p.src), expected = [T, S].flatMap(f => pictures(f).map(n => path.join(f, n)));
if (new Set(used).size !== used.length || used.length !== expected.length || expected.some(f => !used.includes(f))) throw Error('pictures missing or used twice');
if (new Set(products.map(p => p.slug)).size !== products.length) throw Error('duplicate slug');

if (process.argv[2] === 'images') {
  const outs = products.flatMap(p => p.images).map(f => path.join(OUT, f));
  const exists = outs.filter(f => fs.existsSync(f)); if (exists.length) throw Error('already exists, not overwriting: ' + exists.join(', '));
  let kb = 0;
  for (const p of products) p.src.forEach((s, i) => {
    const out = path.join(OUT, p.images[i]);
    const scale = "scale='min(1600,iw)':'min(1600,ih)':force_original_aspect_ratio=decrease";
    execFileSync('ffmpeg', ['-nostdin', '-v', 'error', '-n', '-i', 'file:' + path.join(SRC, s), '-frames:v', '1', '-vf', p.crop ? `${p.crop},${scale}` : scale, '-c:v', 'libwebp', '-quality', '82', out]);
    kb += fs.statSync(out).size / 1024;
  });
  console.log(`${outs.length} pictures for ${products.length} products, ${Math.round(kb / 102.4) / 10} MB in total`);
} else if (process.argv[2] === 'cards') {
  const todo = products.filter(p => p.card !== p.images[0]);
  const exists = todo.filter(p => fs.existsSync(path.join(OUT, p.card))); if (exists.length) throw Error('already exists, not overwriting: ' + exists.map(p => p.card).join(', '));
  for (const p of todo) execFileSync('ffmpeg', ['-nostdin', '-v', 'error', '-n', '-i', 'file:' + path.join(SRC, p.src[0]), '-frames:v', '1', '-vf', `crop=iw:iw*3/4:0:ih*${CARD_START[p.slug] ?? 0.36}`, '-c:v', 'libwebp', '-quality', '82', path.join(OUT, p.card)]);
  console.log(todo.length + ' tile pictures');
} else if (process.argv[2] === 'sql') {
  const q = s => `'${String(s).replace(/'/g, "''")}'`;
  for (const f of products.flatMap(p => [...p.images, p.card])) if (!fs.existsSync(path.join(OUT, f))) throw Error('missing picture: ' + f);
  const values = products.map((p, i) => `(${[q(p.slug), q(p.name), q(p.category), q(p.description), p.price, q(p.material), q('À préciser'), q(p.color), q(''), q(p.card), `array[${p.images.map(q).join(',')}]::text[]`, 'false', 'true', `first_sort + ${i}`].join(', ')})`).join(',\n');
  console.log(`begin;
set local lock_timeout = '10s';
lock table public.products in share row exclusive mode;
do $$
declare n int; before_n int; first_sort int;
begin
  select count(*), coalesce(max(sort), -1) + 1 into before_n, first_sort from public.products;
  if before_n <> 8 then raise exception 'expected the 8 existing products, found %: nothing added', before_n; end if;
  insert into public.products (slug, name, category, description, price, material, dimensions, color, image, fallback, gallery, featured, is_new, sort) values
${values};
  get diagnostics n = row_count;
  if n <> ${products.length} or (select count(*) from public.products) <> before_n + n then raise exception 'added % rows, expected ${products.length}: rolling back', n; end if;
  update public.products set sku = 'LUX-' || lpad(id::text, 4, '0') where sku = '';
end $$;
commit;
select category, count(*), min(price), max(price) from public.products group by category order by 1;`);
} else {
  const c = {}; products.forEach(p => { c[p.category] = (c[p.category] || 0) + 1; });
  console.log(products.length + ' products, ' + used.length + ' pictures', c);
}
