import React from 'react';
import { getSectionsReseau } from '@/lib/reseau';

const RESEAU_TITRE = 'Les autres outils Ododex';
const LINK_CLASS = 'text-muted hover:text-accent transition-colors';

/** Bloc des autres outils de la famille Ododex ; rien n'est affiché sans réseau (développement local). */
export function FooterReseau() {
  const sections = getSectionsReseau();
  if (sections.length === 0) return null;

  return (
    <nav aria-label={RESEAU_TITRE} className="footer-subtext">
      <p className="footer-text">{RESEAU_TITRE}</p>
      <ul>
        {sections.map((section) => (
          <li key={section.ruta}>
            <a href={section.ruta} className={LINK_CLASS}>
              {section.nombre}
            </a>
            {' '}: {section.descripcion}
          </li>
        ))}
      </ul>
    </nav>
  );
}
