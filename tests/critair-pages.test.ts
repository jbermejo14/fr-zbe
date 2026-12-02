import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { describe, it } from 'node:test';
import { computeCritair } from '../lib/critair.ts';
import {
  CRITAIR_BORDERLINE_NOTE,
  CRITAIR_PAGE_PREMIERE_ANNEE,
  accesZfe,
  critairBorderlineNote,
  critairNeighbours,
  critairNextStage,
  critairPages,
  critairPourPage,
  parseCritairSlug,
} from '../lib/critair-pages.ts';
import type { Carburant, CritairPage } from '../lib/critair-pages.ts';
import { critairIndexMetadata, critairPageMetadata } from '../lib/seo.ts';
import { parseAires } from '../lib/zfe-areas.ts';
import type { ZfeArea } from '../lib/zfe-areas.ts';
import { ZFE_CITIES } from '../lib/zfe-cities.ts';

const CURRENT_YEAR = 2026;
const TODAY = '2026-11-19';
const TITLE_MAX_WITH_BRAND = 65;
const BRAND_SUFFIX = ' | Ododex';
const DESCRIPTION_MIN = 120;
const DESCRIPTION_MAX = 160;
const SAMPLE_URL = new URL('./fixtures/aires-sample.geojson', import.meta.url);

const CRITAIR_EXPECTED: readonly { carburant: Carburant; annee: number; critair: string }[] = [
  ...[1997, 2000, 2001, 2005].map((annee) => ({ carburant: 'essence' as const, annee, critair: '3' })),
  ...[2006, 2010].map((annee) => ({ carburant: 'essence' as const, annee, critair: '2' })),
  ...[2011, 2026].map((annee) => ({ carburant: 'essence' as const, annee, critair: '1' })),
  ...[1997, 2000].map((annee) => ({ carburant: 'diesel' as const, annee, critair: '5' })),
  ...[2001, 2005].map((annee) => ({ carburant: 'diesel' as const, annee, critair: '4' })),
  ...[2006, 2010].map((annee) => ({ carburant: 'diesel' as const, annee, critair: '3' })),
  ...[2011, 2026].map((annee) => ({ carburant: 'diesel' as const, annee, critair: '2' })),
];
const BORDERLINE_YEARS: Record<Carburant, readonly number[]> = {
  diesel: [1997, 2000, 2001, 2005, 2006, 2010, 2011],
  essence: [1997, 2005, 2006, 2010, 2011],
};

function pageOf(slug: string): CritairPage {
  const page = parseCritairSlug(slug, CURRENT_YEAR);
  assert.notEqual(page, null, slug);
  return page as CritairPage;
}

function areaStartingOn(startDate: string, threshold: 'V2' | 'V3'): ZfeArea {
  return {
    id: 'x',
    startDate,
    endDate: null,
    rules: { vp: { threshold, openingHours: '24/7' } },
    decreeUrl: null,
    infoUrl: null,
    geometry: { type: 'Polygon', coordinates: [] },
  };
}

describe('critairPages', () => {
  it('genera 2 x (año - 1996) páginas con slugs únicos', () => {
    const pages = critairPages(CURRENT_YEAR);
    assert.equal(pages.length, 2 * (CURRENT_YEAR - (CRITAIR_PAGE_PREMIERE_ANNEE - 1)));
    assert.equal(new Set(pages.map((page) => page.slug)).size, pages.length);
  });

  it('ordena por carburant y año', () => {
    const pages = critairPages(CURRENT_YEAR);
    assert.equal(pages[0].slug, 'voiture-essence-1997');
    assert.equal(pages[CURRENT_YEAR - CRITAIR_PAGE_PREMIERE_ANNEE].slug, 'voiture-essence-2026');
    assert.equal(pages[pages.length - 1].slug, 'voiture-diesel-2026');
  });
});

describe('parseCritairSlug', () => {
  it('es la inversa de critairPages', () => {
    for (const page of critairPages(CURRENT_YEAR)) {
      assert.deepEqual(parseCritairSlug(page.slug, CURRENT_YEAR), page);
    }
  });

  it('rechaza año fuera de rango, carburante desconocido y formatos raros', () => {
    for (const slug of [
      'voiture-diesel-1996',
      'voiture-diesel-2027',
      'voiture-gpl-2012',
      'voiture-diesel-12',
      'voiture-diesel-02012',
      'moto-diesel-2012',
      'voiture-diesel-2012-x',
      '',
    ]) {
      assert.equal(parseCritairSlug(slug, CURRENT_YEAR), null, slug);
    }
  });
});

