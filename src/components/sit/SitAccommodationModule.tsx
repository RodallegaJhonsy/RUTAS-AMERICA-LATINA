import { useMemo, useState, type ReactElement } from 'react';
import { BedDouble, Building2, CheckCircle2, Users } from 'lucide-react';
import { isRoomBlockingStatus } from '@/services/sit';
import { useSitStore } from '@/stores/sitStore';
import { formatPercent } from './formatters';

export function SitAccommodationModule(): ReactElement {
  const snapshot = useSitStore((s) => s.snapshot);
  const getOccupancySummary = useSitStore((s) => s.getOccupancySummary);

  const [selectedRoomId, setSelectedRoomId] = useState<string>(
    snapshot.rooms[0]?.id ?? '',
  );

  const occupancy = useMemo(
    () => getOccupancySummary(),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [snapshot],
  );

  const hotelMap = useMemo(
    () => new Map(snapshot.hotels.map((h) => [h.id, h])),
    [snapshot.hotels],
  );

  const activeReservationByRoom = useMemo(() => {
    const map = new Map<string, (typeof snapshot.reservations)[number]>();
    for (const res of snapshot.reservations) {
      if (!isRoomBlockingStatus(res.status)) continue;
      for (const roomId of res.assignedRoomIds) {
        map.set(roomId, res);
      }
    }
    return map;
  }, [snapshot.reservations]);

  const selectedRoom =
    snapshot.rooms.find((r) => r.id === selectedRoomId) ?? snapshot.rooms[0];
  const selectedHotel = selectedRoom ? hotelMap.get(selectedRoom.hotelId) : undefined;
  const selectedReservation = selectedRoom
    ? activeReservationByRoom.get(selectedRoom.id)
    : undefined;
  const selectedPassengers = useMemo(() => {
    if (!selectedReservation) return [];
    return snapshot.passengers.filter(
      (p) => p.reservationId === selectedReservation.id,
    );
  }, [snapshot.passengers, selectedReservation]);

  return (
    <div className="space-y-6">
      {/* Resumen superior por destino */}
      <div className="grid gap-4 md:grid-cols-2">
        {occupancy.byDestination.map((dest) => {
          const destRooms = snapshot.rooms.filter(
            (r) => r.destinationId === dest.destinationId,
          );
          const hotel = snapshot.hotels.find(
            (h) => h.destinationId === dest.destinationId,
          );

          return (
            <section
              key={dest.destinationId}
              className="space-y-4 rounded-[4px] border border-[#D9B77D]/20 bg-[#0B1C2C]/85 p-5"
            >
              <div className="flex items-start justify-between gap-2">
                <div>
                  <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#D9B77D]">
                    {dest.countryCode === 'MX' ? 'México' : 'Perú'} ·{' '}
                    {formatPercent(dest.occupancyRatePercent)} ocupación
                  </p>
                  <h3 className="font-display text-base font-semibold text-[#F5F0E6]">
                    {hotel?.name ?? dest.destinationName}
                  </h3>
                </div>
                <span className="rounded-[2px] border border-[#D9B77D]/30 bg-[#050E17] px-2 py-0.5 text-xs text-[#E7CCA0]">
                  {dest.occupiedRooms}/{dest.totalRooms} ocupadas
                </span>
              </div>

              <div className="grid grid-cols-2 gap-3">
                {destRooms.map((room) => {
                  const blockingRes = activeReservationByRoom.get(room.id);
                  const isOccupied = Boolean(blockingRes);
                  const isSelected = selectedRoom?.id === room.id;

                  return (
                    <button
                      key={room.id}
                      type="button"
                      onClick={() => setSelectedRoomId(room.id)}
                      aria-pressed={isSelected}
                      className={`flex flex-col gap-1.5 rounded-[4px] border p-3.5 text-left transition-all cursor-pointer ${
                        isSelected
                          ? 'border-[#D9B77D] bg-[#142C44] ring-1 ring-[#D9B77D]/40'
                          : isOccupied
                            ? 'border-[#D48C54]/40 bg-[#1B222C]/90 hover:border-[#D9B77D]/60'
                            : 'border-[#48B882]/40 bg-[#0A2226]/75 hover:border-[#48B882]'
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <span className="font-mono text-xs font-semibold text-[#F5F0E6]">
                          {room.id}
                        </span>
                        <BedDouble
                          className={`h-4 w-4 ${
                            isOccupied ? 'text-[#E2B15B]' : 'text-[#48B882]'
                          }`}
                          aria-hidden="true"
                        />
                      </div>
                      <span
                        className={`text-[11px] font-semibold uppercase tracking-[0.1em] ${
                          isOccupied ? 'text-[#F1CA7E]' : 'text-[#7AE0AE]'
                        }`}
                      >
                        {isOccupied
                          ? `Ocupada (${blockingRes?.code})`
                          : 'Disponible'}
                      </span>
                      <span className="text-[11px] text-[#C8C1B4]">
                        {room.roomType} · Cap. {room.capacity} pax
                      </span>
                    </button>
                  );
                })}
              </div>
            </section>
          );
        })}
      </div>

      {/* Inspector de habitación seleccionada */}
      {selectedRoom && (
        <section className="rounded-[4px] border border-[#D9B77D]/25 bg-[#0B1C2C]/90 p-5">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#D9B77D]/15 pb-3">
            <div className="flex items-center gap-2">
              <Building2 className="h-4 w-4 text-[#D9B77D]" aria-hidden="true" />
              <h3 className="font-display text-base font-semibold text-[#F5F0E6]">
                Detalle de unidad habitacional: {selectedRoom.id} ({selectedRoom.code})
              </h3>
            </div>
            <span
              className={`inline-flex items-center gap-1.5 rounded-[2px] border px-2.5 py-0.5 text-[11px] font-semibold uppercase ${
                selectedReservation
                  ? 'border-[#E2B15B]/45 bg-[#E2B15B]/15 text-[#F1CA7E]'
                  : 'border-[#48B882]/45 bg-[#48B882]/15 text-[#7AE0AE]'
              }`}
            >
              <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
              {selectedReservation ? 'Ocupada' : 'Disponible'}
            </span>
          </div>

          <dl className="mt-4 grid gap-4 text-xs sm:grid-cols-2 lg:grid-cols-4">
            <div>
              <dt className="text-[#C8C1B4]">Hotel simulado</dt>
              <dd className="mt-0.5 font-semibold text-[#F5F0E6]">
                {selectedHotel?.name ?? selectedRoom.hotelId}
              </dd>
            </div>
            <div>
              <dt className="text-[#C8C1B4]">Tipo y capacidad</dt>
              <dd className="mt-0.5 font-semibold text-[#F5F0E6]">
                Habitación {selectedRoom.roomType} · Máx. {selectedRoom.capacity} pax
              </dd>
            </div>
            <div>
              <dt className="text-[#C8C1B4]">Reserva asociada</dt>
              <dd className="mt-0.5 font-mono text-[#E7CCA0]">
                {selectedReservation
                  ? `${selectedReservation.code} (${selectedReservation.status})`
                  : 'Sin reserva activa'}
              </dd>
            </div>
            <div>
              <dt className="text-[#C8C1B4]">Periodo</dt>
              <dd className="mt-0.5 text-[#F5F0E6]">
                {selectedReservation
                  ? selectedReservation.periodLabel
                  : 'Libre para nueva asignación'}
              </dd>
            </div>
          </dl>

          {selectedPassengers.length > 0 && (
            <div className="mt-4 rounded-[3px] border border-[#D9B77D]/15 bg-[#050E17]/75 p-3 text-xs">
              <p className="inline-flex items-center gap-1.5 font-semibold text-[#D9B77D]">
                <Users className="h-3.5 w-3.5" aria-hidden="true" />
                Pasajeros asignados ({selectedPassengers.length})
              </p>
              <p className="mt-1 text-[#C8C1B4]">
                {selectedPassengers.map((p) => p.displayLabel).join(' · ')}
              </p>
            </div>
          )}
        </section>
      )}
    </div>
  );
}
