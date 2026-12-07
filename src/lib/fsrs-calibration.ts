// FSRS-5 power-law memory stability math and Rogan-Gladen imperfect-verifier calibration.
// Pure zero-dependency client and shared quantitative utilities.

export const FSRS5_FACTOR = 19 / 81;
export const FSRS5_DECAY = -0.5;
export const MIN_STABILITY_DAYS = 0.01;
export const MAX_STABILITY_DAYS = 36500;
export const DEFAULT_TARGET_RETENTION = 0.9;
export const DEFAULT_MAX_INTERVAL_DAYS = 36500;

// Canonical 19-parameter FSRS-5 default weight vector (open-spaced-repetition v5).
export const DEFAULT_FSRS5_WEIGHTS: readonly number[] = Object.freeze([
  0.40255,
  1.18385,
  3.173,
  15.69105,
  7.1949,
  0.5345,
  1.4604,
  0.0046,
  1.54575,
  0.1192,
  1.01925,
  1.9395,
  0.11,
  0.29605,
  2.2698,
  0.2315,
  2.9898,
  0.51655,
  0.6621,
]);

export type FsrsRating = 1 | 2 | 3 | 4;

export interface FsrsMemoryState {
  stability: number;
  difficulty: number;
  reps: number;
  lapses: number;
}

export interface FsrsReviewUpdate extends FsrsMemoryState {
  retrievabilityBeforeReview: number;
  nextIntervalDays: number;
}

export interface RoganGladenInput {
  observedPositiveRate?: number;
  observedPositives?: number;
  evalSampleSize: number;
  sensitivity: number;
  specificity: number;
  positiveCalibrationCount?: number;
  negativeCalibrationCount?: number;
  confidenceLevel?: number;
}

export interface RoganGladenResult {
  identifiable: boolean;
  youdenJ: number;
  observedRate: number;
  unclampedEstimate: number | null;
  correctedPrevalence: number | null;
  standardError: number | null;
  confidenceInterval: [number, number] | null;
  truncatedAtBoundary: boolean;
}

const clamp = (value: number, min: number, max: number): number => Math.min(max, Math.max(min, value));

function assertValidRating(rating: number): asserts rating is FsrsRating {
  if (rating !== 1 && rating !== 2 && rating !== 3 && rating !== 4) {
    throw new RangeError(`FSRS rating must be 1, 2, 3 or 4, got ${String(rating)}`);
  }
}

function resolveWeights(weights?: readonly number[]): readonly number[] {
  if (!weights) return DEFAULT_FSRS5_WEIGHTS;
  if (weights.length !== 19 || weights.some((w) => !Number.isFinite(w))) {
    throw new RangeError('FSRS-5 weights must be a finite 19-element vector');
  }
  return weights;
}

/**
 * Exact FSRS-5 power-law forgetting curve:
 * R(t, S) = (1 + (19 / 81) * (t / S)) ^ (-0.5)
 * Satisfies R(0, S) = 1 and R(S, S) = 0.90 identically.
 */
export function fsrsRetrievability(elapsedDays: number, stability: number): number {
  if (!Number.isFinite(elapsedDays) || elapsedDays < 0) {
    throw new RangeError(`Elapsed days must be a non-negative finite number, got ${String(elapsedDays)}`);
  }
  if (!Number.isFinite(stability) || stability <= 0) {
    throw new RangeError(`Stability must be a positive finite number, got ${String(stability)}`);
  }
  if (elapsedDays === 0) return 1;
  return Math.pow(1 + FSRS5_FACTOR * (elapsedDays / stability), FSRS5_DECAY);
}

/**
 * Exact continuous inverse of fsrsRetrievability for target retention r in (0, 1):
 * I(r, S) = (81 / 19) * S * (r ^ (-2) - 1)
 */
