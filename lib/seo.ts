import { critairLabel } from './critair';
import type { CritairResult } from './critair';
import { critairPageName } from './critair-pages';
import type { CritairPage } from './critair-pages';
import { absoluteUrl } from './site';

/** Año actual, fijado al evaluar el módulo (en el build) para los títulos SEO. */
export const SEO_CURRENT_YEAR = new Date().getFullYear();

/** Longitud máxima recomendada de una meta description. */
export const SEO_META_DESCRIPTION_MAX = 160;

/** Imagen Open Graph compartida (1200×630), dentro de public/. */
const SEO_OG_IMAGE_PATH = '/brand/ododex-og.png';
const SEO_OG_IMAGE_WIDTH = 1200;
const SEO_OG_IMAGE_HEIGHT = 630;
const SEO_OG_IMAGE_ALT = "Ododex : zones à faibles émissions (ZFE) et vignette Crit'Air";

/** Imágenes de Open Graph y Twitter con URL absoluta. Cada página que redefine `openGraph` debe incluirlas. */
export function seoSocialImages(): { url: string; width: number; height: number; alt: string }[] {
  return [
    {
      url: absoluteUrl(SEO_OG_IMAGE_PATH),
      width: SEO_OG_IMAGE_WIDTH,
      height: SEO_OG_IMAGE_HEIGHT,
      alt: SEO_OG_IMAGE_ALT,
    },
  ];
}

const SEO_ELLIPSIS = '…';

/** Recorta una descripción a SEO_META_DESCRIPTION_MAX caracteres, cortando en palabra y añadiendo «…». */
export function truncateMetaDescription(text: string): string {
  if (text.length <= SEO_META_DESCRIPTION_MAX) return text;
  const limit = SEO_META_DESCRIPTION_MAX - SEO_ELLIPSIS.length;
  const cut = text.slice(0, limit);
  const lastSpace = cut.lastIndexOf(' ');
  return `${(lastSpace > 0 ? cut.slice(0, lastSpace) : cut).trimEnd()}${SEO_ELLIPSIS}`;
}

const SEO_CRITAIR_INDEX_TITLE = "Quelle Crit'Air pour ma voiture ? Essence et diesel";
const SEO_CRITAIR_INDEX_DESCRIPTION =
  "Trouvez la vignette Crit'Air de votre voiture essence ou diesel selon son année, " +
  'puis vérifiez où elle peut circuler dans les 10 principales ZFE.';

export interface SeoPageMetadata {
  title: string;
  description: string;
}

/** Título (sin el sufijo de marca, que añade la plantilla del layout) y descripción del índice Crit'Air. */
export function critairIndexMetadata(): SeoPageMetadata {
  return { title: SEO_CRITAIR_INDEX_TITLE, description: SEO_CRITAIR_INDEX_DESCRIPTION };
}

/** Título y descripción únicos de una página « voiture <carburant> <año> » con su vignette. */
export function critairPageMetadata(page: CritairPage, result: CritairResult): SeoPageMetadata {
  const name = critairPageName(page);
  return {
    title: `Crit'Air ${name} : vignette ${result.critair} et ZFE`,
    description: truncateMetaDescription(
      `Quelle vignette pour une ${name} ? ${critairLabel(result.critair)}. ` +
        "Où peut-elle circuler aujourd'hui dans les 10 ZFE ? Règles en vigueur et prochaines étapes.",
    ),
  };
}
