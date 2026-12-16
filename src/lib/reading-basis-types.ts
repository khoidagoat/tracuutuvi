export interface ReadingSource {
  system: 'tuvi' | 'battu';
  person?: string;
  side?: 'A' | 'B';
  palaceIndex?: number;
  star?: string;
  mutagen?: string;
  origin?: 'local' | 'opposite' | 'triad' | 'natal' | 'annual' | 'cycle';
  pillarIndex?: number;
  value?: string;
  year?: number;
}
export interface ReadingEvidence {
  id: string;
  title: string;
  observation: string;
  interpretation: string;
  tone: 'support' | 'pressure' | 'context';
  sources: ReadingSource[];
}
export interface ReadingBasis {
  paragraphs: string[];
  entries: ReadingEvidence[];
}