export function solveFsrsInterval(targetRetention: number, stability: number): number {
  if (!Number.isFinite(targetRetention) || targetRetention <= 0 || targetRetention >= 1) {
    throw new RangeError(`Target retention must lie strictly in (0, 1), got ${String(targetRetention)}`);
  }
  if (!Number.isFinite(stability) || stability <= 0) {
    throw new RangeError(`Stability must be a positive finite number, got ${String(stability)}`);
  }
  return (stability / FSRS5_FACTOR) * (Math.pow(targetRetention, 1 / FSRS5_DECAY) - 1);
}

function initialDifficulty(rating: FsrsRating, w: readonly number[]): number {
  const raw = w[4] - Math.exp(w[5] * (rating - 1)) + 1;
  return clamp(raw, 1, 10);
}

function nextDifficulty(currentDifficulty: number, rating: FsrsRating, w: readonly number[]): number {
  const deltaD = -w[6] * (rating - 3);
  const damped = currentDifficulty + deltaD * ((10 - currentDifficulty) / 9);
  const d0Easy = initialDifficulty(4, w);
  const meanReverted = w[7] * d0Easy + (1 - w[7]) * damped;
  return clamp(meanReverted, 1, 10);
}

export function initFsrsMemoryState(
  rating: FsrsRating,
  weights?: readonly number[],
): FsrsMemoryState {
  assertValidRating(rating);
  const w = resolveWeights(weights);
  const stability = clamp(w[rating - 1], MIN_STABILITY_DAYS, MAX_STABILITY_DAYS);
  const difficulty = initialDifficulty(rating, w);
  return {
    stability,
    difficulty,
    reps: 1,
    lapses: rating === 1 ? 1 : 0,
  };
}

export function updateFsrsMemoryState(
  state: FsrsMemoryState | null,
  rating: FsrsRating,
  elapsedDays: number,
  options?: {
    targetRetention?: number;
    weights?: readonly number[];
    maxIntervalDays?: number;
  },
): FsrsReviewUpdate {
  assertValidRating(rating);
  if (!Number.isFinite(elapsedDays) || elapsedDays < 0) {
    throw new RangeError(`Elapsed days must be a non-negative finite number, got ${String(elapsedDays)}`);
  }
  const w = resolveWeights(options?.weights);
  const targetRetention = options?.targetRetention ?? DEFAULT_TARGET_RETENTION;
  const maxIntervalDays = options?.maxIntervalDays ?? DEFAULT_MAX_INTERVAL_DAYS;
  if (!Number.isFinite(maxIntervalDays) || maxIntervalDays < 1) {
    throw new RangeError(`maxIntervalDays must be at least 1, got ${String(maxIntervalDays)}`);
  }

  if (state === null) {
    const initial = initFsrsMemoryState(rating, w);
    const rawInterval = solveFsrsInterval(targetRetention, initial.stability);
    return {
      ...initial,
      retrievabilityBeforeReview: 1,
      nextIntervalDays: clamp(Math.round(rawInterval), 1, Math.floor(maxIntervalDays)),
    };
  }

  const prevS = clamp(state.stability, MIN_STABILITY_DAYS, MAX_STABILITY_DAYS);
  const prevD = clamp(state.difficulty, 1, 10);
  const r = fsrsRetrievability(elapsedDays, prevS);
  const updatedD = nextDifficulty(prevD, rating, w);

  let updatedS: number;
  if (elapsedDays < 1) {
    // FSRS-5 same-day short-term stability update.
    const rawShort = prevS * Math.exp(w[17] * (rating - 3 + w[18]));
    updatedS = rating >= 3 ? Math.max(prevS, rawShort) : rawShort;
  } else if (rating === 1) {
    const forgetS =
      w[11]
      * Math.pow(prevD, -w[12])
      * (Math.pow(prevS + 1, w[13]) - 1)
      * Math.exp(w[14] * (1 - r));
    updatedS = Math.min(prevS, forgetS);
  } else {
    const hardPenalty = rating === 2 ? w[15] : 1;
    const easyBonus = rating === 4 ? w[16] : 1;
    const growth =
      Math.exp(w[8])
      * (11 - prevD)
      * Math.pow(prevS, -w[9])
      * (Math.exp(w[10] * (1 - r)) - 1)
      * hardPenalty
      * easyBonus;
    updatedS = prevS * (1 + growth);
  }

  const finalS = clamp(updatedS, MIN_STABILITY_DAYS, MAX_STABILITY_DAYS);
  const rawInterval = rating === 1 ? Math.min(1, solveFsrsInterval(targetRetention, finalS)) : solveFsrsInterval(targetRetention, finalS);
  const nextIntervalDays = clamp(Math.round(rawInterval), 1, Math.floor(maxIntervalDays));

  return {
    stability: finalS,
    difficulty: updatedD,
    reps: state.reps + 1,
    lapses: state.lapses + (rating === 1 ? 1 : 0),
    retrievabilityBeforeReview: r,
    nextIntervalDays,
  };
}

