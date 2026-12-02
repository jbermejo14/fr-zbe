import React from 'react';
import Link from 'next/link';
import { CRITAIR_PAGES_PATH } from '@/lib/critair-pages';

/** Enlace al índice « Quelle Crit'Air pour ma voiture ? » (portada y fichas de ciudad). */
export function CritairIndexLink() {
  return (
    <p>
      <Link href={CRITAIR_PAGES_PATH} className="tag inline-flex min-h-11 items-center hover:border-accent">
        Quelle Crit&apos;Air pour ma voiture ?
      </Link>
    </p>
  );
}
