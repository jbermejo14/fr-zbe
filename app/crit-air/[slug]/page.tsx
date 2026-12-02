import { notFound } from 'next/navigation';
import type { Metadata } from 'next';
import Link from 'next/link';
import { AdSlot } from '@/components/AdSlot';
import { Breadcrumbs } from '@/components/Breadcrumbs';
import { CritairBadge } from '@/components/CritairBadge';
import { CritairPageNav } from '@/components/CritairPageNav';
import { CritairPageZfeTable } from '@/components/CritairPageZfeTable';
import { SampleDataNotice } from '@/components/SampleDataNotice';
import { critairLabel } from '@/lib/critair';
import {
  CRITAIR_PAGES_PATH,
  accesZfe,
  critairBorderlineNote,
  critairPageLabel,
  critairPageName,
  critairPages,
  critairPagesBuildYear,
  critairPourPage,
  parseCritairSlug,
} from '@/lib/critair-pages';
import { formatIsoDateFr, todayIsoInParis } from '@/lib/format-date';
import { critairPageMetadata, seoSocialImages } from '@/lib/seo';
import { SITE_NAME, absoluteUrl } from '@/lib/site';
import { loadAiresAtBuild } from '@/lib/zfe-areas-server';
import { AIRES_DATA_IS_SAMPLE, sampleDataRobots } from '@/lib/zfe-source';

interface CritairPageProps {
  params: Promise<{ slug: string }>;
}

export const dynamicParams = false;

/** Fecha de compilación en hora de París: las reglas se muestran « en vigueur » a ese día. */
const CRITAIR_PAGE_NOW = new Date();
const CRITAIR_PAGE_BUILD_DATE = todayIsoInParis(CRITAIR_PAGE_NOW);
const CRITAIR_PAGE_BUILD_YEAR = critairPagesBuildYear(CRITAIR_PAGE_NOW);

export function generateStaticParams() {
  return critairPages(CRITAIR_PAGE_BUILD_YEAR).map((page) => ({ slug: page.slug }));
}

export async function generateMetadata({ params }: CritairPageProps): Promise<Metadata> {
  const { slug } = await params;
  const page = parseCritairSlug(slug, CRITAIR_PAGE_BUILD_YEAR);
  if (page === null) return { title: 'Page introuvable' };
  const { title, description } = critairPageMetadata(page, critairPourPage(page, CRITAIR_PAGE_BUILD_YEAR));
  const url = absoluteUrl(`${CRITAIR_PAGES_PATH}/${page.slug}`);
  return {
    title,
    description,
    alternates: { canonical: url },
    robots: sampleDataRobots(AIRES_DATA_IS_SAMPLE),
    openGraph: { title, description, url, siteName: SITE_NAME, locale: 'fr_FR', type: 'article', images: seoSocialImages() },
  };
}

export default async function CritairPage({ params }: CritairPageProps) {
  const { slug } = await params;
  const page = parseCritairSlug(slug, CRITAIR_PAGE_BUILD_YEAR);
  if (page === null) notFound();

  const result = critairPourPage(page, CRITAIR_PAGE_BUILD_YEAR);
  const areas = loadAiresAtBuild();
  const accesses = accesZfe(result.critair, areas, CRITAIR_PAGE_BUILD_DATE);
  const borderlineNote = critairBorderlineNote(page, CRITAIR_PAGE_BUILD_YEAR);

  return (
    <div className="main-wrapper">
      <Breadcrumbs
        items={[
          { name: 'Accueil', url: '/' },
          { name: "Crit'Air", url: CRITAIR_PAGES_PATH },
          { name: critairPageLabel(page), url: `${CRITAIR_PAGES_PATH}/${page.slug}` },
        ]}
      />
      <h1 className="mb-2 text-2xl font-extrabold tracking-tight md:text-3xl">
        Crit&apos;Air {critairPageName(page)} : vignette {result.critair}
      </h1>
      <p className="mb-4 text-sm text-secondary">Règles en vigueur au {formatIsoDateFr(CRITAIR_PAGE_BUILD_DATE)}</p>
      <SampleDataNotice />

      <div className="space-y-8">
        <section aria-labelledby="result-title" className="card flex min-w-0 items-center gap-4 p-4">
          <CritairBadge critair={result.critair} size="lg" />
          <div className="min-w-0 space-y-1">
            <h2 id="result-title" className="text-lg font-bold text-fg">{critairLabel(result.critair)}</h2>
            <p className="text-sm text-secondary">{result.ruleLabel}</p>
            {borderlineNote !== null && <p className="text-sm text-secondary">{borderlineNote}</p>}
            <p className="text-sm text-secondary">
              Votre norme Euro (carte grise) diffère ? Utilisez{' '}
              <Link href="/" className="text-accent underline">le calculateur</Link> pour un résultat précis.
            </p>
          </div>
        </section>

        <section aria-labelledby="zfe-title" className="min-w-0 space-y-3">
          <h2 id="zfe-title" className="text-lg font-bold text-fg">Où cette voiture peut-elle circuler ?</h2>
          <CritairPageZfeTable
            critair={result.critair}
            accesses={accesses}
            areas={areas}
            isoDate={CRITAIR_PAGE_BUILD_DATE}
          />
        </section>
        <AdSlot />

        <section aria-labelledby="nav-title" className="min-w-0 space-y-3">
          <h2 id="nav-title" className="text-lg font-bold text-fg">Autres années et carburants</h2>
          <CritairPageNav page={page} anneeCourante={CRITAIR_PAGE_BUILD_YEAR} />
        </section>
      </div>
    </div>
  );
}
