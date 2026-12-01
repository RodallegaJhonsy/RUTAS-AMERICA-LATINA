import { useMemo, useState, type ReactElement } from 'react';
import { AlertTriangle, CheckCircle2, Star, ThumbsUp } from 'lucide-react';
import type { RecommendationChoice } from '@/types/sit';
import { useSitStore } from '@/stores/sitStore';
import { formatPercent, formatScore } from './formatters';

interface StarScaleProps {
  label: string;
  value: number;
  onChange: (next: number) => void;
}

function StarScale({ label, value, onChange }: StarScaleProps): ReactElement {
  return (
    <div className="flex flex-wrap items-center justify-between gap-2 rounded-[3px] border border-[#D9B77D]/15 bg-[#050E17]/75 px-3 py-2.5">
      <span className="text-xs text-[#F5F0E6]">{label}</span>
      <div className="flex items-center gap-1" role="radiogroup" aria-label={label}>
        {[1, 2, 3, 4, 5].map((score) => (
          <button
            key={score}
            type="button"
            role="radio"
            aria-checked={value === score}
            aria-label={`${score} de 5`}
            onClick={() => onChange(score)}
            className={`inline-flex h-7 w-7 items-center justify-center rounded-[2px] border text-xs transition-colors cursor-pointer ${
              score <= value
                ? 'border-[#D9B77D] bg-[#D9B77D]/20 text-[#E7CCA0]'
                : 'border-[#D9B77D]/20 bg-[#081522] text-[#C8C1B4]/50 hover:border-[#D9B77D]/50'
            }`}
          >
            <Star
              className="h-3.5 w-3.5"
              fill={score <= value ? 'currentColor' : 'none'}
              aria-hidden="true"
            />
          </button>
        ))}
      </div>
    </div>
  );
}

