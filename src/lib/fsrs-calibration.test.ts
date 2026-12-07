import { describe, it, expect } from 'vitest';
import {
  FSRS5_FACTOR,
  FSRS5_DECAY,
  DEFAULT_FSRS5_WEIGHTS,
  fsrsRetrievability,
  solveFsrsInterval,
  initFsrsMemoryState,
  updateFsrsMemoryState,
  mapLessonOutcomeToFsrsRating,
  roganGladenCalibrate,
  type FsrsRating,
} from './fsrs-calibration';

describe('FSRS-5 power-law forgetting curve and interval solver', () => {
  it('satisfies exact power-law anchor points R(0, S) = 1 and R(S, S) = 0.90', () => {
    expect(FSRS5_FACTOR).toBeCloseTo(19 / 81, 12);
    expect(FSRS5_DECAY).toBe(-0.5);

    for (const stability of [0.5, 1, 4.2, 15, 90, 365]) {
      expect(fsrsRetrievability(0, stability)).toBe(1);
      expect(fsrsRetrievability(stability, stability)).toBeCloseTo(0.9, 12);
    }
  });

  it('is strictly decreasing in elapsed time t and strictly increasing in stability S for t > 0', () => {
    const s = 10;
    const r1 = fsrsRetrievability(1, s);
    const r5 = fsrsRetrievability(5, s);
    const r20 = fsrsRetrievability(20, s);
    const r100 = fsrsRetrievability(100, s);
    expect(r1).toBeGreaterThan(r5);
    expect(r5).toBeGreaterThan(r20);
    expect(r20).toBeGreaterThan(r100);
    expect(r100).toBeGreaterThan(0);

    const lowS = fsrsRetrievability(7, 3);
    const midS = fsrsRetrievability(7, 10);
    const highS = fsrsRetrievability(7, 40);
    expect(lowS).toBeLessThan(midS);
    expect(midS).toBeLessThan(highS);
  });

  it('inverts retrievability exactly via solveFsrsInterval I(r, S) across retention targets', () => {
    for (const stability of [1.2, 6.5, 28, 120]) {
      expect(solveFsrsInterval(0.9, stability)).toBeCloseTo(stability, 10);
      for (const targetRetention of [0.7, 0.8, 0.85, 0.9, 0.95, 0.98]) {
        const interval = solveFsrsInterval(targetRetention, stability);
        expect(interval).toBeGreaterThan(0);
        expect(fsrsRetrievability(interval, stability)).toBeCloseTo(targetRetention, 10);
      }
    }
  });

  it('rejects out-of-domain stability or target retention inputs cleanly', () => {
    expect(() => fsrsRetrievability(5, 0)).toThrow(/stability/i);
    expect(() => fsrsRetrievability(-1, 5)).toThrow(/elapsed/i);
    expect(() => solveFsrsInterval(0, 10)).toThrow(/retention/i);
    expect(() => solveFsrsInterval(1, 10)).toThrow(/retention/i);
  });
});

