import { generateTuViChart, SAMPLE_PRESETS } from '@/lib/tuviEngine';
import TuViWorkspace from '@/components/TuViWorkspace';

export default function HomePage() {
  const initialChart = generateTuViChart(SAMPLE_PRESETS[0].input);
  return <TuViWorkspace initialChart={initialChart} />;
}
