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
    <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] px-3.5 py-2.5">
      <span className="text-xs font-medium text-[#0F172A]">{label}</span>
      <div className="flex items-center gap-1" role="radiogroup" aria-label={label}>
        {[1, 2, 3, 4, 5].map((score) => (
          <button
            key={score}
            type="button"
            role="radio"
            aria-checked={value === score}
            aria-label={`${score} de 5`}
            onClick={() => onChange(score)}
            className={`inline-flex h-8 w-8 items-center justify-center rounded-lg border text-xs transition-colors cursor-pointer ${
              score <= value
                ? 'border-emerald-300 bg-emerald-50 text-[#059669]'
                : 'border-[#E2E8F0] bg-white text-[#CBD5E1] hover:border-emerald-200 hover:text-[#059669]'
            }`}
          >
            <Star
              className="h-4 w-4"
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

  const handleSubmit = (e: { preventDefault: () => void }) => {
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
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-xl border border-[#E2E8F0] bg-white p-4 shadow-xs">
          <p className="text-xs font-medium text-[#64748B]">Satisfacción promedio</p>
          <p className="mt-1 text-2xl font-bold text-[#059669]">
            {formatScore(summary.averageSatisfaction)}
          </p>
        </div>
        <div className="rounded-xl border border-[#E2E8F0] bg-white p-4 shadow-xs">
          <p className="text-xs font-medium text-[#64748B]">Índice de satisfacción</p>
          <p className="mt-1 text-2xl font-bold text-[#0F172A]">
            {formatPercent(summary.satisfactionIndexPercent)}
          </p>
        </div>
        <div className="rounded-xl border border-emerald-200 bg-emerald-50/50 p-4 shadow-xs">
          <p className="text-xs font-medium text-[#064E3B]">Tasa de recomendación</p>
          <p className="mt-1 text-2xl font-bold text-[#16A34A]">
            {formatPercent(summary.recommendationRatePercent)}
          </p>
        </div>
        <div className="rounded-xl border border-[#E2E8F0] bg-white p-4 shadow-xs">
          <p className="text-xs font-medium text-[#64748B]">Encuestas registradas</p>
          <p className="mt-1 text-2xl font-bold text-[#0F172A]">
            {summary.totalResponses}{' '}
            <span className="text-xs font-normal text-[#64748B]">
              ({summary.seedResponses} base · {summary.visitorResponses} nuevas)
            </span>
          </p>
        </div>
      </div>

      <form
        onSubmit={handleSubmit}
        className="space-y-4 rounded-xl border border-[#E2E8F0] bg-white p-5 shadow-xs"
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wide text-[#059669]">
              Instrumento de evaluación del estudio académico
            </p>
            <h2 className="mt-0.5 text-base font-bold text-[#0F172A]">
              Registrar nueva encuesta de satisfacción (anónima)
            </h2>
          </div>
          <select
            aria-label="Destino evaluado"
            value={destinationId}
            onChange={(e) => setDestinationId(e.target.value)}
            className="rounded-lg border border-[#E2E8F0] bg-white px-3 py-2 text-xs font-medium text-[#0F172A]"
          >
            <option value="DEST-MX">México Mágico</option>
            <option value="DEST-PE">Perú Ancestral</option>
            <option value="GENERAL">Evaluación general de la agencia</option>
          </select>
        </div>

        <div className="grid gap-3 md:grid-cols-2">
          <StarScale
            label="1. ¿Cómo califica la información recibida antes del viaje? (1 Muy mala · 5 Excelente)"
            value={q1}
            onChange={setQ1}
          />
          <StarScale
            label="2. ¿Cómo califica la atención del personal? (1 Muy mala · 5 Excelente)"
            value={q2}
            onChange={setQ2}
          />
          <StarScale
            label="3. ¿Qué tan clara fue la información sobre el precio y lo incluido? (1 Nada clara · 5 Muy clara)"
            value={q3}
            onChange={setQ3}
          />
          <StarScale
            label="4. ¿Cómo califica la organización del itinerario? (1 Muy mala · 5 Excelente)"
            value={q4}
            onChange={setQ4}
          />
        </div>

        <StarScale
          label="Valoración general de satisfacción (escala 1 a 5, usada en el índice global)"
          value={overall}
          onChange={setOverall}
        />

        <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] px-3.5 py-2.5">
          <div>
            <span className="inline-flex items-center gap-2 text-xs font-medium text-[#0F172A]">
              <ThumbsUp className="h-4 w-4 text-[#059669]" aria-hidden="true" />
              5. ¿Recomendaría la agencia?
            </span>
            <p className="mt-0.5 text-[11px] text-[#64748B]">
              «Tal vez» se registra por separado y no suma como «Sí» en la tasa afirmativa.
            </p>
          </div>
          <div className="inline-flex flex-wrap gap-2">
            {(
              [
                ['SI', 'Sí'],
                ['TAL_VEZ', 'Tal vez'],
                ['NO', 'No'],
              ] as const
            ).map(([choice, label]) => (
              <button
                key={choice}
                type="button"
                onClick={() => setRecommend(choice)}
                aria-pressed={recommend === choice}
                className={`rounded-lg border px-4 py-1.5 text-xs font-semibold transition-colors cursor-pointer ${
                  recommend === choice
                    ? choice === 'SI'
                      ? 'border-[#059669] bg-[#059669] text-white'
                      : choice === 'TAL_VEZ'
                        ? 'border-[#D97706] bg-[#D97706] text-white'
                        : 'border-[#DC2626] bg-[#DC2626] text-white'
                    : 'border-[#E2E8F0] bg-white text-[#475569] hover:bg-[#F1F5F9]'
                }`}
              >
                {label}
              </button>
            ))}
          </div>
        </div>

        <label className="block space-y-1.5 text-xs">
          <span className="font-medium text-[#0F172A]">
            6. ¿Qué aspecto debemos mejorar? (respuesta abierta, sin datos personales reales)
          </span>
          <textarea
            rows={2}
            maxLength={600}
            placeholder="Escribe una sugerencia de mejora operativa o informativa (opcional)…"
            value={comment}
            onChange={(e) => setComment(e.target.value)}
            className="w-full rounded-xl border border-[#E2E8F0] bg-white p-3 text-xs text-[#0F172A] placeholder:text-[#94A3B8]"
          />
        </label>

        {feedback && (
          <div
            role="alert"
            className={`flex items-center gap-2.5 rounded-xl border px-4 py-3 text-xs font-medium ${
              feedback.type === 'ok'
                ? 'border-emerald-200 bg-emerald-50 text-emerald-800'
                : 'border-red-200 bg-red-50 text-red-700'
            }`}
          >
            {feedback.type === 'ok' ? (
              <CheckCircle2 className="h-4 w-4 shrink-0 text-[#16A34A]" aria-hidden="true" />
            ) : (
              <AlertTriangle className="h-4 w-4 shrink-0 text-[#DC2626]" aria-hidden="true" />
            )}
            <span>{feedback.text}</span>
          </div>
        )}

        <div className="flex justify-end">
          <button
            type="submit"
            disabled={submitting}
            className="rounded-xl bg-[#059669] px-5 py-2.5 text-xs font-semibold text-white shadow-xs hover:bg-[#047857] disabled:opacity-50 cursor-pointer"
          >
            Registrar encuesta en el SIT
          </button>
        </div>
      </form>

      <section className="rounded-xl border border-[#E2E8F0] bg-white p-5 shadow-xs">
        <h3 className="text-sm font-bold text-[#0F172A]">
          Registros de encuestas ({snapshot.surveys.length})
        </h3>
        <p className="mt-1 text-xs text-[#64748B]">
          Los 10 registros semilla (C-01 a C-10) conservan únicamente las calificaciones
          generales y recomendación del estudio original sin inventar respuestas Q1–Q4.
        </p>
        <div className="mt-3 overflow-x-auto">
          <table className="w-full min-w-[540px] text-left text-xs">
            <thead className="border-b border-[#E2E8F0] text-[11px] font-semibold uppercase tracking-wide text-[#64748B]">
              <tr>
                <th className="py-2.5 pr-3">Código</th>
                <th className="py-2.5 pr-3">Origen</th>
                <th className="py-2.5 pr-3">Satisfacción</th>
                <th className="py-2.5 pr-3">Recomienda</th>
                <th className="py-2.5">Comentario</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E2E8F0]">
              {snapshot.surveys.map((s) => (
                <tr key={s.id} className="hover:bg-[#F8FAFC]">
                  <td className="py-2.5 pr-3 font-mono font-semibold text-[#059669]">
                    {s.code}
                  </td>
                  <td className="py-2.5 pr-3 text-[#64748B]">{s.origin}</td>
                  <td className="py-2.5 pr-3 font-semibold text-[#0F172A]">
                    {s.overallSatisfaction} / 5
                  </td>
                  <td className="py-2.5 pr-3">
                    <span
                      className={`inline-flex rounded-full px-2 py-0.5 text-[11px] font-semibold ${
                        s.wouldRecommend === 'SI'
                          ? 'bg-emerald-50 text-emerald-700'
                          : s.wouldRecommend === 'TAL_VEZ'
                            ? 'bg-amber-50 text-amber-700'
                            : 'bg-red-50 text-red-700'
                      }`}
                    >
                      {s.wouldRecommend === 'TAL_VEZ' ? 'Tal vez' : s.wouldRecommend}
                    </span>
                  </td>
                  <td className="py-2.5 text-[#475569]">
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
