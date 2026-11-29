import { useEffect, useState, type ReactElement } from 'react';
import {
  getDestinationById,
  getStationBySlug,
  getStationsByDestination,
} from '@/content';
import type { RoomId } from '@/content/schemas';
import { DestinationWelcome } from '@/components/destination/DestinationWelcome';
import { InteractiveRouteMap } from '@/components/destination/InteractiveRouteMap';
import { PackageDetailsDrawer } from '@/components/destination/PackageDetailsDrawer';
import { StationExperienceEngine } from '@/components/station/StationExperienceEngine';
import { audioService } from '@/experience/audioService';

export interface DestinationRoomProps {
  destinationId: 'mexico' | 'peru';
  stationSlug: string | null;
  activeRoomId: RoomId;
  visitedRooms: string[];
  menuOpen: boolean;
  onMenuOpenChange: (open: boolean) => void;
  onNavigate: (path: string) => void;
}

export default function DestinationRoom({
  destinationId,
  stationSlug,
  activeRoomId,
  visitedRooms,
  menuOpen,
  onMenuOpenChange,
  onNavigate,
}: DestinationRoomProps): ReactElement {
  const [mapOpen, setMapOpen] = useState(false);
  const [packageOpen, setPackageOpen] = useState(false);

  const destination = getDestinationById(destinationId);
  const stations = getStationsByDestination(destinationId);
  const activeStation = stationSlug ? getStationBySlug(stationSlug) : undefined;

  useEffect(() => {
    setMapOpen(false);
    setPackageOpen(false);
    if (!stationSlug) {
      audioService.stopNarration();
      audioService.setAmbientProfile(
        destinationId === 'peru' ? 'andean' : 'wind',
      );
    }
  }, [destinationId, stationSlug]);

  useEffect(() => {
    return () => {
      audioService.stopAll();
    };
  }, []);

  return (
    <>
      {activeStation ? (
        <StationExperienceEngine
          destination={destination}
          station={activeStation}
          allDestinationStations={stations}
          activeRoomId={activeRoomId}
          visitedRooms={visitedRooms}
          menuOpen={menuOpen}
          onMenuOpenChange={onMenuOpenChange}
          onNavigate={onNavigate}
          onOpenMap={() => setMapOpen(true)}
          onOpenPackage={() => setPackageOpen(true)}
        />
      ) : (
        <DestinationWelcome
          destination={destination}
          stations={stations}
          activeRoomId={activeRoomId}
          visitedRooms={visitedRooms}
          menuOpen={menuOpen}
          onMenuOpenChange={onMenuOpenChange}
          onNavigate={onNavigate}
          onOpenMap={() => setMapOpen(true)}
          onOpenPackage={() => setPackageOpen(true)}
        />
      )}

      <InteractiveRouteMap
        open={mapOpen}
        destination={destination}
        stations={stations}
        activeStationSlug={stationSlug}
        onClose={() => setMapOpen(false)}
        onSelectStation={(slug) => onNavigate(`/sala/${destinationId}/${slug}`)}
        onReturnToEarth={() => onNavigate('/')}
      />

      <PackageDetailsDrawer
        open={packageOpen}
        destination={destination}
        onClose={() => setPackageOpen(false)}
        onGoToSimulator={() => onNavigate('/sala/simulador')}
      />
    </>
  );
}
