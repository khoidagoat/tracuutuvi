import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
import { join, relative } from 'node:path';
import { test } from 'node:test';
import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import ts from 'typescript';
import { generateTuViChart, SAMPLE_PRESETS } from './tuviEngine';
import { calculatePalaceScore, generateReadingReport } from './tuvi-interpreter';
import { generateSpouseReport } from './tuvi-spouse';
import { generateCoupleReport } from './tuvi-couple';
import { sampleCouple } from './tuvi-couple-input';
import InterpretationPanel from '../components/InterpretationPanel';
import SpouseReading from '../components/spouse/SpouseReading';
import CoupleReading from '../components/couple/CoupleReading';
import SiteFooter from '../components/SiteFooter';
import { BAT_TU_SAMPLE } from './bat-tu-input';
import { generateBatTuChart } from './bat-tu-engine';
import { generateBatTuReport } from './bat-tu-interpreter';
import BatTuReading from '../components/battu/BatTuReading';

// Uppercase only and Unicode boundaries preserve Vietnamese names and the pronoun “ai”.
const aiLabel = /(?<![\p{L}\p{N}_])AI(?![\p{L}\p{N}_])/u;
const botCopy = /trí tuệ nhân tạo|chatgpt|chatbot|dựa trên dữ liệu bạn cung cấp|hệ thống ghi nhận|theo thuật toán chấm điểm|dưới đây là phân tích chi tiết|tóm lại\s*:|kết luận chung\s*:|lời khuyên từ hệ thống\s*:|ghi chú\s*:|(?:theo|trong) bộ quy tắc|(?:nhóm )?cung đích|trong cách đọc này|thang tổng hợp định lượng/iu;
function clean(text: string, location: string) {
  assert.doesNotMatch(text, aiLabel, location);
  assert.doesNotMatch(text, botCopy, location);
}
function files(root: string): string[] {
  return readdirSync(root, { withFileTypes: true }).flatMap(entry => {
    const path = join(root, entry.name);
    return entry.isDirectory() ? files(path) : [path];
  });
}
function strings(value: unknown): string[] {
  if (typeof value === 'string') return [value];
  if (Array.isArray(value)) return value.flatMap(strings);
  if (value && typeof value === 'object') return Object.values(value).flatMap(strings);
  return [];
}

test('Chuỗi giao diện, metadata và mọi dữ liệu luận giải không còn nhãn hay lời dẫn máy móc', () => {
  let checked = 0;
  for (const file of files(join(process.cwd(), 'src'))) {
    if (/\.test\.[tj]sx?$/u.test(file)) continue;
    const source = readFileSync(file, 'utf8');
    if (file.endsWith('.json')) {
      for (const text of strings(JSON.parse(source))) { clean(text, relative(process.cwd(), file)); checked++; }
    } else if (/\.[tj]sx?$/u.test(file)) {
      const ast = ts.createSourceFile(file, source, ts.ScriptTarget.Latest, true);
      const visit = (node: ts.Node) => {
        if (ts.isStringLiteral(node) || ts.isNoSubstitutionTemplateLiteral(node) || ts.isTemplateHead(node)
          || ts.isTemplateMiddle(node) || ts.isTemplateTail(node) || ts.isJsxText(node)) {
          clean(node.text, `${relative(process.cwd(), file)}:${ast.getLineAndCharacterOfPosition(node.pos).line + 1}`);
          checked++;
        }
        ts.forEachChild(node, visit);
      };
      visit(ast);
    }
  }
  assert.ok(checked > 2000, `Only ${checked} strings checked`);
});

