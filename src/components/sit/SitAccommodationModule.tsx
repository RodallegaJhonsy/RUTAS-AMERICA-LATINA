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
      <div className="grid gap-5 md:grid-cols-2">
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
              className="space-y-4 rounded-xl border border-[#E2E8F0] bg-white p-5 shadow-xs"
            >
              <div className="flex items-start justify-between gap-2">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wide text-[#059669]">
                    {dest.countryCode === 'MX' ? 'México' : 'Perú'} ·{' '}
                    {formatPercent(dest.occupancyRatePercent)} ocupación
                  </p>
                  <h2 className="mt-0.5 text-base font-bold text-[#0F172A]">
                    {hotel?.name ?? dest.destinationName}
                  </h2>
                </div>
                <span className="rounded-full bg-[#F1F5F9] px-2.5 py-0.5 text-xs font-semibold text-[#334155]">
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
                      className={`flex flex-col gap-1.5 rounded-xl border p-3.5 text-left transition-all cursor-pointer ${
                        isSelected
                          ? 'border-[#059669] bg-emerald-50/40 ring-2 ring-[#059669]/20'
                          : isOccupied
                            ? 'border-amber-200 bg-amber-50/40 hover:border-amber-300'
                            : 'border-emerald-200 bg-emerald-50/40 hover:border-emerald-400'
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <span className="font-mono text-xs font-bold text-[#0F172A]">
                          {room.id}
                        </span>
                        <BedDouble
                          className={`h-4 w-4 ${
                            isOccupied ? 'text-[#D97706]' : 'text-[#16A34A]'
                          }`}
                          aria-hidden="true"
                        />
                      </div>
                      <span
                        className={`text-xs font-semibold ${
                          isOccupied ? 'text-amber-700' : 'text-emerald-700'
                        }`}
                      >
                        {isOccupied
                          ? `Ocupada (${blockingRes?.code})`
                          : 'Disponible'}
                      </span>
                      <span className="text-[11px] text-[#64748B]">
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
        <section className="rounded-xl border border-[#E2E8F0] bg-white p-5 shadow-xs">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#E2E8F0] pb-3.5">
            <div className="flex items-center gap-2">
              <Building2 className="h-4 w-4 text-[#059669]" aria-hidden="true" />
              <h3 className="text-base font-bold text-[#0F172A]">
                Detalle de habitación: {selectedRoom.id} ({selectedRoom.code})
              </h3>
            </div>
            <span
              className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-0.5 text-xs font-semibold ${
                selectedReservation
                  ? 'border-amber-200 bg-amber-50 text-amber-700'
                  : 'border-emerald-200 bg-emerald-50 text-emerald-700'
              }`}
            >
              <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
              {selectedReservation ? 'Ocupada' : 'Disponible'}
            </span>
          </div>

          <dl className="mt-4 grid gap-4 text-xs sm:grid-cols-2 lg:grid-cols-4">
            <div>
              <dt className="text-[#64748B]">Hotel simulado</dt>
              <dd className="mt-0.5 font-semibold text-[#0F172A]">
                {selectedHotel?.name ?? selectedRoom.hotelId}
              </dd>
            </div>
            <div>
              <dt className="text-[#64748B]">Tipo y capacidad</dt>
              <dd className="mt-0.5 font-semibold text-[#0F172A]">
                Habitación {selectedRoom.roomType} · Máx. {selectedRoom.capacity} pax
              </dd>
            </div>
            <div>
              <dt className="text-[#64748B]">Reserva asociada</dt>
              <dd className="mt-0.5 font-mono font-semibold text-[#059669]">
                {selectedReservation
                  ? `${selectedReservation.code} (${selectedReservation.status})`
                  : 'Sin reserva activa'}
              </dd>
            </div>
            <div>
              <dt className="text-[#64748B]">Periodo</dt>
              <dd className="mt-0.5 text-[#0F172A]">
                {selectedReservation
                  ? selectedReservation.periodLabel
                  : 'Libre para nueva asignación'}
              </dd>
            </div>
          </dl>

          {selectedPassengers.length > 0 && (
            <div className="mt-4 rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-3.5 text-xs">
              <p className="inline-flex items-center gap-1.5 font-semibold text-[#064E3B]">
                <Users className="h-3.5 w-3.5 text-[#059669]" aria-hidden="true" />
                Pasajeros asignados ({selectedPassengers.length})
              </p>
              <p className="mt-1 text-[#475569]">
                {selectedPassengers.map((p) => p.displayLabel).join(' · ')}
              </p>
            </div>
          )}
        </section>
      )}
    </div>
  );
}
