import esbuild from 'esbuild';
import fs from 'fs';

const res = esbuild.buildSync({
  entryPoints: ['src/main.jsx'],
  bundle: true,
  write: false,
  format: 'iife',
  jsx: 'automatic',
  minify: true,
  loader: { '.css': 'empty', '.png': 'empty', '.svg': 'empty' }
});

const js = res.outputFiles[0].text;
const leafletCss = fs.readFileSync('node_modules/leaflet/dist/leaflet.css', 'utf8');
const css = fs.readFileSync('src/styles/sanctuary.css', 'utf8');

const html = `<!doctype html>
<html lang="fa" dir="rtl">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>جانِ دلم، فاطمه | قصه‌یِ عشقِ ما</title>
  <link rel="preconnect" href="https://fonts.googleapis.com" />
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
  <link href="https://fonts.googleapis.com/css2?family=Noto+Naskh+Arabic:wght@400;600;700&family=Vazirmatn:wght@200;300;400;500;600&display=swap" rel="stylesheet" />
  <style>${leafletCss}\n${css}</style>
</head>
<body>
  <div id="root"></div>
  <script>${js}</script>
</body>
</html>`;

fs.writeFileSync('C:/Users/khodealidr/Desktop/Fatemeh-Previews/fatemeh-sanctuary.html', html, 'utf8');
console.log('Written standalone HTML bytes:', html.length);