export function mapLessonOutcomeToFsrsRating(outcome: 'wrong' | 'partial' | 'correct'): FsrsRating {
  if (outcome === 'wrong') return 1;
  if (outcome === 'partial') return 2;
  return 3;
}

// Acklam's rational approximation for standard normal quantile Phi^-1(p), accurate to < 1.15e-9.
function standardNormalQuantile(p: number): number {
  const a = [
    -3.969683028665376e1, 2.209460984245205e2, -2.759285104469687e2,
    1.383577518672690e2, -3.066479806614716e1, 2.506628277459239e0,
  ];
  const b = [
    -5.447609879822406e1, 1.615858368580409e2, -1.556989798598866e2,
    6.680131188771972e1, -1.328068155288572e1,
  ];
  const c = [
    -7.784894002430293e-3, -3.223964580411365e-1, -2.400758277161838e0,
    -2.549732539343734e0, 4.374664141464968e0, 2.938163982698783e0,
  ];
  const d = [
    7.784695709041462e-3, 3.224671290700398e-1,
    2.445134137142996e0, 3.754408661907416e0,
  ];
  const pLow = 0.02425;
  const pHigh = 1 - pLow;

  if (p < pLow) {
    const q = Math.sqrt(-2 * Math.log(p));
    return (((((c[0] * q + c[1]) * q + c[2]) * q + c[3]) * q + c[4]) * q + c[5])
      / ((((d[0] * q + d[1]) * q + d[2]) * q + d[3]) * q + 1);
  }
  if (p <= pHigh) {
    const q = p - 0.5;
    const r = q * q;
    return (((((a[0] * r + a[1]) * r + a[2]) * r + a[3]) * r + a[4]) * r + a[5]) * q
      / (((((b[0] * r + b[1]) * r + b[2]) * r + b[3]) * r + b[4]) * r + 1);
  }
  const q = Math.sqrt(-2 * Math.log(1 - p));
  return -(((((c[0] * q + c[1]) * q + c[2]) * q + c[3]) * q + c[4]) * q + c[5])
    / ((((d[0] * q + d[1]) * q + d[2]) * q + d[3]) * q + 1);
}

/**
 * Rogan-Gladen (1978) prevalence / imperfect-verifier bias correction with
 * first-order delta-method standard error propagation across evaluation and
 * human-expert calibration strata:
 *
 *   theta_hat = clamp_[0, 1]((p_obs + q0 - 1) / (q1 + q0 - 1))
 *
 * where q1 is sensitivity (TPR on true positives) and q0 is specificity (TNR on true negatives).
 */
