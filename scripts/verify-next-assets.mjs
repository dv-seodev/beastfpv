import { access, readFile, readdir } from 'node:fs/promises';
import path from 'node:path';

const distDir = path.resolve(process.argv[2] || '.next');
const references = new Map();

function addReference(asset, source) {
    const url = new URL(asset, 'https://next.local');
    const pathname = decodeURIComponent(url.pathname);
    const relative = pathname.startsWith('/_next/static/')
        ? pathname.slice('/_next/'.length)
        : asset.startsWith('static/') ? asset : null;
    if (!relative || !/\.(?:js|css)$/.test(relative)) return;

    if (!references.has(relative)) references.set(relative, new Set());
    references.get(relative).add(source);
}

async function checkHtml(directory) {
    let pages = 0;
    for (const entry of await readdir(directory, { withFileTypes: true })) {
        const filename = path.join(directory, entry.name);
        if (entry.isDirectory()) {
            pages += await checkHtml(filename);
        } else if (entry.name.endsWith('.html')) {
            const html = await readFile(filename, 'utf8');
            for (const match of html.matchAll(/<(?:script|link)\b[^>]*\b(?:src|href)=["']([^"']+)["']/gi)) {
                addReference(match[1], path.relative(distDir, filename));
            }
            pages += 1;
        }
    }
    return pages;
}

async function verifyAssets() {
    const pages = await checkHtml(path.join(distDir, 'server/app'));
    const manifestName = 'app-build-manifest.json';
    const manifest = JSON.parse(await readFile(path.join(distDir, manifestName), 'utf8'));
    for (const [page, assets] of Object.entries(manifest.pages || {})) {
        for (const asset of assets) addReference(asset, `${manifestName} ${page}`);
    }

    const missing = [];
    for (const [asset, sources] of references) {
        try {
            await access(path.join(distDir, asset));
        } catch (error) {
            if (error.code !== 'ENOENT') throw error;
            missing.push({ asset, sources: [...sources] });
        }
    }

    if (missing.length > 0) {
        console.error('Проверка сборки не пройдена. Отсутствуют JS/CSS-файлы.');
        for (const { asset, sources } of missing) {
            console.error(`  ${asset}\n    ${sources.slice(0, 3).join('\n    ')}`);
        }
        process.exitCode = 1;
        return;
    }

    console.log(`Проверены ${pages} HTML-страниц и ${references.size} JS/CSS-файлов. Все файлы доступны на диске.`);
}

verifyAssets().catch((error) => {
    console.error('Не удалось проверить файлы сборки.', error);
    process.exitCode = 1;
});
