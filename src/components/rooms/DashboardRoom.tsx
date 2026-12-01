import type { ReactElement } from 'react';
import { SitCenterApp } from '@/components/sit/SitCenterApp';

export interface RoomNavProps {
  onNavigate: (path: string) => void;
}

export default function DashboardRoom({
  onNavigate,
}: RoomNavProps): ReactElement {
  return <SitCenterApp initialModule="resumen" onNavigate={onNavigate} />;
}
