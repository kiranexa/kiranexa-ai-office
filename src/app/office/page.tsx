'use client';

import { PageHeader, SimulationBanner } from '@/components/ui';
import { OfficeView } from '@/components/office/OfficeView';

export default function OfficePage() {
  return (
    <>
      <PageHeader title="Virtual Office" subtitle="Pantau 10 karyawan virtual bergerak, bekerja, rapat, dan beristirahat." />
      <SimulationBanner className="mb-3" />
      <OfficeView />
    </>
  );
}
