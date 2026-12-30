#!/usr/bin/env node
/**
 * Build & migrate per-chapter storage and static route pages (/chapN/index.html)
 * for novels under truyen/.
 *
 * Usage:
 *   node truyen/scripts/build_novels.mjs [nam_ngo] [--toc-only]
 */

import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const TRUYEN_DIR = path.resolve(__dirname, '..');

const NOVELS = [
  {
    dir: 'kalvin',
    storage: 'kalvin',
    cover: '../assets/kalvin.webp',
    appGlobal: 'KalvinApp',
  },
  {
    dir: 'lol_esport_career',
    storage: 'lolesport',
    cover: '../assets/kugn.webp',
    appGlobal: 'LolEsportApp',
  },
  {
    dir: 'nam_ngo',
    storage: 'namngo',
    cover: 'minh-hoa/chuong-02.png',
    appGlobal: 'NamNgoApp',
  },
];

const ASSET_VERSION = '20261220_04';

function escapeHtml(str) {
  if (str === null || str === undefined) return '';
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;');
}

function loadNovelSource(novelPath) {
  const legacyJsonPath = path.join(novelPath, 'data', 'chapters.json');
  const indexJsonPath = path.join(novelPath, 'data', 'index.json');
  const chaptersDir = path.join(novelPath, 'data', 'chapters');

  let novelMeta = null;
  const chaptersMap = new Map();

  // 1. Read existing per-chapter files if present
  if (fs.existsSync(chaptersDir)) {
    const files = fs.readdirSync(chaptersDir).filter((f) => /^chap\d+\.json$/i.test(f));
    for (const file of files) {
      const ch = JSON.parse(fs.readFileSync(path.join(chaptersDir, file), 'utf8'));
      if (ch && (ch.number || ch.id)) {
        const num = Number(ch.number || ch.id);
        chaptersMap.set(num, ch);
      }
    }
  }

  // 2. Read novel metadata from data/index.json if present
  if (fs.existsSync(indexJsonPath)) {
    const idxData = JSON.parse(fs.readFileSync(indexJsonPath, 'utf8'));
    if (idxData && idxData.novel) {
      novelMeta = idxData.novel;
    }
  }

  // 3. Fallback / migrate from legacy monolithic data/chapters.json
  if (fs.existsSync(legacyJsonPath)) {
    const legacyData = JSON.parse(fs.readFileSync(legacyJsonPath, 'utf8'));
    if (!novelMeta && legacyData.novel) {
      novelMeta = legacyData.novel;
    }
    if (Array.isArray(legacyData.chapters)) {
      for (const ch of legacyData.chapters) {
        const num = Number(ch.number || ch.id);
        if (!chaptersMap.has(num)) {
          chaptersMap.set(num, ch);
        }
      }
    }
  }

  if (!novelMeta || chaptersMap.size === 0) {
    throw new Error(`No novel data found in ${novelPath}`);
  }

  const chapters = Array.from(chaptersMap.values()).sort((a, b) => (a.number || a.id) - (b.number || b.id));
  novelMeta.total_chapters = chapters.length;

  return { novelMeta, chapters };
}

function buildChapterMeta(ch) {
  const num = Number(ch.number || ch.id);
  const hasIllus =
    (Array.isArray(ch.illustrations) && ch.illustrations.length > 0) ||
    (Array.isArray(ch.elements) && ch.elements.some((e) => e && e.type === 'image'));

  return {
    id: ch.id || num,
    number: num,
    slug: `chap${num}`,
    title: ch.title || `Chương ${num}`,
    full_title: ch.full_title || `Chương ${num}: ${ch.title || ''}`.trim(),
    arc: ch.arc || 'Chính Văn',
    word_count: ch.word_count || 0,
    has_illustrations: Boolean(hasIllus),
  };
}

function extractChapterPreview(ch, novelDesc) {
  if (Array.isArray(ch.elements)) {
    for (const el of ch.elements) {
      if (el && el.type === 'paragraph' && el.text) {
        const clean = el.text.replace(/\*/g, '').trim();
        if (clean.length > 40) {
          return clean.slice(0, 155) + (clean.length > 155 ? '…' : '');
        }
      }
    }
  }
  return novelDesc || '';
}

