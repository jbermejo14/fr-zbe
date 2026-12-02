import React from 'react';
import { getLiensReseau } from '@/lib/reseau';

export const RESEAU_LIENS_TITRE = 'Autres outils pour ce département';

interface ReseauLiensProps {
  /** Clave de la página en el fichero de red (ruta desde la raíz del dominio, sin barra final). */
  cle: string;
}

/**
 * Enlaces a las páginas del mismo departamento en otras secciones de Ododex. No pinta nada si no hay enlaces.
 * Los href son de otra sección: se usan tal cual, sin next/link ni ruta base.
 */
export function ReseauLiens({ cle }: ReseauLiensProps) {
  const liens = getLiensReseau(cle);
  if (liens.length === 0) return null;

  return (
    <section aria-labelledby="reseau-title" className="min-w-0 space-y-3">
      <h2 id="reseau-title" className="text-lg font-bold text-fg">{RESEAU_LIENS_TITRE}</h2>
      <ul className="flex flex-wrap gap-2">
        {liens.map((lien) => (
          <li key={lien.href}>
            <a href={lien.href} className="tag inline-flex min-h-11 items-center hover:border-accent">
              {lien.texto}
            </a>
          </li>
        ))}
      </ul>
    </section>
  );
}
