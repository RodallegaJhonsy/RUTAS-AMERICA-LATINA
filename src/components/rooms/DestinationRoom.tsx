import { useCallback, useEffect, useRef, useState, type ReactElement } from 'react';
import {
  getDestinationById,
  getStationBySlug,
  getStationsByDestination,
} from '@/content';
import type { RoomId, StationTransitionKind } from '@/content/schemas';
import { DestinationWelcome } from '@/components/destination/DestinationWelcome';
import { InteractiveRouteMap } from '@/components/destination/InteractiveRouteMap';
import { StationExperienceEngine } from '@/components/station/StationExperienceEngine';
import { StationTransitionOverlay } from '@/components/station/StationTransitionOverlay';
import { FlightSimulationOverlay } from '@/components/travel/FlightSimulationOverlay';
import { GuidedTourController } from '@/components/experience/GuidedTourController';
import { audioService } from '@/experience/audioService';
import { useExperienceStore } from '@/stores/experienceStore';
import { useGuidedTourStore } from '@/stores/guidedTourStore';

export interface DestinationRoomProps {
  destinationId: 'mexico' | 'peru';
  stationSlug: string | null;
  activeRoomId: RoomId;
  visitedRooms: string[];
  menuOpen: boolean;
  onMenuOpenChange: (open: boolean) => void;
  onNavigate: (path: string) => void;
}

interface PendingTransition {
  targetPath: string;
  targetName: string;
  kind: StationTransitionKind;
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
  const [replayFlightOpen, setReplayFlightOpen] = useState(false);
  const [pendingTransition, setPendingTransition] =
    useState<PendingTransition | null>(null);

  const reducedMotion = useExperienceStore((s) => s.reducedMotion);
  const startTour = useGuidedTourStore((s) => s.startTour);
  const timerRef = useRef<number | null>(null);

  const destination = getDestinationById(destinationId);
  const stations = getStationsByDestination(destinationId);
  const activeStation = stationSlug ? getStationBySlug(stationSlug) : undefined;

  useEffect(() => {
    setMapOpen(false);
    setReplayFlightOpen(false);
    if (!stationSlug) {
      audioService.stopNarration();
      audioService.setAmbientProfile(
        destinationId === 'peru' ? 'andean' : 'wind',
      );
      audioService.setDestinationMusic(destinationId);
    } else {
      audioService.setDestinationMusic(destinationId);
    }
  }, [destinationId, stationSlug]);

  useEffect(() => {
    return () => {
      if (timerRef.current !== null) {
        window.clearTimeout(timerRef.current);
      }
      audioService.stopAll();
    };
  }, []);

  const handleNavigateWithTransition = useCallback(
    (nextPath: string) => {
      // Interceptar solo desplazamientos hacia otra estación del destino cuando el movimiento no está reducido
      const match = nextPath.match(/^\/sala\/(mexico|peru)\/([a-z0-9-]+)$/);
      if (match && !reducedMotion && match[2] !== stationSlug) {
        const targetStation = getStationBySlug(match[2]!);
        if (targetStation) {
          const kind: StationTransitionKind =
            targetStation.arrivalTransition ?? 'road';
          audioService.stopNarration();
          audioService.playTransitionCue(kind);
          setMapOpen(false);
          setPendingTransition({
            targetPath: nextPath,
            targetName: targetStation.name,
            kind,
          });
          if (timerRef.current !== null) {
            window.clearTimeout(timerRef.current);
          }
          const duration = kind === 'train' ? 2400 : 950;
          timerRef.current = window.setTimeout(() => {
            timerRef.current = null;
            setPendingTransition(null);
            onNavigate(nextPath);
          }, duration);
          return;
        }
      }
      onNavigate(nextPath);
    },
    [onNavigate, reducedMotion, stationSlug],
  );

  const handleSkipTransition = useCallback(() => {
    if (!pendingTransition) return;
    if (timerRef.current !== null) {
      window.clearTimeout(timerRef.current);
      timerRef.current = null;
    }
    const target = pendingTransition.targetPath;
    setPendingTransition(null);
    onNavigate(target);
  }, [pendingTransition, onNavigate]);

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
          onNavigate={handleNavigateWithTransition}
          onOpenMap={() => setMapOpen(true)}
        />
      ) : (
        <DestinationWelcome
          destination={destination}
          stations={stations}
          activeRoomId={activeRoomId}
          visitedRooms={visitedRooms}
          menuOpen={menuOpen}
          onMenuOpenChange={onMenuOpenChange}
          onNavigate={handleNavigateWithTransition}
          onOpenMap={() => setMapOpen(true)}
          onReplayFlight={() => setReplayFlightOpen(true)}
          onStartGuidedTour={(projectionMode = false) => {
            const firstStop = startTour(destinationId, projectionMode);
            handleNavigateWithTransition(firstStop.path);
          }}
        />
      )}

      <InteractiveRouteMap
        open={mapOpen}
        destination={destination}
        stations={stations}
        activeStationSlug={stationSlug}
        onClose={() => setMapOpen(false)}
        onSelectStation={(slug) =>
          handleNavigateWithTransition(`/sala/${destinationId}/${slug}`)
        }
        onReturnToEarth={() => onNavigate('/')}
      />

      {replayFlightOpen && (
        <FlightSimulationOverlay
          destinationId={destinationId}
          reducedMotion={reducedMotion}
          onComplete={() => setReplayFlightOpen(false)}
        />
      )}

      <StationTransitionOverlay
        active={Boolean(pendingTransition)}
        kind={pendingTransition?.kind ?? 'road'}
        destinationTitle={destination.title}
        targetStationName={pendingTransition?.targetName ?? ''}
        onSkip={handleSkipTransition}
      />

      <GuidedTourController
        onNavigate={handleNavigateWithTransition}
        suspendAutoAdvance={
          mapOpen || replayFlightOpen || Boolean(pendingTransition)
        }
      />
    </>
  );
}
