import { test } from 'node:test';
import assert from 'node:assert/strict';
import sitemap, { dynamic } from '../app/sitemap.ts';
import { absoluteUrl } from '../lib/site.ts';
import { ZFE_CITIES } from '../lib/zfe-cities.ts';
import { CRITAIR_PAGES_PATH, critairPages, critairPagesBuildYear } from '../lib/critair-pages.ts';

test('sitemap: portada, las 10 ciudades y las páginas Crit\'Air, y nada más', () => {
  const urls = sitemap().map((entry) => entry.url);
  const paginasCritair = critairPages(critairPagesBuildYear(new Date()));
  assert.equal(urls.length, ZFE_CITIES.length + 1 + 1 + paginasCritair.length);
  assert.equal(urls[0], absoluteUrl('/'));
  for (const city of ZFE_CITIES) assert.ok(urls.includes(absoluteUrl(`/${city.slug}`)), city.slug);
  assert.ok(urls.includes(absoluteUrl(CRITAIR_PAGES_PATH)), 'índice Crit\'Air');
  for (const page of paginasCritair) {
    assert.ok(urls.includes(absoluteUrl(`${CRITAIR_PAGES_PATH}/${page.slug}`)), page.slug);
  }
});

test('sitemap: sin páginas legales y exportación estática', () => {
  const urls = sitemap().map((entry) => entry.url);
  for (const legal of ['/mentions-legales', '/confidentialite', '/cookies']) {
    assert.ok(!urls.includes(absoluteUrl(legal)), legal);
  }
  assert.equal(dynamic, 'force-static');
});
