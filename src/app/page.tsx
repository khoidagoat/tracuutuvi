import TuViWorkspace from '@/components/TuViWorkspace';

export default function HomePage() {
  return <TuViWorkspace defaultYear={new Date().getUTCFullYear()} />;
}
