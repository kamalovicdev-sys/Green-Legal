// Asl rasmlardan (design/originals) sayt uchun optimallashtirilgan versiyalarni yaratadi.
// Ishga tushirish: npm run images
// Natija: public/ ichidagi rasmlar va src/data/images.json (o'lchamlar manifesti).
import fs from 'node:fs/promises';
import path from 'node:path';
import sharp from 'sharp';

const ROOT = path.resolve(import.meta.dirname, '..');
const SRC = path.join(ROOT, 'design/originals');
const PUBLIC = path.join(ROOT, 'public');
const IMG = path.join(PUBLIC, 'images');

const PARTNERS = [
  ['logo1', 'oson', 'OSON'],
  ['logo2', 'oneid', 'OneID'],
  ['logo3', 'yangi-choshtepa', 'Yangi Choshtepa'],
  ['logo4', 'jdu', 'Japan Digital University'],
  ['logo5', 'evos', 'EVOS'],
  ['logo6', 'humans', 'HUMANS'],
  ['logo7', 'inson', 'INSON'],
  ['logo8', 'rozmetov', 'Rozmetov'],
  ['logo9', 'korzinka', 'Korzinka'],
  ['logo10', 'uzum', 'Uzum'],
  ['logo11', 'avtotest', 'AVTOTEST'],
  ['logo12', 'akfa-medline', 'Akfa Medline'],
];

const TEAM_WIDTHS = [400, 560, 720, 800];
const ADV_WIDTHS = [480, 720, 960, 1280];

const rel = (p) => '/' + path.relative(PUBLIC, p).split(path.sep).join('/');

async function ensureDirs() {
  await fs.mkdir(path.join(IMG, 'team'), { recursive: true });
  await fs.mkdir(path.join(IMG, 'partners'), { recursive: true });
}

// PNG'lar ichiga joylangan .ico fayl (barcha zamonaviy brauzerlar qo'llab-quvvatlaydi)
async function writeIco(input, sizes, out) {
  const pngs = await Promise.all(sizes.map((s) => sharp(input).resize(s, s).png().toBuffer()));
  const header = Buffer.alloc(6 + 16 * pngs.length);
  header.writeUInt16LE(0, 0);
  header.writeUInt16LE(1, 2);
  header.writeUInt16LE(pngs.length, 4);
  let offset = header.length;
  pngs.forEach((buf, i) => {
    const e = 6 + i * 16;
    header.writeUInt8(sizes[i] >= 256 ? 0 : sizes[i], e);
    header.writeUInt8(sizes[i] >= 256 ? 0 : sizes[i], e + 1);
    header.writeUInt8(0, e + 2);
    header.writeUInt8(0, e + 3);
    header.writeUInt16LE(1, e + 4);
    header.writeUInt16LE(32, e + 6);
    header.writeUInt32LE(buf.length, e + 8);
    header.writeUInt32LE(offset, e + 12);
    offset += buf.length;
  });
  await fs.writeFile(out, Buffer.concat([header, ...pngs]));
}

// Logo fon shaffof (asl faylda 84% shaffof). Atrofdagi bo'sh joy kesiladi va kvadratga joylanadi.
async function logo() {
  const input = path.join(SRC, 'logo.png');
  const transparent = { r: 0, g: 0, b: 0, alpha: 0 };
  const trimmed = await sharp(input).trim({ threshold: 1 }).toBuffer();
  const meta = await sharp(trimmed).metadata();
  const side = Math.max(meta.width, meta.height);
  const square = await sharp(trimmed)
    .resize(side, side, { fit: 'contain', background: transparent })
    .png()
    .toBuffer();
  // Ikonkalar (favicon, ilova ikonkasi) oq fonda: och va qorong'i brauzer tablarida bir xil ko'rinadi.
  // radius — burchak yumaloqligi (ulushda); iOS o'zi yumaloqlaydi, shuning uchun u yerda 0.
  const tile = async (size, padRatio, radius) => {
    const inner = Math.round(size * (1 - padRatio * 2));
    const offset = Math.round((size - inner) / 2);
    const rx = Math.round(size * radius);
    const base = Buffer.from(
      `<svg width="${size}" height="${size}" xmlns="http://www.w3.org/2000/svg"><rect width="${size}" height="${size}" rx="${rx}" fill="#ffffff"/></svg>`,
    );
    const mark = await sharp(square).resize(inner, inner).png().toBuffer();
    return sharp(base).composite([{ input: mark, left: offset, top: offset }]).png({ compressionLevel: 9 });
  };
  // Sayt ichidagi logo (header/footer) shaffof qoladi
  await sharp(square).resize(96, 96).webp({ quality: 90, alphaQuality: 100 }).toFile(path.join(IMG, 'logo-96.webp'));
  await (await tile(32, 0.1, 0.2)).toFile(path.join(IMG, 'favicon-32.png'));
  await (await tile(192, 0.16, 0.2)).toFile(path.join(PUBLIC, 'icon-192.png'));
  await (await tile(512, 0.16, 0.2)).toFile(path.join(PUBLIC, 'icon-512.png'));
  await (await tile(180, 0.16, 0)).flatten({ background: '#ffffff' }).toFile(path.join(PUBLIC, 'apple-touch-icon.png'));
  const icoSource = await (await tile(256, 0.1, 0.2)).toBuffer();
  await writeIco(icoSource, [16, 32, 48], path.join(PUBLIC, 'favicon.ico'));
  return square;
}

