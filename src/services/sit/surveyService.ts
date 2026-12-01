import { CreateSurveyInputSchema } from '@/schemas/sit';
import type {
  CreateSurveyInput,
  DestinationSurveySummary,
  ServiceResult,
  SitStateSnapshot,
  SurveyResponse,
  SurveySummary,
} from '@/types/sit';

function roundTwo(value: number): number {
  return Math.round(value * 100) / 100;
}

function averageNonNull(values: Array<number | null>): number | null {
  const valid = values.filter((v): v is number => v !== null);
  if (valid.length === 0) return null;
  const sum = valid.reduce((acc, v) => acc + v, 0);
  return roundTwo(sum / valid.length);
}

function getNextSurveyCode(surveys: SurveyResponse[]): string {
  let max = 0;
  for (const s of surveys) {
    if (!s.code.startsWith('C-')) continue;
    const num = Number.parseInt(s.code.slice(2), 10);
    if (Number.isFinite(num) && num > max) max = num;
  }
  return `C-${String(max + 1).padStart(2, '0')}`;
}

export function listSurveys(
  state: SitStateSnapshot,
  destinationId?: string,
): SurveyResponse[] {
  if (!destinationId) return [...state.surveys];
  return state.surveys.filter((s) => s.destinationId === destinationId);
}

export function createSurvey(
  state: SitStateSnapshot,
  input: CreateSurveyInput,
): ServiceResult<{ state: SitStateSnapshot; survey: SurveyResponse }> {
  const parsed = CreateSurveyInputSchema.safeParse(input);
  if (!parsed.success) {
    const firstIssue = parsed.error.issues[0];
    return {
      ok: false,
      code: 'VALIDATION_ERROR',
      message: firstIssue?.message ?? 'Datos de encuesta inválidos.',
    };
  }

  const data = parsed.data;

  if (
    data.destinationId &&
    !state.destinations.some((d) => d.id === data.destinationId)
  ) {
    return {
      ok: false,
      code: 'NOT_FOUND',
      message: `El destino "${data.destinationId}" no existe.`,
    };
  }

  if (data.packageId && !state.packages.some((p) => p.id === data.packageId)) {
    return {
      ok: false,
      code: 'NOT_FOUND',
      message: `El paquete "${data.packageId}" no existe.`,
    };
  }

  if (
    data.reservationId &&
    !state.reservations.some((r) => r.id === data.reservationId)
  ) {
    return {
      ok: false,
      code: 'NOT_FOUND',
      message: `La reserva "${data.reservationId}" no existe.`,
    };
  }

  const code = getNextSurveyCode(state.surveys);
  const now = new Date().toISOString();

  const survey: SurveyResponse = {
    id: `SURV-${code}`,
    code,
    destinationId: data.destinationId ?? null,
    packageId: data.packageId ?? null,
    reservationId: data.reservationId ?? null,
    respondentLabel: data.respondentLabel?.trim() || `Encuestado simulado ${code}`,
    q1Information: data.q1Information ?? null,
    q2BookingProcess: data.q2BookingProcess ?? null,
    q3CustomerService: data.q3CustomerService ?? null,
    q4Itinerary: data.q4Itinerary ?? null,
    overallSatisfaction: data.overallSatisfaction,
    wouldRecommend: data.wouldRecommend,
    improvementComment: data.improvementComment?.trim() || null,
    origin: data.origin ?? 'VISITOR',
    isAcademicSimulation: true,
    createdAt: now,
  };

  return {
    ok: true,
    data: {
      survey,
      state: {
        ...state,
        updatedAt: now,
        surveys: [...state.surveys, survey],
      },
    },
  };
}

export function getSurveySummary(state: SitStateSnapshot): SurveySummary {
  const totalResponses = state.surveys.length;
  const seedResponses = state.surveys.filter((s) => s.origin === 'SEED').length;
  const visitorResponses = state.surveys.filter((s) => s.origin !== 'SEED').length;

  const scoreSum = state.surveys.reduce((sum, s) => sum + s.overallSatisfaction, 0);
  const averageSatisfaction =
    totalResponses > 0 ? roundTwo(scoreSum / totalResponses) : 0;
  const satisfactionIndexPercent =
    totalResponses > 0 ? roundTwo((scoreSum / (totalResponses * 5)) * 100) : 0;

  const recommendationCount = state.surveys.filter(
    (s) => s.wouldRecommend === 'SI',
  ).length;
  const maybeRecommendationCount = state.surveys.filter(
    (s) => s.wouldRecommend === 'TAL_VEZ',
  ).length;
  const noRecommendationCount = state.surveys.filter(
    (s) => s.wouldRecommend === 'NO',
  ).length;
  // «Tal vez» no se contabiliza como «Sí» en la tasa de recomendación afirmativa
  const recommendationRatePercent =
    totalResponses > 0 ? roundTwo((recommendationCount / totalResponses) * 100) : 0;

  const byDestination: DestinationSurveySummary[] = state.destinations.map((dest) => {
    const matching = state.surveys.filter((s) => s.destinationId === dest.id);
    const count = matching.length;
    if (count === 0) {
      return {
        destinationId: dest.id,
        countryCode: dest.code,
        destinationName: dest.name,
        responseCount: 0,
        averageSatisfaction: null,
        satisfactionIndexPercent: null,
        recommendationCount: 0,
        recommendationRatePercent: null,
      };
    }

    const destSum = matching.reduce((sum, s) => sum + s.overallSatisfaction, 0);
    const destRecs = matching.filter((s) => s.wouldRecommend === 'SI').length;

    return {
      destinationId: dest.id,
      countryCode: dest.code,
      destinationName: dest.name,
      responseCount: count,
      averageSatisfaction: roundTwo(destSum / count),
      satisfactionIndexPercent: roundTwo((destSum / (count * 5)) * 100),
      recommendationCount: destRecs,
      recommendationRatePercent: roundTwo((destRecs / count) * 100),
    };
  });

  return {
    totalResponses,
    seedResponses,
    visitorResponses,
    averageSatisfaction,
    satisfactionIndexPercent,
    recommendationCount,
    maybeRecommendationCount,
    noRecommendationCount,
    recommendationRatePercent,
    detailedAverages: {
      q1Information: averageNonNull(state.surveys.map((s) => s.q1Information)),
      q2BookingProcess: averageNonNull(state.surveys.map((s) => s.q2BookingProcess)),
      q3CustomerService: averageNonNull(state.surveys.map((s) => s.q3CustomerService)),
      q4Itinerary: averageNonNull(state.surveys.map((s) => s.q4Itinerary)),
    },
    byDestination,
  };
}