describe('FSRS-5 post-review stability and difficulty updates', () => {
  it('initializes first-review stability monotonically and difficulty inversely across ratings 1..4', () => {
    expect(DEFAULT_FSRS5_WEIGHTS).toHaveLength(19);
    const s1 = initFsrsMemoryState(1);
    const s2 = initFsrsMemoryState(2);
    const s3 = initFsrsMemoryState(3);
    const s4 = initFsrsMemoryState(4);

    expect(s1.stability).toBeLessThan(s2.stability);
    expect(s2.stability).toBeLessThan(s3.stability);
    expect(s3.stability).toBeLessThan(s4.stability);

    expect(s1.difficulty).toBeGreaterThan(s2.difficulty);
    expect(s2.difficulty).toBeGreaterThan(s3.difficulty);
    expect(s3.difficulty).toBeGreaterThanOrEqual(s4.difficulty);
    for (const st of [s1, s2, s3, s4]) {
      expect(st.difficulty).toBeGreaterThanOrEqual(1);
      expect(st.difficulty).toBeLessThanOrEqual(10);
    }
  });

  it('enforces post-review monotonicity in rating and desirable-difficulty spacing gains', () => {
    const base = { stability: 10, difficulty: 5.5, reps: 3, lapses: 0 };
    const u1 = updateFsrsMemoryState(base, 1, 10);
    const u2 = updateFsrsMemoryState(base, 2, 10);
    const u3 = updateFsrsMemoryState(base, 3, 10);
    const u4 = updateFsrsMemoryState(base, 4, 10);

    // Lapse reduces or caps stability, and recall increases stability strictly with rating
    expect(u1.stability).toBeLessThanOrEqual(base.stability);
    expect(u1.lapses).toBe(1);
    expect(u2.stability).toBeGreaterThan(base.stability);
    expect(u3.stability).toBeGreaterThan(u2.stability);
    expect(u4.stability).toBeGreaterThan(u3.stability);

    // Difficulty moves inversely with rating
    expect(u1.difficulty).toBeGreaterThan(u2.difficulty);
    expect(u2.difficulty).toBeGreaterThan(u3.difficulty);
    expect(u3.difficulty).toBeGreaterThan(u4.difficulty);

    // Spacing effect: recalling after 15 days yields higher stability than recalling after 1 day
    const earlyRecall = updateFsrsMemoryState(base, 3, 1);
    const spacedRecall = updateFsrsMemoryState(base, 3, 15);
    expect(spacedRecall.stability).toBeGreaterThan(earlyRecall.stability);
  });

  it('clamps difficulty to [1, 10] and stability to finite positive bounds under extreme streaks', () => {
    let hardCard = initFsrsMemoryState(1);
    for (let i = 0; i < 25; i++) {
      hardCard = updateFsrsMemoryState(hardCard, 1, 2);
      expect(hardCard.difficulty).toBeGreaterThanOrEqual(1);
      expect(hardCard.difficulty).toBeLessThanOrEqual(10);
      expect(hardCard.stability).toBeGreaterThan(0);
    }

    let easyCard = initFsrsMemoryState(4);
    for (let i = 0; i < 25; i++) {
      easyCard = updateFsrsMemoryState(easyCard, 4, Math.max(1, easyCard.stability), { maxIntervalDays: 90 });
      expect(easyCard.difficulty).toBeGreaterThanOrEqual(1);
      expect(easyCard.difficulty).toBeLessThanOrEqual(10);
      expect(easyCard.nextIntervalDays).toBeLessThanOrEqual(90);
    }

    const ratings: FsrsRating[] = [
      mapLessonOutcomeToFsrsRating('wrong'),
      mapLessonOutcomeToFsrsRating('partial'),
      mapLessonOutcomeToFsrsRating('correct'),
    ];
    expect(ratings).toEqual([1, 2, 3]);
  });
});

