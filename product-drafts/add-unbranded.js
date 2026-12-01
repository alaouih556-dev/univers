/* The 8 products added from frontend/assets/Sofas_duplicates_without_omnikit/Sofas (pictures with no sign of another brand).
 * node product-drafts/add-unbranded.js images  -> makes the compressed website pictures (originals are only read)
 * node product-drafts/add-unbranded.js sql     -> prints the SQL (one transaction, stops if anything is unexpected) */
'use strict';
const fs = require('fs');
const path = require('path');
const { execFileSync } = require('child_process');

const ROOT = path.join(__dirname, '..');
const SRC = path.join(ROOT, 'frontend/assets/Sofas_duplicates_without_omnikit/Sofas');
const OUT = path.join(ROOT, 'frontend/assets');
const NOTE = ' Le décor et les autres meubles visibles ne sont pas inclus. Dimensions et finitions à confirmer avec notre équipe.';

// [source picture, category, slug, name, price DH, material, colour, description]
const rows = [
  ['sofas (1).png', 'canapes', 'canapes-grenade', 'Grenade', 14900, 'Velours', 'Bordeaux', 'Canapé aux volumes arrondis et capitonnés, en velours bordeaux, pour un salon chaleureux et élégant.'],
  ['sofas (16).jpg', 'canapes', 'canapes-menara', 'Ménara', 14500, 'Velours', 'Vert émeraude', 'Canapé en velours vert émeraude, avec une assise profonde et des accoudoirs généreusement arrondis.'],
  ['sofas (17).jpg', 'canapes', 'canapes-sale', 'Salé', 13900, 'Tissu texturé', 'Crème', 'Canapé deux places crème aux lignes douces et aux accoudoirs arrondis, pour un salon lumineux.'],
  ['sofas3 (3).jpg', 'canapes', 'canapes-safran', 'Safran', 13500, 'Tissu texturé', 'Prune', 'Canapé prune aux courbes enveloppantes, avec deux larges coussins d’assise.'],
  ['sofas.png', 'canapes', 'canapes-cacao', 'Cacao', 11900, 'Tissu bouclette et bois clair', 'Brun cacao', 'Canapé aux formes cylindriques en bouclette brune, avec une tablette ronde en bois clair.'],
  ['sofas2.png', 'fauteuils', 'fauteuils-galet', 'Galet', 7900, 'Tissu bouclette', 'Beige', 'Grand fauteuil cocon en bouclette beige et son pouf assorti, aux formes rondes et généreuses.'],
  ['sofas (3).png', 'fauteuils', 'fauteuils-grenade', 'Grenade', 7500, 'Velours et métal doré', 'Bordeaux', 'Fauteuil enveloppant en velours bordeaux, posé sur un socle doré.'],
  ['sofas3 (2).jpg', 'fauteuils', 'fauteuils-cedre', 'Cèdre', 6900, 'Tissu bouclette et bois foncé', 'Vert forêt', 'Fauteuil sculptural en bouclette vert forêt, avec un appui en bois foncé à l’arrière.']
].map(([src, category, slug, name, price, material, color, text]) => ({ src, category, slug, name, price, material, color, description: text + NOTE, image: `produit-${slug}.webp` }));

if (process.argv[2] === 'images') {
  for (const p of rows) {
    const out = path.join(OUT, p.image);
    if (fs.existsSync(out)) throw Error('already exists, not overwriting: ' + out);
    execFileSync('ffmpeg', ['-nostdin', '-v', 'error', '-n', '-i', 'file:' + path.join(SRC, p.src), '-map_metadata', '-1', '-frames:v', '1',
      '-vf', "scale='min(1600,iw)':'min(1600,ih)':force_original_aspect_ratio=decrease", '-c:v', 'libwebp', '-quality', '82', out]);
    console.log(p.image, Math.round(fs.statSync(out).size / 1024) + ' KB');
  }
} else if (process.argv[2] === 'sql') {
  const q = s => `'${String(s).replace(/'/g, "''")}'`;
  for (const p of rows) if (!fs.existsSync(path.join(OUT, p.image))) throw Error('missing picture: ' + p.image);
  const values = rows.map((p, i) => `(${[q(p.slug), q(p.name), q(p.category), q(p.description), p.price, q(p.material), q('À préciser'), q(p.color), q(''), q(p.image), `array[${q(p.image)}]::text[]`, 'false', 'true', i].join(', ')})`).join(',\n');
  console.log(`begin;
set local lock_timeout = '10s';
lock table public.products in share row exclusive mode;
do $$
declare n int;
begin
  if (select count(*) from public.products) <> 0 then raise exception 'products is not empty any more: nothing added'; end if;
  insert into public.products (slug, name, category, description, price, material, dimensions, color, image, fallback, gallery, featured, is_new, sort) values
${values};
  get diagnostics n = row_count;
  if n <> ${rows.length} then raise exception 'added % rows, expected ${rows.length}: rolling back', n; end if;
  update public.products set sku = 'LUX-' || lpad(id::text, 4, '0');
end $$;
commit;
select sku, category, name, price, fallback from public.products order by sort;`);
} else { console.error('use: images | sql'); process.exit(1); }
