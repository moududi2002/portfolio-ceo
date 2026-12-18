/**
 * Draws one photoplethysmography (PPG) pulse per value: a steep systolic rise, the
 * dicrotic notch, then a smaller diastolic wave. Height is proportional to the value.
 */
export interface Beat {
  /** Horizontal centre of the beat's slot and of its peak, in viewBox units. */
  center: number;
  peakX: number;
  peakY: number;
}

export function pulseWave(values: number[], width: number, height: number, pad = 8): { path: string; beats: Beat[] } {
  const max = Math.max(1, ...values);
  const slot = width / Math.max(1, values.length);
  const base = height - pad;
  const beats: Beat[] = [];
  let path = `M 0 ${base}`;
  values.forEach((value, index) => {
    const x = index * slot;
    const at = (t: number) => (x + t * slot).toFixed(1);
    const up = (share: number) => (base - (value / max) * (height - pad * 2) * share).toFixed(1);
    beats.push({ center: x + slot / 2, peakX: x + slot * 0.44, peakY: Number(up(1)) });
    path +=
      ` L ${at(0.16)} ${base}` +
      ` C ${at(0.28)} ${base}, ${at(0.32)} ${up(1)}, ${at(0.44)} ${up(1)}` +
      ` C ${at(0.53)} ${up(1)}, ${at(0.55)} ${up(0.42)}, ${at(0.62)} ${up(0.42)}` +
      ` C ${at(0.67)} ${up(0.42)}, ${at(0.67)} ${up(0.5)}, ${at(0.72)} ${up(0.48)}` +
      ` C ${at(0.82)} ${up(0.44)}, ${at(0.86)} ${base}, ${at(1)} ${base}`;
  });
  return { path, beats };
}

export function countByYear(years: number[]): { year: number; count: number }[] {
  if (years.length === 0) return [];
  const first = Math.min(...years);
  const last = Math.max(...years);
  return Array.from({ length: last - first + 1 }, (_, i) => first + i).map((year) => ({
    year,
    count: years.filter((y) => y === year).length,
  }));
}

export const papers = (count: number) => `${count} ${count === 1 ? "paper" : "papers"}`;
