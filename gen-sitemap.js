import { mkdirSync, existsSync, createWriteStream } from 'fs';
import { SitemapStream, streamToPromise } from 'sitemap';

if (!existsSync('./public')) {
    mkdirSync('./public', { recursive: true });
}

const sitemap = new SitemapStream({ hostname: 'https://mirror.nekoha.moe' });

// Add your routes here
sitemap.write({ url: '/', changefreq: 'daily', priority: 1.0 });
sitemap.write({ url: '/archives', changefreq: 'monthly', priority: 0.5 });
sitemap.write({ url: '/archives/monthly', changefreq: 'monthly', priority: 0.5 });
sitemap.write({ url: '/archives/yearly', changefreq: 'yearly', priority: 0.5 });
sitemap.write({ url: '/archives/collections', changefreq: 'daily', priority: 0.5 });
sitemap.write({ url: '/info', changefreq: 'monthly', priority: 0.5 });
sitemap.write({ url: '/docs/', changefreq: 'monthly', priority: 0.5 });

sitemap.end();

streamToPromise(sitemap).then(data =>
    createWriteStream('./public/sitemap.xml').end(data)
);