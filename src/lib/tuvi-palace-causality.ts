import rules from '@/data/tuvi/nhan-qua-cung.json';
import { getSurroundedIndices } from './tuviEngine';
import { BRANCHES } from './tuviRules';
import { explainTuViTerms } from './tuvi-reading-context';
import type { PalaceView, StarView, TuViChartData } from './tuviTypes';

interface CausalRule {
  id: string; title: string; tone: 'positive' | 'caution'; stars: string[];
  scope: 'field' | 'field-pair'; effect: string; guardedEffect?: string; advice: string;
  sourcePalaces?: string[]; voids?: boolean;
}
export interface CausalFinding {
  id: string; title: string; tone: 'positive' | 'caution'; cause: string;
  effect: string; advice: string;
  evidence: { star: string; palace: string; palaceIndex: number; relation: string }[];
}
const allNatal = (palace: PalaceView) => [...palace.majorStars, ...palace.leftStars, ...palace.rightStars].filter(star => !star.isYearly);
const scoreBand = (star: StarView) => star.brightness ? `${star.name} (${star.brightness})` : star.name;

export function getPalaceCausality(palace: PalaceView, chart: TuViChartData, score: number, calculateScore: (palace: PalaceView, chart: TuViChartData) => number): CausalFinding[] {
  const matched: CausalFinding[] = [];
  const around = getSurroundedIndices(palace.index);
  const pairBranch = BRANCHES[[1, 0, 11, 10, 9, 8, 7, 6, 5, 4, 3, 2][BRANCHES.indexOf(palace.earthlyBranch)]];
  const pair = chart.palaces.find(host => host.earthlyBranch === pairBranch)!;
  const field = around.all.map(index => chart.palaces[index]);
  const definitions = (rules as Record<string, CausalRule[]>)[palace.name] ?? [];
  for (const rule of definitions) {
    const hosts = rule.scope === 'field-pair' && !field.includes(pair) ? [...field, pair] : field;
    const evidence = hosts.flatMap(host => {
      if (rule.sourcePalaces && !rule.sourcePalaces.includes(host.name)) return [];
      const relation = host.index === palace.index ? 'trực thủ' : host.index === around.opposite ? 'xung chiếu, tức từ cung đối diện' : host.index === pair.index && !field.includes(host) ? 'nhị hợp, tức cung ghép cặp theo địa chi' : 'tam hợp, tức một trong hai cung cùng góp ảnh hưởng';
      const stars = allNatal(host).filter(star => rule.stars.includes(star.name) || (star.mutagen && rule.stars.includes(`Hóa ${star.mutagen}`)))
        .map(star => ({ star: `${scoreBand(star)}${star.mutagen && !star.name.startsWith('Hóa ') ? ` Hóa ${star.mutagen}` : ''}`, palace: host.name, palaceIndex: host.index, relation }));
      if (rule.voids && host.tuanTrietBadges.length) stars.push(...host.tuanTrietBadges.map(star => ({ star, palace: host.name, palaceIndex: host.index, relation })));
      return stars;
    });
    if (!evidence.length) continue;
    const cause = explainTuViTerms(evidence.slice(0, 3).map(item => `${item.star} tại ${item.palace} (${item.relation})`).join('; '));
    matched.push({ id: rule.id, title: rule.title, tone: rule.tone, cause, evidence, effect: score < 60 && rule.tone === 'positive' ? rule.guardedEffect ?? rule.effect : rule.effect, advice: rule.advice });
  }
  if (palace.name === 'Tài Bạch') {
    const health = chart.palaces.find(host => host.name === 'Tật Ách')!;
    const healthScore = calculateScore(health, chart);
    if (healthScore < 50) {
      const existing = matched.find(item => item.id === 'wealth-health-cost');
      const cause = `Cung Tật Ách có ${healthScore}/100, cần chú ý nếp sinh hoạt và dành nguồn lực cho việc chăm sóc sức khỏe`;
      const contextEvidence = { star: 'Điểm cung Tật Ách', palace: health.name, palaceIndex: health.index, relation: 'bối cảnh sức khỏe và khoản chi chăm sóc, xét riêng với các sao chiếu Tài Bạch' };
      if (existing) {
        existing.cause += `; ${cause.charAt(0).toLocaleLowerCase('vi') + cause.slice(1)}`;
        existing.evidence.push(contextEvidence);
      }
      else {
        const rule = (rules['Tài Bạch'] as CausalRule[]).find(item => item.id === 'wealth-health-cost')!;
        matched.push({ id: rule.id, title: rule.title, tone: rule.tone, cause, effect: rule.effect, advice: rule.advice, evidence: [contextEvidence] });
      }
    }
  }
  return matched;
}
