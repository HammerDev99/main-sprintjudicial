#!/usr/bin/env node

/**
 * Test: SEO y meta tags
 * Valida que los meta tags de SEO estén presentes y correctos.
 */

const fs = require('fs');
const path = require('path');

const ROOT = path.resolve(__dirname, '..');
const html = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf-8');

function check(condition, message) {
  if (condition) {
    console.log(`  PASS: ${message}`);
  } else {
    console.log(`  FAIL: ${message}`);
  }
}

console.log('--- Test: SEO y meta tags ---\n');

// Title
check(html.includes('<title>'), 'Tag <title> presente');
check(
  html.includes('Sprint Judicial'),
  'Title contiene "Sprint Judicial"'
);

// Meta description
check(
  html.includes('name="description"'),
  'Meta description presente'
);

// Canonical (pendiente)
const hasCanonical = html.includes('rel="canonical"');
if (hasCanonical) {
  console.log('  PASS: Canonical URL presente');
} else {
  console.log('  PENDING: Canonical URL (agregar en optimización SEO)');
}

// Open Graph
console.log('\n--- Open Graph ---\n');
const ogChecks = [
  ['og:title', 'OG title'],
  ['og:description', 'OG description'],
  ['og:image', 'OG image'],
  ['og:url', 'OG URL'],
  ['og:type', 'OG type'],
  ['og:locale', 'OG locale'],
];

for (const [prop, name] of ogChecks) {
  const exists = html.includes(`property="${prop}"`);
  if (exists) {
    console.log(`  PASS: ${name}`);
  } else {
    console.log(`  PENDING: ${name} (implementar en PLAN-004 #12)`);
  }
}

// Twitter Card
console.log('\n--- Twitter Card ---\n');
const twitterChecks = [
  ['twitter:card', 'Twitter card type'],
  ['twitter:title', 'Twitter title'],
  ['twitter:description', 'Twitter description'],
];

for (const [prop, name] of twitterChecks) {
  const exists = html.includes(`name="${prop}"`);
  if (exists) {
    console.log(`  PASS: ${name}`);
  } else {
    console.log(`  PENDING: ${name} (implementar en PLAN-004 #12)`);
  }
}

// Imagen social (og-image)
console.log('\n--- Imagen social ---\n');

const OG_IMAGE_PATH = 'src/og-image.png';
const OG_IMAGE_URL = `https://sprintjudicial.com/${OG_IMAGE_PATH}`;
const OG_IMAGE_WIDTH = 1200;
const OG_IMAGE_HEIGHT = 630;
const OG_IMAGE_MAX_BYTES = 300 * 1024;
const PNG_SIGNATURE = '89504e470d0a1a0a';

function metaContent(attribute, key) {
  const match = html.match(new RegExp(`<meta ${attribute}="${key}" content="([^"]*)"`));
  return match ? match[1] : null;
}

check(metaContent('property', 'og:image') === OG_IMAGE_URL, `og:image apunta a ${OG_IMAGE_URL}`);
check(metaContent('property', 'og:image:type') === 'image/png', 'og:image:type es image/png');
check(metaContent('property', 'og:image:width') === String(OG_IMAGE_WIDTH), `og:image:width es ${OG_IMAGE_WIDTH}`);
check(metaContent('property', 'og:image:height') === String(OG_IMAGE_HEIGHT), `og:image:height es ${OG_IMAGE_HEIGHT}`);
check(Boolean(metaContent('property', 'og:image:alt')), 'og:image:alt con texto alternativo');
check(metaContent('name', 'twitter:card') === 'summary_large_image', 'twitter:card es summary_large_image');
check(metaContent('name', 'twitter:image') === OG_IMAGE_URL, 'twitter:image apunta a la misma imagen');
check(Boolean(metaContent('name', 'twitter:image:alt')), 'twitter:image:alt con texto alternativo');

const ogImageFile = path.join(ROOT, OG_IMAGE_PATH);
const ogImageExists = fs.existsSync(ogImageFile);
check(ogImageExists, `${OG_IMAGE_PATH} existe`);
if (ogImageExists) {
  const image = fs.readFileSync(ogImageFile);
  check(image.subarray(0, 8).toString('hex') === PNG_SIGNATURE, `${OG_IMAGE_PATH} es un PNG válido`);
  // IHDR: ancho y alto en los bytes 16-23 (big endian)
  const width = image.readUInt32BE(16);
  const height = image.readUInt32BE(20);
  check(
    width === OG_IMAGE_WIDTH && height === OG_IMAGE_HEIGHT,
    `${OG_IMAGE_PATH} mide ${OG_IMAGE_WIDTH}x${OG_IMAGE_HEIGHT} (mide ${width}x${height})`
  );
  check(
    image.length <= OG_IMAGE_MAX_BYTES,
    `${OG_IMAGE_PATH} pesa menos de ${OG_IMAGE_MAX_BYTES / 1024} KB (pesa ${Math.round(image.length / 1024)} KB)`
  );
}

// Schema.org
console.log('\n--- Schema.org ---\n');
const hasSchema = html.includes('application/ld+json');
if (hasSchema) {
  console.log('  PASS: Schema.org JSON-LD presente');
} else {
  console.log('  PENDING: Schema.org JSON-LD (implementar en PLAN-003 Fase 7)');
}

// Preconnect
check(
  html.includes('preconnect') && html.includes('fonts.googleapis.com'),
  'Preconnect a Google Fonts'
);

// font-display swap
check(
  html.includes('display=swap'),
  'font-display: swap en Google Fonts URL'
);

// Heading hierarchy para SEO
const headings = html.match(/<h[1-6][^>]*>/g) || [];
check(headings.length >= 5, `Suficientes headings para SEO (${headings.length} encontrados)`);
