import React from 'react';
import Link from 'next/link';
import { Ban, Check, Minus } from 'lucide-react';
import { critairNextStage } from '@/lib/critair-pages';
import type { CritairClass } from '@/lib/critair';
import { formatIsoDateFr } from '@/lib/format-date';
import type { ZfeArea } from '@/lib/zfe-areas';
import { areasForCity } from '@/lib/zfe-cities';
import type { AccessStatus, CityAccess } from '@/lib/zfe-rules';

interface CritairPageZfeTableProps {
  critair: CritairClass;
  accesses: readonly CityAccess[];
  /** Todas las áreas: de ellas se extrae la próxima etapa de cada ciudad. */
  areas: readonly ZfeArea[];
  /** 'yyyy-mm-dd' */
  isoDate: string;
}

const ZFE_TABLE_STATUS: Record<AccessStatus, { text: string; className: string }> = {
  allowed: { text: 'Autorisé', className: 'tag tag-green' },
  restricted: { text: 'Interdit', className: 'tag tag-red' },
  no_rule: { text: 'Pas de restriction', className: 'tag' },
};

const ZFE_TABLE_ICON_CLASS = 'mr-1 inline h-3.5 w-3.5 align-text-bottom';

function ZfeTableIcon({ status }: { status: AccessStatus }) {
  if (status === 'allowed') return <Check aria-hidden="true" className={ZFE_TABLE_ICON_CLASS} />;
  if (status === 'restricted') return <Ban aria-hidden="true" className={ZFE_TABLE_ICON_CLASS} />;
  return <Minus aria-hidden="true" className={ZFE_TABLE_ICON_CLASS} />;
}

function nextStageText(critair: CritairClass, access: CityAccess, areas: readonly ZfeArea[], isoDate: string): string {
  const stage = critairNextStage(critair, areasForCity(access.city, areas), isoDate);
  if (stage === null) return '—';
  const date = formatIsoDateFr(stage.date);
  return stage.restricted ? `Interdit à partir du ${date}` : `Reste autorisé après le ${date}`;
}

/** Tabla de las ZFE: ciudad (enlace a su ficha), estado hoy y próxima etapa con su fecha. */
export function CritairPageZfeTable({ critair, accesses, areas, isoDate }: CritairPageZfeTableProps) {
  return (
    <div className="table-responsive overflow-x-auto">
      <table className="guide-table">
        <caption className="sr-only">Accès d&apos;une voiture à chaque ZFE et prochaines étapes</caption>
        <thead>
          <tr>
            <th scope="col">ZFE</th>
            <th scope="col">Aujourd&apos;hui</th>
            <th scope="col">Prochaine étape</th>
          </tr>
        </thead>
        <tbody>
          {accesses.map((access) => {
            const { text, className } = ZFE_TABLE_STATUS[access.status];
            return (
              <tr key={access.city.slug}>
                <th scope="row">
                  <Link href={`/${access.city.slug}`} className="inline-flex min-h-11 items-center font-semibold text-fg hover:text-accent">
                    ZFE {access.city.name}
                  </Link>
                </th>
                <td>
                  <span className={className}>
                    <ZfeTableIcon status={access.status} />
                    {text}
                  </span>
                </td>
                <td className="text-sm text-secondary">{nextStageText(critair, access, areas, isoDate)}</td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