describe('critairPourPage', () => {
  it('coincide con la tabla de reglas vigente', () => {
    for (const { carburant, annee, critair } of CRITAIR_EXPECTED) {
      const page = pageOf(`voiture-${carburant}-${annee}`);
      assert.equal(critairPourPage(page, CURRENT_YEAR).critair, critair, page.slug);
    }
  });

  it('coincide con computeCritair para cada página', () => {
    for (const page of critairPages(CURRENT_YEAR)) {
      const expected = computeCritair(
        {
          vehicleType: 'car',
          energy: page.carburant === 'diesel' ? 'diesel' : 'petrol',
          registrationYear: page.annee,
          euroNorm: null,
        },
        CURRENT_YEAR,
      );
      assert.deepEqual(critairPourPage(page, CURRENT_YEAR), expected, page.slug);
    }
  });

  it('casos conocidos de las reglas vigentes de lib/critair.ts', () => {
    assert.equal(critairPourPage(pageOf('voiture-diesel-2012'), CURRENT_YEAR).critair, '2');
    assert.equal(critairPourPage(pageOf('voiture-essence-2008'), CURRENT_YEAR).critair, '2');
    assert.equal(critairPourPage(pageOf('voiture-essence-2005'), CURRENT_YEAR).critair, '3');
  });
});

describe('accesZfe', () => {
  const areas = parseAires(JSON.parse(readFileSync(SAMPLE_URL, 'utf8')));

  it('devuelve una entrada por ciudad, en el orden de ZFE_CITIES', () => {
    const accesses = accesZfe('5', areas, TODAY);
    assert.deepEqual(accesses.map((access) => access.city.slug), ZFE_CITIES.map((city) => city.slug));
    assert.ok(accesses.some((access) => access.status === 'restricted'));
  });

  it('una vignette 0 no queda prohibida en ninguna ciudad', () => {
    assert.ok(accesZfe('0', areas, TODAY).every((access) => access.status !== 'restricted'));
  });
});

describe('critairNextStage', () => {
  it('devuelve la primera etapa futura y si prohíbe la vignette', () => {
    const areas = [
      areaStartingOn('2025-01-01', 'V3'),
      areaStartingOn('2028-01-01', 'V2'),
      areaStartingOn('2030-01-01', 'V2'),
    ];
    assert.deepEqual(critairNextStage('2', areas, TODAY), { date: '2028-01-01', restricted: true });
    assert.deepEqual(critairNextStage('1', areas, TODAY), { date: '2028-01-01', restricted: false });
  });

  it('devuelve null sin etapas futuras', () => {
    assert.equal(critairNextStage('2', [areaStartingOn('2025-01-01', 'V3')], TODAY), null);
  });
});

describe('critairNeighbours', () => {
  it('enlaza año anterior, siguiente y el otro carburant; null en los extremos', () => {
    const middle = critairNeighbours(pageOf('voiture-diesel-2012'), CURRENT_YEAR);
    assert.equal(middle.previous?.slug, 'voiture-diesel-2011');
    assert.equal(middle.next?.slug, 'voiture-diesel-2013');
    assert.equal(middle.otherFuel.slug, 'voiture-essence-2012');
    assert.equal(critairNeighbours(pageOf('voiture-essence-1997'), CURRENT_YEAR).previous, null);
    assert.equal(critairNeighbours(pageOf('voiture-essence-2026'), CURRENT_YEAR).next, null);
  });
});

describe("SEO de las páginas Crit'Air", () => {
  const metadata = critairPages(CURRENT_YEAR).map((page) => ({
    page,
    ...critairPageMetadata(page, critairPourPage(page, CURRENT_YEAR)),
  }));

  it('títulos dentro de 65 caracteres con la marca y únicos', () => {
    for (const { title, page } of metadata) {
      assert.ok(`${title}${BRAND_SUFFIX}`.length <= TITLE_MAX_WITH_BRAND, `${page.slug}: ${title}`);
    }
    assert.equal(new Set(metadata.map((entry) => entry.title)).size, metadata.length);
  });

  it('descripciones de 120 a 160 caracteres y únicas', () => {
    for (const { description, page } of metadata) {
      const fits = description.length >= DESCRIPTION_MIN && description.length <= DESCRIPTION_MAX;
      assert.ok(fits, `${page.slug}: ${description.length}`);
    }
    assert.equal(new Set(metadata.map((entry) => entry.description)).size, metadata.length);
  });

  it('el índice también cumple los límites', () => {
    const { title, description } = critairIndexMetadata();
    assert.ok(`${title}${BRAND_SUFFIX}`.length <= TITLE_MAX_WITH_BRAND);
    assert.ok(description.length >= DESCRIPTION_MIN && description.length <= DESCRIPTION_MAX);
  });

  it('el título de diesel 2012 sigue el patrón del contrato', () => {
    const entry = metadata.find(({ page }) => page.slug === 'voiture-diesel-2012');
    assert.equal(entry?.title, "Crit'Air voiture diesel 2012 : vignette 2 et ZFE");
  });
});

describe('rutas', () => {
  it('ninguna ciudad se llama crit-air', () => {
    assert.ok(ZFE_CITIES.every((city) => city.slug !== 'crit-air'));
  });
});

describe('critairBorderlineNote', () => {
  it('marca solo los años frontera', () => {
    for (const page of critairPages(CURRENT_YEAR)) {
      const expected = BORDERLINE_YEARS[page.carburant].includes(page.annee) ? CRITAIR_BORDERLINE_NOTE : null;
      assert.equal(critairBorderlineNote(page, CURRENT_YEAR), expected, page.slug);
    }
  });

  it('el último año no se compara con un año inexistente', () => {
    assert.equal(critairBorderlineNote(pageOf('voiture-diesel-2026'), CURRENT_YEAR), null);
  });
});
