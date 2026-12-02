import type { Metadata } from 'next';
import Link from 'next/link';
import { AdSlot } from '@/components/AdSlot';
import { Breadcrumbs } from '@/components/Breadcrumbs';
import { CritairIndexTable } from '@/components/CritairIndexTable';
import { SampleDataNotice } from '@/components/SampleDataNotice';
import { CRITAIR_PAGES_PATH, critairPagesBuildYear } from '@/lib/critair-pages';
import { critairIndexMetadata, seoSocialImages } from '@/lib/seo';
import { SITE_NAME, absoluteUrl } from '@/lib/site';
import { AIRES_DATA_IS_SAMPLE, CERTIFICAT_AIR_URL, sampleDataRobots } from '@/lib/zfe-source';

const INDEX_BUILD_YEAR = critairPagesBuildYear(new Date());
const INDEX_URL = absoluteUrl(CRITAIR_PAGES_PATH);

export function generateMetadata(): Metadata {
  const { title, description } = critairIndexMetadata();
  return {
    title,
    description,
    alternates: { canonical: INDEX_URL },
    robots: sampleDataRobots(AIRES_DATA_IS_SAMPLE),
    openGraph: { title, description, url: INDEX_URL, siteName: SITE_NAME, locale: 'fr_FR', type: 'article', images: seoSocialImages() },
  };
}

export default function CritairIndexPage() {
  return (
    <div className="main-wrapper">
      <Breadcrumbs items={[{ name: 'Accueil', url: '/' }, { name: "Crit'Air", url: CRITAIR_PAGES_PATH }]} />
      <h1 className="mb-2 text-2xl font-extrabold tracking-tight md:text-3xl">
        Quelle vignette Crit&apos;Air pour ma voiture ?
      </h1>
      <SampleDataNotice />
      <div className="space-y-8">
        <section aria-labelledby="explain-title" className="min-w-0 space-y-3">
          <h2 id="explain-title" className="text-lg font-bold text-fg">Les classes Crit&apos;Air</h2>
          <p className="text-sm text-secondary">
            La vignette Crit&apos;Air (de 0 à 5) dépend de l&apos;énergie du véhicule et de sa norme Euro, généralement liée à
            l&apos;année de première immatriculation. Les véhicules électriques ou à hydrogène ont la vignette 0 ; les plus anciens sont
            « non classés ». Choisissez l&apos;année de votre voiture pour connaître sa vignette et les ZFE où elle peut circuler. Les années indiquées sont indicatives : la norme Euro de
            la carte grise fait foi.
            Pour un résultat précis (norme Euro, utilitaire, deux-roues), utilisez{' '}
            <Link href="/" className="text-accent underline">le calculateur de la page d&apos;accueil</Link>. La vignette
            se commande sur le site officiel{' '}
            <a href={CERTIFICAT_AIR_URL} className="text-accent underline" rel="noopener noreferrer">certificat-air.gouv.fr</a>.
          </p>
        </section>
        <section aria-labelledby="essence-title" className="min-w-0 space-y-3">
          <h2 id="essence-title" className="text-lg font-bold text-fg">Voiture essence</h2>
          <CritairIndexTable carburant="essence" anneeCourante={INDEX_BUILD_YEAR} />
        </section>
        <AdSlot />
        <section aria-labelledby="diesel-title" className="min-w-0 space-y-3">
          <h2 id="diesel-title" className="text-lg font-bold text-fg">Voiture diesel</h2>
          <CritairIndexTable carburant="diesel" anneeCourante={INDEX_BUILD_YEAR} />
        </section>
      </div>
    </div>
  );
}
