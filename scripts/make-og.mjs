// Génère public/og.png (1200 x 630) à partir du nom, du positionnement et du portrait. À relancer si ces textes changent.
import sharp from 'sharp';

const W = 1200;
const H = 630;
const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}">
  <rect width="${W}" height="${H}" fill="#0F1714"/>
  <rect x="64" y="64" width="6" height="240" fill="#74CBB0"/>
  <text font-family="Arial, Helvetica, sans-serif" font-size="72" font-weight="700" fill="#E4EBE8">
    <tspan x="96" y="132">Leonel Gamvou</tspan>
    <tspan x="96" y="214">Tak-lai</tspan>
  </text>
  <text x="96" y="282" font-family="Arial, Helvetica, sans-serif" font-size="30" fill="#9DADA6">Maîtrise en informatique, UQAC</text>
  <text x="96" y="390" font-family="Georgia, 'Times New Roman', serif" font-size="40" fill="#E4EBE8">
    <tspan x="96" dy="0">Vérification et validation</tspan>
    <tspan x="96" dy="54">de systèmes d'IA</tspan>
    <tspan x="96" dy="54" fill="#74CBB0">Développement web full-stack</tspan>
  </text>
  <text x="96" y="560" font-family="Arial, Helvetica, sans-serif" font-size="28" fill="#9DADA6">gamvou.github.io/leonelgamvou</text>
</svg>`;

const portrait = await sharp('src/assets/leonel-portrait.jpg').resize({ width: 400, height: 500, fit: 'cover' }).toBuffer();
await sharp(Buffer.from(svg))
  .composite([{ input: portrait, left: 736, top: 65 }])
  .png({ compressionLevel: 9 })
  .toFile('public/og.png');
console.log('public/og.png écrit');