function renderChapterHtml(rootHtml, novelMeta, ch) {
  const num = Number(ch.number || ch.id);
  const fullTitle = ch.full_title || `Chương ${num}: ${ch.title}`;
  const pageTitle = `${fullTitle} - ${novelMeta.title}`;
  const description = extractChapterPreview(ch, novelMeta.description);

  let html = rootHtml;

  // Replace <title>...</title> and inject meta tags right after it
  html = html.replace(
    /<title>[\s\S]*?<\/title>/i,
    `<title>${escapeHtml(pageTitle)}</title>\n  <meta name="description" content="${escapeHtml(description)}">\n  <meta property="og:type" content="article">\n  <meta property="og:title" content="${escapeHtml(pageTitle)}">\n  <meta property="og:description" content="${escapeHtml(description)}">`
  );

  html = html.replaceAll('href="../assets/', 'href="../../assets/');
  // Prefix relative stylesheet and script paths with ../
  html = html.replace(/href="css\//g, 'href="../css/');
  html = html.replace(/src="js\//g, 'src="../js/');

  // Update back link to novel shelf (from ../ to ../../)
  html = html.replace(/href="\.\.\/"(\s+id="btn-back-shelf")/g, 'href="../../"$1');
  html = html.replace(/(id="btn-back-shelf"[^>]*?)href="\.\.\/"/g, '$1href="../../"');

  // Set data-novel-base=".." and data-initial-chapter="N" on <body>
  html = html.replace(
    /<body([^>]*?)data-novel-base="[^"]*"([^>]*)>/i,
    `<body$1data-novel-base=".." data-initial-chapter="${num}"$2>`
  );

  // Pre-fill static header/title text for instant display & SEO
  html = html.replace(
    /(<span[^>]*id="header-chapter-badge"[^>]*>)[^<]*(<\/span>)/i,
    `$1Chương ${num}$2`
  );
  html = html.replace(
    /(<h2[^>]*id="main-chapter-title"[^>]*>)[^<]*(<\/h2>)/i,
    `$1CHƯƠNG ${num}: ${escapeHtml((ch.title || '').toUpperCase())}$2`
  );
  html = html.replace(
    /(<span[^>]*id="chapter-arc-name"[^>]*>)[^<]*(<\/span>)/i,
    `$1${escapeHtml(ch.arc || 'Chính Văn')}$2`
  );

  if (ch.date) {
    html = html.replace(/(<span id="chapter-arc-name">)[^<]*/, (_, start) =>
      start + escapeHtml(ch.arc + ' · ' + ch.date));
  }
  // Keep the initial reading view usable before the interactive reader loads.
  if (ch.date && Array.isArray(ch.elements)) {
    const paragraphs = ch.elements.map(item => {
      if (item.type === 'break') return '<p class="scene-break">❖ ❖ ❖</p>';
      if (item.type === 'image' && /^minh-hoa\/chuong-\d+\.png$/.test(item.url)) {
        return '<figure><img src="../' + item.url + '" alt="' + escapeHtml(item.caption) + '" style="max-width:100%"></figure>';
      }
      return '<p>' + escapeHtml(item.text) + '</p>';
    });
    html = html.replace(/(<article class="chapter-content" id="chapter-content">)[\s\S]*?<\/article>/,
      (_, start) => start + '\n      ' + paragraphs.join('\n      ') + '\n    </article>');
  }
  return html;
}

function writeContents(config, novel, chapters) {
  const escape = escapeHtml;
  const list = [];
  let previous;
  for (const ch of chapters) {
    const arc = ch.arc || 'Chính văn';
    if (previous !== arc) list.push('      <h2>' + escape(arc) + '</h2>');
    previous = arc;
    const n = Number(ch.number || ch.id);
    list.push('      <a data-id="' + n + '" href="chap' + n + '/index.html"><span>Chương ' + n + '</span>' + escape(ch.title) + '</a>');
  }
  const html = `<!doctype html>
<html lang="vi">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>${escape(novel.title)} · Quốc Khánh</title>
  <meta name="description" content="${escape(novel.description)}">
  <link rel="icon" href="../favicon.svg">
  <link rel="stylesheet" href="../assets/toc.css?v=vi10">
  <script src="../js/toc.js?v=vi10" defer></script>
</head>
<body data-novel="${config.storage}">
  <nav aria-label="Điều hướng">
    <a href="../index.html">← Tủ Truyện Chữ</a>
    <button id="theme">Đổi nền</button>
  </nav>
  <main>
    <div class="cover">
      <img src="${config.cover}" alt="">
      <div>
        <small>Quốc Khánh · Đang ra</small>
        <h1>${escape(novel.title)}</h1>
        <p class="intro">${escape(novel.description)}</p>
        <a class="start" href="chap1/index.html">Đọc chương 1 →</a>
      </div>
    </div>
    <section class="toc" id="chapter-list">
      <small>Mục lục · ${chapters.length} chương</small>
${list.join('\n')}
    </section>
  </main>
</body>
</html>
`;
  fs.writeFileSync(path.join(TRUYEN_DIR, config.dir, 'index.html'), html);
}

function buildNovel(novelConfig) {
  const novelPath = path.join(TRUYEN_DIR, novelConfig.dir);
  const { novelMeta, chapters } = loadNovelSource(novelPath);
  writeContents(novelConfig, novelMeta, chapters);
  if (process.argv.includes('--toc-only')) return;

  const dataDir = path.join(novelPath, 'data');
  const chaptersDataDir = path.join(dataDir, 'chapters');
  const jsChaptersDir = path.join(novelPath, 'js', 'chapters');

  fs.mkdirSync(chaptersDataDir, { recursive: true });
  fs.mkdirSync(jsChaptersDir, { recursive: true });

  // 1. Write lightweight index.json & js/novel-index.js
  const indexPayload = {
    novel: novelMeta,
    chapters: chapters.map(buildChapterMeta),
  };

  fs.writeFileSync(
    path.join(dataDir, 'index.json'),
    JSON.stringify(indexPayload, null, 2) + '\n',
    'utf8'
  );

  fs.writeFileSync(
    path.join(novelPath, 'js', 'novel-index.js'),
    `window.__NOVEL_INDEX__ = ${JSON.stringify(indexPayload, null, 2)};\n`,
    'utf8'
  );

  // 2. Write per-chapter JSON & JS fallback files
  const activeChapSlugs = new Set();
  for (const ch of chapters) {
    const num = Number(ch.number || ch.id);
    const slug = `chap${num}`;
    activeChapSlugs.add(slug);

    const chapterObj = {
      ...ch,
      id: ch.id || num,
      number: num,
      slug,
    };

    fs.writeFileSync(
      path.join(chaptersDataDir, `${slug}.json`),
      JSON.stringify(chapterObj, null, 2) + '\n',
      'utf8'
    );

    fs.writeFileSync(
      path.join(jsChaptersDir, `${slug}.js`),
      `window.__NOVEL_CHAPTERS__ = window.__NOVEL_CHAPTERS__ || {};\nwindow.__NOVEL_CHAPTERS__[${num}] = ${JSON.stringify(chapterObj)};\n`,
      'utf8'
    );
  }

  // 3. The root index is now the table of contents. Keep the reader shell separate.
  const rootIndexPath = path.join(__dirname, 'templates', novelConfig.dir + '.html');
  const rootHtml = fs.readFileSync(rootIndexPath, 'utf8');

  for (const ch of chapters) {
    const num = Number(ch.number || ch.id);
    const chapDir = path.join(novelPath, `chap${num}`);
    fs.mkdirSync(chapDir, { recursive: true });
    const chapHtml = renderChapterHtml(rootHtml, novelMeta, ch);
    fs.writeFileSync(path.join(chapDir, 'index.html'), chapHtml, 'utf8');
  }

  // Clean up any stale chap* directories that are no longer in chapters
  for (const entry of fs.readdirSync(novelPath, { withFileTypes: true })) {
    if (entry.isDirectory() && /^chap\d+$/i.test(entry.name) && !activeChapSlugs.has(entry.name)) {
      fs.rmSync(path.join(novelPath, entry.name), { recursive: true, force: true });
    }
  }

  console.log(
    `[OK] ${novelConfig.dir}: built ${chapters.length} chapters -> data/index.json, data/chapters/chap*.json, js/chapters/chap*.js, chap*/index.html`
  );
  return { dir: novelConfig.dir, count: chapters.length };
}

function main() {
  const requested = process.argv.slice(2).filter(arg => !arg.startsWith('--'));
  for (const novelConfig of NOVELS) {
    if (requested.length && !requested.includes(novelConfig.dir)) continue;
    buildNovel(novelConfig);
  }
}

main();
