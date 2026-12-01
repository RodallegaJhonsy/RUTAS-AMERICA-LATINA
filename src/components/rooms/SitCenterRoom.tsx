import type { ReactElement } from 'react';
import { SitCenterApp } from '@/components/sit/SitCenterApp';

export interface RoomNavProps {
  onNavigate: (path: string) => void;
}

export default function SitCenterRoom({
  onNavigate,
}: RoomNavProps): ReactElement {
  return <SitCenterApp initialModule="flujo" onNavigate={onNavigate} />;
}
