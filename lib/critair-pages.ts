import { computeCritair } from './critair';
import type { CritairClass, CritairResult } from './critair';
import { todayIsoInParis } from './format-date';
import type { ZfeArea } from './zfe-areas';
import { evaluateCities, isAllowed, upcomingAreas } from './zfe-rules';
import type { CityAccess } from './zfe-rules';

/** Carburant de las páginas « Quelle Crit'Air pour ma voiture ? » (solo turismos). */
export type Carburant = 'essence' | 'diesel';

/** Primer año de primera matriculación con página: antes de 1997 todo es « non classé ». */
export const CRITAIR_PAGE_PREMIERE_ANNEE = 1997;

/** Ruta del índice y prefijo de las páginas, desde la raíz del sitio. */
export const CRITAIR_PAGES_PATH = '/crit-air';

export const CRITAIR_CARBURANTS: readonly Carburant[] = ['essence', 'diesel'];

const CRITAIR_OTHER_CARBURANT: Record<Carburant, Carburant> = { essence: 'diesel', diesel: 'essence' };

export interface CritairPage {
  carburant: Carburant;
  annee: number;
  /** « voiture-diesel-2012 » */
  slug: string;
}

/** Siguiente etapa de una ciudad para una vignette: fecha 'yyyy-mm-dd' y si entonces queda prohibida. */
export interface CritairNextStage {
  date: string;
  restricted: boolean;
}

export interface CritairNeighbours {
  previous: CritairPage | null;
  next: CritairPage | null;
  otherFuel: CritairPage;
}

const CRITAIR_PAGE_SLUG_PREFIX = 'voiture';
const CRITAIR_PAGE_SLUG_PATTERN = /^voiture-(essence|diesel)-(\d{4})$/;
const CRITAIR_PAGE_ENERGY = { essence: 'petrol', diesel: 'diesel' } as const;
const CRITAIR_PAGE_YEAR_LENGTH = 4;

function critairPageOf(carburant: Carburant, annee: number): CritairPage {
  return { carburant, annee, slug: `${CRITAIR_PAGE_SLUG_PREFIX}-${carburant}-${annee}` };
}

/** Año de la fecha de compilación en hora de París (un solo criterio para páginas, SEO y sitemap). */
export function critairPagesBuildYear(now: Date): number {
  return Number(todayIsoInParis(now).slice(0, CRITAIR_PAGE_YEAR_LENGTH));
}

/** Todas las páginas, ordenadas por carburant (essence, diesel) y año ascendente. */
export function critairPages(anneeCourante: number): CritairPage[] {
  return CRITAIR_CARBURANTS.flatMap((carburant) => {
    const pages: CritairPage[] = [];
    for (let annee = CRITAIR_PAGE_PREMIERE_ANNEE; annee <= anneeCourante; annee += 1) {
      pages.push(critairPageOf(carburant, annee));
    }
    return pages;
  });
}

/** Inversa de `slug`; null si el formato no es válido o el año queda fuera de 1997..anneeCourante. */
export function parseCritairSlug(slug: string, anneeCourante: number): CritairPage | null {
  const match = CRITAIR_PAGE_SLUG_PATTERN.exec(slug);
  if (match === null) return null;
  const annee = Number(match[2]);
  if (annee < CRITAIR_PAGE_PREMIERE_ANNEE || annee > anneeCourante) return null;
  const carburant = CRITAIR_CARBURANTS.find((candidate) => candidate === match[1]);
  return carburant === undefined ? null : critairPageOf(carburant, annee);
}

/** Vignette de la página, con las reglas de `computeCritair` (turismo, año de primera matriculación). */
export function critairPourPage(page: CritairPage, anneeCourante: number): CritairResult {
  return computeCritair(
    { vehicleType: 'car', energy: CRITAIR_PAGE_ENERGY[page.carburant], registrationYear: page.annee, euroNorm: null },
    anneeCourante,
  );
}

/** Acceso de un turismo con esa vignette a cada ZFE en la fecha dada (mismo orden que ZFE_CITIES). */
export function accesZfe(critair: CritairClass, areas: readonly ZfeArea[], isoDate: string): CityAccess[] {
  return evaluateCities(critair, 'car', areas, isoDate);
}

/**
 * Primera etapa futura de la ciudad que afecta a los turismos, o null. `restricted` indica si, a
 * partir de esa fecha, la vignette queda prohibida.
 */
export function critairNextStage(
  critair: CritairClass,
  cityAreas: readonly ZfeArea[],
  isoDate: string,
): CritairNextStage | null {
  for (const area of upcomingAreas(cityAreas, isoDate)) {
    const rule = area.rules.vp;
    if (rule) return { date: area.startDate, restricted: !isAllowed(critair, rule.threshold) };
  }
  return null;
}

/** Páginas vecinas: año anterior y siguiente del mismo carburant (null en los extremos) y el otro carburant del mismo año. */
export function critairNeighbours(page: CritairPage, anneeCourante: number): CritairNeighbours {
  return {
    previous: page.annee > CRITAIR_PAGE_PREMIERE_ANNEE ? critairPageOf(page.carburant, page.annee - 1) : null,
    next: page.annee < anneeCourante ? critairPageOf(page.carburant, page.annee + 1) : null,
    otherFuel: critairPageOf(CRITAIR_OTHER_CARBURANT[page.carburant], page.annee),
  };
}

/** « voiture diesel 2012 »: nombre de la página en títulos, migas y textos. */
export function critairPageName(page: CritairPage): string {
  return `voiture ${page.carburant} ${page.annee}`;
}

/** « Voiture diesel 2012 »: nombre con mayúscula inicial para migas y enlaces. */
export function critairPageLabel(page: CritairPage): string {
  const name = critairPageName(page);
  return name.charAt(0).toUpperCase() + name.slice(1);
}

/** Nota de los años frontera: el año de matriculación no basta, manda la norma Euro de la carte grise. */
export const CRITAIR_BORDERLINE_NOTE =
  'Année charnière : selon la norme Euro indiquée sur la carte grise (rubrique V.9), la vignette peut être différente.';

/**
 * Un año es frontera si la vignette del año anterior o del siguiente (calculada con `computeCritair`)
 * difiere de la suya. Para 1997 el anterior es 1996 (non classé); el siguiente de `anneeCourante` no existe.
 */
export function critairBorderlineNote(page: CritairPage, anneeCourante: number): string | null {
  const own = critairPourPage(page, anneeCourante).critair;
  const neighbourYears = [page.annee - 1, page.annee + 1].filter((annee) => annee <= anneeCourante);
  const isBorderline = neighbourYears.some(
    (annee) => critairPourPage({ ...page, annee }, anneeCourante).critair !== own,
  );
  return isBorderline ? CRITAIR_BORDERLINE_NOTE : null;
}
