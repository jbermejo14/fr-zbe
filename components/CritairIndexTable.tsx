import React from 'react';
import Link from 'next/link';
import { CRITAIR_PAGES_PATH, critairPages, critairPageName, critairPourPage } from '@/lib/critair-pages';
import type { Carburant } from '@/lib/critair-pages';
import { critairLabel } from '@/lib/critair';
import { CritairBadge } from './CritairBadge';

interface CritairIndexTableProps {
  carburant: Carburant;
  anneeCourante: number;
}

/** Tabla año → vignette de un carburant; cada año enlaza a su página. */
export function CritairIndexTable({ carburant, anneeCourante }: CritairIndexTableProps) {
  const pages = critairPages(anneeCourante).filter((page) => page.carburant === carburant);
  return (
    <div className="table-responsive overflow-x-auto">
      <table className="guide-table">
        <caption className="sr-only">Vignette Crit&apos;Air des voitures {carburant} par année d&apos;immatriculation</caption>
        <thead>
          <tr>
            <th scope="col">Année</th>
            <th scope="col">Vignette</th>
          </tr>
        </thead>
        <tbody>
          {pages.map((page) => {
            const { critair } = critairPourPage(page, anneeCourante);
            return (
              <tr key={page.slug}>
                <th scope="row">
                  <Link href={`${CRITAIR_PAGES_PATH}/${page.slug}`} className="inline-flex min-h-11 items-center font-semibold text-fg hover:text-accent">
                    {page.annee}
                    <span className="sr-only"> : {critairPageName(page)}</span>
                  </Link>
                </th>
                <td>
                  <span className="flex items-center gap-2 font-semibold text-fg">
                    <CritairBadge critair={critair} size="sm" />
                    {critairLabel(critair)}
                  </span>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
