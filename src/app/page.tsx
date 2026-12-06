import { generateTuViChart, SAMPLE_PRESETS } from '@/lib/tuviEngine';
import TuViWorkspace from '@/components/TuViWorkspace';

async function getDefaultTuViChart() {
  'use cache';
  return generateTuViChart(SAMPLE_PRESETS[0].input);
}

export default async function HomePage() {
  const initialChart = await getDefaultTuViChart();
  return <TuViWorkspace initialChart={initialChart} />;
}