async function team() {
  const out = [];
  for (const n of [1, 2, 3]) {
    const input = path.join(SRC, `team-${n}.png`);
    const srcset = [];
    for (const w of TEAM_WIDTHS) {
      const file = path.join(IMG, 'team', `team-${n}-${w}.webp`);
      await sharp(input)
        .resize(w, Math.round(w * 1.25), { fit: 'cover', position: 'centre' })
        .webp({ quality: 78 })
        .toFile(file);
      srcset.push({ src: rel(file), w });
    }
    out.push({ srcset, width: 800, height: 1000 });
  }
  return out;
}

async function advantages() {
  const input = path.join(SRC, 'advantages.jpg');
  const meta = await sharp(input).metadata();
  const srcset = [];
  for (const w of ADV_WIDTHS) {
    const file = path.join(IMG, `advantages-${w}.webp`);
    await sharp(input).resize(w).webp({ quality: 72 }).toFile(file);
    srcset.push({ src: rel(file), w });
  }
  return { srcset, width: meta.width, height: meta.height };
}

async function partners() {
  const out = [];
  for (const [file, slug, name] of PARTNERS) {
    const input = path.join(SRC, 'partners', `${file}.png`);
    const trimmed = await sharp(input).trim({ threshold: 12 }).toBuffer();
    const target = path.join(IMG, 'partners', `${slug}.webp`);
    const info = await sharp(trimmed)
      .resize(320, 192, { fit: 'inside', withoutEnlargement: true })
      .webp({ quality: 85, alphaQuality: 90 })
      .toFile(target);
    out.push({ slug, name, src: rel(target), width: info.width, height: info.height });
  }
  return out;
}

async function ogImage(flatLogo) {
  const W = 1200;
  const H = 630;
  const logoBuf = await sharp(flatLogo).resize(300, 300).png().toBuffer();
  const svg = `
  <svg width="${W}" height="${H}" xmlns="http://www.w3.org/2000/svg">
    <defs>
      <linearGradient id="g" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0" stop-color="#0c0a09"/>
        <stop offset="1" stop-color="#1f2b1c"/>
      </linearGradient>
    </defs>
    <rect width="100%" height="100%" fill="url(#g)"/>
    <rect x="0" y="${H - 10}" width="${W}" height="10" fill="#5b7b52"/>
    <g font-family="Noto Sans, DejaVu Sans, Arial, sans-serif">
      <text x="440" y="250" font-size="76" font-weight="800" fill="#ffffff">Green <tspan fill="#8fb386">&amp; Legal</tspan></text>
      <text x="444" y="325" font-size="34" fill="#e7e5e4">Biznes uchun yuridik xizmatlar</text>
      <text x="444" y="375" font-size="34" fill="#e7e5e4">Юридические услуги для бизнеса</text>
      <text x="444" y="425" font-size="34" fill="#e7e5e4">Legal services for business</text>
      <text x="444" y="510" font-size="28" fill="#a8a29e">greenlegal.uz  ·  Toshkent  ·  +998 95 676 01 63</text>
    </g>
  </svg>`;
  await sharp(Buffer.from(svg))
    .composite([{ input: logoBuf, left: 90, top: 165 }])
    .jpeg({ quality: 86, mozjpeg: true })
    .toFile(path.join(PUBLIC, 'og-image.jpg'));
}

await ensureDirs();
const flat = await logo();
const manifest = {
  team: await team(),
  advantages: await advantages(),
  partners: await partners(),
};
await ogImage(flat);
await fs.mkdir(path.join(ROOT, 'src/data'), { recursive: true });
await fs.writeFile(path.join(ROOT, 'src/data/images.json'), JSON.stringify(manifest, null, 2) + '\n');
console.log('Rasmlar tayyor.');