test('Nội dung sinh theo 24 lá số và 12 cặp giữ giọng luận Tử Vi, không đổi sáu chỉ số theo năm', () => {
  const borrowed = new Set<boolean>();
  for (let hour = 0; hour < 12; hour++) {
    const reports = (['male', 'female'] as const).map((gender, side) => {
      const chart = generateTuViChart({ ...SAMPLE_PRESETS[0].input, fullName: side ? 'Mai Thái Hà' : 'Hai Giai Tài',
        year: side ? 2007 : 1995, month: side ? 11 : 8, day: side ? 16 : 15, gender, timeIndex: hour, viewYear: 2026 });
      const before = structuredClone(chart);
      const reading = generateReadingReport(chart);
      const spouse = chart.palaces.find(p => p.name === 'Phu Thê')!;
      const partner = generateSpouseReport(chart, calculatePalaceScore(spouse, chart));
      for (const text of strings([reading, partner])) clean(text, `${gender}, hour ${hour}`);
      borrowed.add(partner.basis.borrowed);
      assert.equal(chart.thienBan.fullName, side ? 'Mai Thái Hà' : 'Hai Giai Tài');
      assert.ok(reading.palaces.some(item => item.palace.name === 'Tài Bạch'));
      assert.deepEqual(chart, before);
      return chart.birthInput;
    });
    const couple = generateCoupleReport({ personA: reports[0], personB: reports[1], year: 2026 });
    const next = generateCoupleReport({ personA: reports[0], personB: reports[1], year: 2027 });
    for (const text of strings(couple)) clean(text, `couple, hour ${hour}`);
    assert.equal(couple.chapters.length, 7);
    assert.equal(couple.aspects.length, 6);
    assert.equal(couple.baseCompatibilityScore, next.baseCompatibilityScore);
    assert.deepEqual(couple.aspects, next.aspects);
  }
  assert.equal(borrowed.size, 2, 'Cover both chính tinh and Vô Chính Diệu');
});

test('Bản hiển thị ba phần luận giải giữ tên tiếng Việt, căn cứ sao và đủ nội dung', () => {
  const report = generateCoupleReport(sampleCouple(2026));
  const chart = report.chartB;
  const reading = generateReadingReport(chart);
  const partner = generateSpouseReport(chart, calculatePalaceScore(chart.palaces.find(p => p.name === 'Phu Thê')!, chart));
  const personal = renderToStaticMarkup(<InterpretationPanel chart={chart} theme="dark" overview={reading.overview}
    fortune={reading.fortune} aspects={reading.aspects} selectedPalaceIndex={chart.soulPalaceIndex}
    onSelectPalace={() => {}} onJumpToPalace={() => {}} />);
  const spouse = renderToStaticMarkup(<SpouseReading report={partner} />);
  const couple = renderToStaticMarkup(<CoupleReading report={report} />);
  for (const html of [personal, spouse, couple]) clean(html, 'rendered reading, including collapsed details');
  assert.equal((personal.match(/data-reading-section=/gu) ?? []).length, 14);
  assert.equal((spouse.match(/data-spouse-card=/gu) ?? []).length, 4);
  assert.equal((couple.match(/data-couple-chapter=/gu) ?? []).length, 7);
  assert.match(personal, /Tài Bạch/u);
  assert.match(personal, /Thái Âm/u);
  assert.match(personal, /Thái Dương/u);
  assert.match(couple, /Căn cứ trên hai lá số/u);
  assert.match(couple, /Sáu phương diện hòa hợp/u);
  assert.doesNotMatch(couple, /nhân với trọng số|làm tròn đến|Cách tính điểm/iu);
});

test('Lời lưu ý và thương hiệu chung nhất quán, nhận diện đúng ranh giới chữ', () => {
  const footer = renderToStaticMarkup(<SiteFooter />);
  assert.match(footer, /Huyền Cơ Tử Vi/u);
  assert.match(footer, /Nội dung luận giải được xây dựng theo hệ thống an sao và cách cục Tử Vi Đẩu Số, mang tính chất tham khảo và chiêm nghiệm\./u);
  clean(footer, 'shared footer');
  for (const text of ['AI', 'Luận giải AI', 'AI phân tích', '“AI”', 'AI—Luận giải']) assert.ok(aiLabel.test(text), text);
  for (const text of ['Tài', 'Mai', 'Hai', 'Giai', 'Hiện tại', 'Thái', 'THÁI', 'ai', 'Thai Phụ']) assert.ok(!aiLabel.test(text), text);
});

test('Luận Bát Tự giữ giọng tự nhiên ở đủ mười Nhật Chủ, năm xem và Đại Vận',()=>{
  for(let i=0;i<30;i++){
    const chart=generateBatTuChart({...BAT_TU_SAMPLE,day:1+i%28,timeIndex:i%13,exactTime:undefined,gender:i%2?'male':'female'});
    for(const year of [2026,2027]){
      const report=generateBatTuReport(chart,year,i%9);
      for(const text of strings(report))clean(text,`Bát Tự ${i}, ${year}`);
      const html=renderToStaticMarkup(<BatTuReading report={report}/>);
      clean(html,'Bát Tự hiển thị');
      assert.doesNotMatch(html,/chia (?:ba|3) quỹ|đặt vé|hóa đơn|cuộc gọi nhỡ|nhận thêm dự án/iu);
    }
  }
});
