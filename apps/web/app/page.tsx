'use client';

import dynamic from 'next/dynamic';

// De demo draait volledig in de browser (klok, opslag per tab), dus geen server-rendering.
const MimicApp = dynamic(() => import('@/components/MimicApp'), {
  ssr: false,
  loading: () => <div className="app" aria-busy="true" />,
});

export default function Pagina() {
  return <MimicApp />;
}