export function SitSurveysModule(): ReactElement {
  const snapshot = useSitStore((s) => s.snapshot);
  const getSurveySummary = useSitStore((s) => s.getSurveySummary);
  const createSurvey = useSitStore((s) => s.createSurvey);

  const [destinationId, setDestinationId] = useState<string>('DEST-MX');
  const [q1, setQ1] = useState<number>(5);
  const [q2, setQ2] = useState<number>(5);
  const [q3, setQ3] = useState<number>(5);
  const [q4, setQ4] = useState<number>(5);
  const [overall, setOverall] = useState<number>(5);
  const [recommend, setRecommend] = useState<RecommendationChoice>('SI');
  const [comment, setComment] = useState<string>('');
  const [submitting, setSubmitting] = useState<boolean>(false);
  const [feedback, setFeedback] = useState<{ type: 'ok' | 'error'; text: string } | null>(null);

  const summary = useMemo(
    () => getSurveySummary(),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [snapshot],
  );

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (submitting) return;
    setSubmitting(true);
    setFeedback(null);

    const pkgId =
      destinationId === 'DEST-MX'
        ? 'MX-MAGICO'
        : destinationId === 'DEST-PE'
          ? 'PE-ANCESTRAL'
          : null;

    const res = createSurvey({
      destinationId: destinationId === 'GENERAL' ? null : destinationId,
      packageId: pkgId,
      q1Information: q1,
      q2BookingProcess: q2,
      q3CustomerService: q3,
      q4Itinerary: q4,
      overallSatisfaction: overall,
      wouldRecommend: recommend,
      improvementComment: comment.trim() || null,
      origin: 'VISITOR',
    });

    setSubmitting(false);

    if (!res.ok) {
      setFeedback({ type: 'error', text: res.message });
      return;
    }

    setComment('');
    setFeedback({
      type: 'ok',
      text: `Encuesta ${res.data.code} registrada. Los indicadores de satisfacción y recomendación se actualizaron automáticamente.`,
    });
  };

  return (
    <div className="space-y-6">
      {/* Indicadores en vivo de encuestas */}
      <div className="grid gap-4 sm:grid-cols-4">
        <div className="rounded-[4px] border border-[#D9B77D]/20 bg-[#0B1C2C]/85 p-4">
          <p className="text-[10px] uppercase tracking-[0.14em] text-[#C8C1B4]">
            Satisfacción promedio
          </p>
          <p className="mt-1 font-display text-2xl font-semibold text-[#E7CCA0]">
            {formatScore(summary.averageSatisfaction)}
          </p>
        </div>
        <div className="rounded-[4px] border border-[#D9B77D]/20 bg-[#0B1C2C]/85 p-4">
          <p className="text-[10px] uppercase tracking-[0.14em] text-[#C8C1B4]">
            Índice de satisfacción
          </p>
          <p className="mt-1 font-display text-2xl font-semibold text-[#F5F0E6]">
            {formatPercent(summary.satisfactionIndexPercent)}
          </p>
        </div>
        <div className="rounded-[4px] border border-[#48B882]/30 bg-[#0B1C2C]/85 p-4">
          <p className="text-[10px] uppercase tracking-[0.14em] text-[#C8C1B4]">
            Tasa de recomendación
          </p>
          <p className="mt-1 font-display text-2xl font-semibold text-[#7AE0AE]">
            {formatPercent(summary.recommendationRatePercent)}
          </p>
        </div>
        <div className="rounded-[4px] border border-[#D9B77D]/20 bg-[#0B1C2C]/85 p-4">
          <p className="text-[10px] uppercase tracking-[0.14em] text-[#C8C1B4]">
            Encuestas registradas
          </p>
          <p className="mt-1 font-display text-2xl font-semibold text-[#F5F0E6]">
            {summary.totalResponses}{' '}
            <span className="text-xs font-normal text-[#C8C1B4]">
              ({summary.seedResponses} base · {summary.visitorResponses} nuevas)
            </span>
          </p>
        </div>
      </div>

      {/* Formulario interactivo */}
      <form
        onSubmit={handleSubmit}
        className="space-y-4 rounded-[4px] border border-[#D9B77D]/25 bg-[#0B1C2C]/90 p-5"
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#D9B77D]">
              Instrumento de evaluación del estudio académico
            </p>
            <h3 className="font-display text-base font-semibold text-[#F5F0E6]">
              Registrar nueva encuesta de satisfacción (anónima)
            </h3>
          </div>
          <select
            aria-label="Destino evaluado"
            value={destinationId}
            onChange={(e) => setDestinationId(e.target.value)}
            className="rounded-[3px] border border-[#D9B77D]/30 bg-[#050E17] px-3 py-1.5 text-xs text-[#F5F0E6]"
          >
            <option value="DEST-MX">México Mágico</option>
            <option value="DEST-PE">Perú Ancestral</option>
            <option value="GENERAL">Evaluación general de la agencia</option>
          </select>
        </div>

        <div className="grid gap-2.5 md:grid-cols-2">
          <StarScale
            label="1. Claridad de la información del paquete"
            value={q1}
            onChange={setQ1}
          />
          <StarScale
            label="2. Facilidad del proceso de cotización y reserva"
            value={q2}
            onChange={setQ2}
          />
          <StarScale
            label="3. Atención y acompañamiento simulado"
            value={q3}
            onChange={setQ3}
          />
          <StarScale
            label="4. Calidad del itinerario propuesto"
            value={q4}
            onChange={setQ4}
          />
        </div>

        <StarScale
          label="5. Satisfacción general con la experiencia (obligatorio, escala 1 a 5)"
          value={overall}
          onChange={setOverall}
        />

        <div className="flex flex-wrap items-center justify-between gap-3 rounded-[3px] border border-[#D9B77D]/15 bg-[#050E17]/75 px-3 py-2.5">
          <span className="inline-flex items-center gap-1.5 text-xs text-[#F5F0E6]">
            <ThumbsUp className="h-3.5 w-3.5 text-[#D9B77D]" aria-hidden="true" />
            ¿Recomendaría Rutas de América Latina?
          </span>
          <div className="inline-flex gap-2">
            {(['SI', 'NO'] as const).map((choice) => (
              <button
                key={choice}
                type="button"
                onClick={() => setRecommend(choice)}
                aria-pressed={recommend === choice}
                className={`rounded-[3px] border px-4 py-1 text-xs font-semibold transition-colors cursor-pointer ${
                  recommend === choice
                    ? choice === 'SI'
                      ? 'border-[#48B882] bg-[#48B882]/20 text-[#7AE0AE]'
                      : 'border-[#E57373] bg-[#E57373]/20 text-[#F29D9D]'
                    : 'border-[#D9B77D]/20 bg-[#081522] text-[#C8C1B4]'
                }`}
              >
                {choice === 'SI' ? 'Sí' : 'No'}
              </button>
            ))}
          </div>
        </div>

        <textarea
          rows={2}
          maxLength={600}
          placeholder="Comentario o sugerencia de mejora (opcional, sin datos personales reales)"
          value={comment}
          onChange={(e) => setComment(e.target.value)}
          className="w-full rounded-[3px] border border-[#D9B77D]/25 bg-[#050E17] p-3 text-xs text-[#F5F0E6] placeholder:text-[#C8C1B4]/50"
        />

        {feedback && (
          <div
            role="alert"
            className={`flex items-center gap-2 rounded-[3px] border px-3 py-2 text-xs ${
              feedback.type === 'ok'
                ? 'border-[#48B882]/45 bg-[#48B882]/12 text-[#7AE0AE]'
                : 'border-[#E57373]/45 bg-[#E57373]/12 text-[#F29D9D]'
            }`}
          >
            {feedback.type === 'ok' ? (
              <CheckCircle2 className="h-4 w-4 shrink-0" aria-hidden="true" />
            ) : (
              <AlertTriangle className="h-4 w-4 shrink-0" aria-hidden="true" />
            )}
            <span>{feedback.text}</span>
          </div>
        )}

        <div className="flex justify-end">
          <button
            type="submit"
            disabled={submitting}
            className="rounded-[3px] bg-[#D9B77D] px-5 py-2 text-xs font-semibold text-[#081522] hover:bg-[#E7CCA0] disabled:opacity-50 cursor-pointer"
          >
            Registrar encuesta en el SIT
          </button>
        </div>
      </form>

      {/* Historial */}
      <section className="rounded-[4px] border border-[#D9B77D]/20 bg-[#0B1C2C]/85 p-5">
        <h3 className="font-display text-sm font-semibold text-[#F5F0E6]">
          Registros de encuestas ({snapshot.surveys.length})
        </h3>
        <p className="mt-1 text-[11px] text-[#C8C1B4]">
          Los 10 registros semilla (C-01 a C-10) conservan únicamente las calificaciones
          generales y recomendación del estudio original sin inventar respuestas Q1–Q4.
        </p>
        <div className="mt-3 overflow-x-auto">
          <table className="w-full min-w-[540px] text-left text-xs">
            <thead className="border-b border-[#D9B77D]/20 text-[10px] uppercase tracking-[0.12em] text-[#C8C1B4]">
              <tr>
                <th className="py-2 pr-3">Código</th>
                <th className="py-2 pr-3">Origen</th>
                <th className="py-2 pr-3">Satisfacción</th>
                <th className="py-2 pr-3">Recomienda</th>
                <th className="py-2">Comentario</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#D9B77D]/10">
              {snapshot.surveys.map((s) => (
                <tr key={s.id}>
                  <td className="py-2 pr-3 font-mono text-[#D9B77D]">{s.code}</td>
                  <td className="py-2 pr-3 text-[#C8C1B4]">{s.origin}</td>
                  <td className="py-2 pr-3 font-semibold text-[#F5F0E6]">
                    {s.overallSatisfaction} / 5
                  </td>
                  <td className="py-2 pr-3">
                    <span
                      className={
                        s.wouldRecommend === 'SI'
                          ? 'font-semibold text-[#7AE0AE]'
                          : 'font-semibold text-[#F29D9D]'
                      }
                    >
                      {s.wouldRecommend}
                    </span>
                  </td>
                  <td className="py-2 text-[#C8C1B4]">
                    {s.improvementComment ?? '—'}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