describe('Rogan-Gladen imperfect-verifier prevalence and judge-bias calibration', () => {
  it('recovers exact true prevalence when observed rate reflects sensitivity and specificity bias', () => {
    // True error rate theta = 0.20, judge sensitivity q1 = 0.85, specificity q0 = 0.90
    // Expected observed positive rate: p_obs = 0.20 * 0.85 + 0.80 * (1 - 0.90) = 0.17 + 0.08 = 0.25
    const res = roganGladenCalibrate({
      observedPositiveRate: 0.25,
      evalSampleSize: 400,
      sensitivity: 0.85,
      specificity: 0.90,
      positiveCalibrationCount: 100,
      negativeCalibrationCount: 200,
    });

    expect(res.identifiable).toBe(true);
    expect(res.youdenJ).toBeCloseTo(0.75, 12);
    expect(res.correctedPrevalence).toBeCloseTo(0.20, 12);
    expect(res.truncatedAtBoundary).toBe(false);
    expect(res.standardError).not.toBeNull();
    expect(res.standardError!).toBeGreaterThan(0);
    expect(res.confidenceInterval).not.toBeNull();
    expect(res.confidenceInterval![0]).toBeLessThan(0.20);
    expect(res.confidenceInterval![1]).toBeGreaterThan(0.20);
  });

  it('propagates calibration sample uncertainty via delta-method variance accurately', () => {
    // Compare oracle-known (q1, q0) vs finite-audit-estimated (q1, q0): finite audit must widen SE
    const oracleJudge = roganGladenCalibrate({
      observedPositives: 50,
      evalSampleSize: 200,
      sensitivity: 0.80,
      specificity: 0.90,
    });
    const auditedJudge = roganGladenCalibrate({
      observedPositives: 50,
      evalSampleSize: 200,
      sensitivity: 0.80,
      specificity: 0.90,
      positiveCalibrationCount: 40,
      negativeCalibrationCount: 60,
    });

    expect(oracleJudge.correctedPrevalence).toBeCloseTo(auditedJudge.correctedPrevalence!, 12);
    expect(auditedJudge.standardError!).toBeGreaterThan(oracleJudge.standardError!);

    // Verify exact analytical delta-method formula for auditedJudge:
    // J = 0.70, p_obs = 0.25, theta_tilde = (0.25 + 0.90 - 1) / 0.70 = 0.15 / 0.70 = 3/14
    const j = 0.70;
    const theta = 0.15 / 0.70;
    const varP = (0.25 * 0.75) / 200;
    const varQ1 = (0.80 * 0.20) / 40;
    const varQ0 = (0.90 * 0.10) / 60;
    const expectedSe = Math.sqrt((varP + theta * theta * varQ1 + (1 - theta) * (1 - theta) * varQ0) / (j * j));
    expect(auditedJudge.standardError!).toBeCloseTo(expectedSe, 12);
  });

  it('clamps out-of-bounds noisy estimates to [0, 1] and flags boundary truncation', () => {
    // Observed positive rate (0.04) slightly below false-positive rate (1 - 0.92 = 0.08)
    const low = roganGladenCalibrate({
      observedPositiveRate: 0.04,
      evalSampleSize: 100,
      sensitivity: 0.88,
      specificity: 0.92,
      positiveCalibrationCount: 50,
      negativeCalibrationCount: 50,
    });
    expect(low.identifiable).toBe(true);
    expect(low.unclampedEstimate!).toBeLessThan(0);
    expect(low.correctedPrevalence).toBe(0);
    expect(low.truncatedAtBoundary).toBe(true);
    expect(low.confidenceInterval![0]).toBe(0);

    // Observed positive rate (0.95) above sensitivity (0.85)
    const high = roganGladenCalibrate({
      observedPositiveRate: 0.95,
      evalSampleSize: 100,
      sensitivity: 0.85,
      specificity: 0.90,
    });
    expect(high.unclampedEstimate!).toBeGreaterThan(1);
    expect(high.correctedPrevalence).toBe(1);
    expect(high.truncatedAtBoundary).toBe(true);
    expect(high.confidenceInterval![1]).toBe(1);
  });

  it('flags uninformative judges (Youden J = q1 + q0 - 1 <= 0) as unidentifiable rather than dividing by zero', () => {
    // Mirrors an uncalibrated verifier that catches 0 of 4 errors (q1 = 0, q0 = 1 -> J = 0)
    const blindJudge = roganGladenCalibrate({
      observedPositives: 1,
      evalSampleSize: 79,
      sensitivity: 0.0,
      specificity: 1.0,
      positiveCalibrationCount: 4,
      negativeCalibrationCount: 75,
    });
    expect(blindJudge.identifiable).toBe(false);
    expect(blindJudge.youdenJ).toBe(0);
    expect(blindJudge.correctedPrevalence).toBeNull();
    expect(blindJudge.standardError).toBeNull();
  });

  it('widens confidence intervals monotonically with confidence level and validates inputs', () => {
    const ci90 = roganGladenCalibrate({
      observedPositiveRate: 0.30,
      evalSampleSize: 250,
      sensitivity: 0.85,
      specificity: 0.90,
      positiveCalibrationCount: 60,
      negativeCalibrationCount: 120,
      confidenceLevel: 0.90,
    });
    const ci99 = roganGladenCalibrate({
      observedPositiveRate: 0.30,
      evalSampleSize: 250,
      sensitivity: 0.85,
      specificity: 0.90,
      positiveCalibrationCount: 60,
      negativeCalibrationCount: 120,
      confidenceLevel: 0.99,
    });
    expect(ci99.confidenceInterval![1] - ci99.confidenceInterval![0]).toBeGreaterThan(
      ci90.confidenceInterval![1] - ci90.confidenceInterval![0],
    );

    expect(() => roganGladenCalibrate({ evalSampleSize: 100, sensitivity: 0.8, specificity: 0.9 })).toThrow();
    expect(() => roganGladenCalibrate({ observedPositiveRate: 1.2, evalSampleSize: 100, sensitivity: 0.8, specificity: 0.9 })).toThrow();
  });

  it('handles same-day short-term FSRS reviews (elapsedDays < 1) and null-state initialization', () => {
    const first = updateFsrsMemoryState(null, 3, 0);
    expect(first.reps).toBe(1);
    expect(first.retrievabilityBeforeReview).toBe(1);
    expect(first.nextIntervalDays).toBeGreaterThanOrEqual(1);

    const sameDayGood = updateFsrsMemoryState(first, 3, 0.25);
    const sameDayAgain = updateFsrsMemoryState(first, 1, 0.25);
    expect(sameDayGood.stability).toBeGreaterThanOrEqual(first.stability);
    expect(sameDayAgain.stability).toBeLessThan(first.stability);
  });
});
