import React from 'react';
import Link from 'next/link';
import { CRITAIR_PAGES_PATH, critairNeighbours, critairPageLabel } from '@/lib/critair-pages';
import type { CritairPage } from '@/lib/critair-pages';

interface CritairPageNavProps {
  page: CritairPage;
  anneeCourante: number;
}

const NAV_LINK_CLASS = 'tag inline-flex min-h-11 items-center hover:border-accent';

function NavLink({ target, label }: { target: CritairPage; label: string }) {
  return (
    <Link href={`${CRITAIR_PAGES_PATH}/${target.slug}`} className={NAV_LINK_CLASS}>
      {label}
    </Link>
  );
}

/** Enlaces al año anterior y siguiente del mismo carburant y al otro carburant del mismo año. */
export function CritairPageNav({ page, anneeCourante }: CritairPageNavProps) {
  const { previous, next, otherFuel } = critairNeighbours(page, anneeCourante);
  return (
    <nav aria-label="Autres années et carburants" className="flex flex-wrap gap-2">
      {previous && <NavLink target={previous} label={critairPageLabel(previous)} />}
      {next && <NavLink target={next} label={critairPageLabel(next)} />}
      <NavLink target={otherFuel} label={critairPageLabel(otherFuel)} />
    </nav>
  );
}