export function roganGladenCalibrate(input: RoganGladenInput): RoganGladenResult {
  const { evalSampleSize, sensitivity: q1, specificity: q0 } = input;
  if (!Number.isFinite(evalSampleSize) || evalSampleSize <= 0) {
    throw new RangeError(`evalSampleSize must be positive, got ${String(evalSampleSize)}`);
  }
  if (!Number.isFinite(q1) || q1 < 0 || q1 > 1) {
    throw new RangeError(`sensitivity q1 must lie in [0, 1], got ${String(q1)}`);
  }
  if (!Number.isFinite(q0) || q0 < 0 || q0 > 1) {
    throw new RangeError(`specificity q0 must lie in [0, 1], got ${String(q0)}`);
  }

  let pObs: number;
  if (input.observedPositiveRate !== undefined) {
    if (!Number.isFinite(input.observedPositiveRate) || input.observedPositiveRate < 0 || input.observedPositiveRate > 1) {
      throw new RangeError(`observedPositiveRate must lie in [0, 1], got ${String(input.observedPositiveRate)}`);
    }
    pObs = input.observedPositiveRate;
  } else if (input.observedPositives !== undefined) {
    if (!Number.isFinite(input.observedPositives) || input.observedPositives < 0 || input.observedPositives > evalSampleSize) {
      throw new RangeError(`observedPositives must lie in [0, evalSampleSize], got ${String(input.observedPositives)}`);
    }
    pObs = input.observedPositives / evalSampleSize;
  } else {
    throw new RangeError('Either observedPositiveRate or observedPositives must be provided');
  }

  const confidenceLevel = input.confidenceLevel ?? 0.95;
  if (!Number.isFinite(confidenceLevel) || confidenceLevel <= 0 || confidenceLevel >= 1) {
    throw new RangeError(`confidenceLevel must lie strictly in (0, 1), got ${String(confidenceLevel)}`);
  }

  const youdenJ = q1 + q0 - 1;
  if (youdenJ <= 1e-12) {
    return {
      identifiable: false,
      youdenJ,
      observedRate: pObs,
      unclampedEstimate: null,
      correctedPrevalence: null,
      standardError: null,
      confidenceInterval: null,
      truncatedAtBoundary: false,
    };
  }

  const unclamped = (pObs + q0 - 1) / youdenJ;
  const corrected = clamp(unclamped, 0, 1);
  const truncatedAtBoundary = unclamped < 0 || unclamped > 1;

  const varPObs = (pObs * (1 - pObs)) / evalSampleSize;
  let varQ1 = 0;
  if (input.positiveCalibrationCount !== undefined) {
    if (!Number.isFinite(input.positiveCalibrationCount) || input.positiveCalibrationCount <= 0) {
      throw new RangeError('positiveCalibrationCount must be positive when provided');
    }
    varQ1 = (q1 * (1 - q1)) / input.positiveCalibrationCount;
  }
  let varQ0 = 0;
  if (input.negativeCalibrationCount !== undefined) {
    if (!Number.isFinite(input.negativeCalibrationCount) || input.negativeCalibrationCount <= 0) {
      throw new RangeError('negativeCalibrationCount must be positive when provided');
    }
    varQ0 = (q0 * (1 - q0)) / input.negativeCalibrationCount;
  }

  const thetaForVariance = clamp(unclamped, 0, 1);
  const totalVar = (
    varPObs
    + thetaForVariance * thetaForVariance * varQ1
    + (1 - thetaForVariance) * (1 - thetaForVariance) * varQ0
  ) / (youdenJ * youdenJ);

  const standardError = Math.sqrt(Math.max(0, totalVar));
  const z = standardNormalQuantile(0.5 + 0.5 * confidenceLevel);
  const ciLow = clamp(unclamped - z * standardError, 0, 1);
  const ciHigh = clamp(unclamped + z * standardError, 0, 1);

  return {
    identifiable: true,
    youdenJ,
    observedRate: pObs,
    unclampedEstimate: unclamped,
    correctedPrevalence: corrected,
    standardError,
    confidenceInterval: [ciLow, ciHigh],
    truncatedAtBoundary,
  };
}
