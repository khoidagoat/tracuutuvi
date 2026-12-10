import fs from 'node:fs';
import path from 'node:path';
import { NextRequest } from 'next/server';

interface InterpretRequestBody {
  fullName?: string;
  genderText?: string;
  solarDateText?: string;
  lunarDateText?: string;
  yearlyCanChi?: string;
  napAm?: string;
  fiveElementsClass?: string;
  elementRelation?: string;
  yinYangHarmony?: string;
  bodyPalaceName?: string;
  viewYear?: number;
  viewYearCanChi?: string;
  nominalAge?: number;
  selectedPalace?: {
    name: string;
    canChi: string;
    majorStars: string[];
    leftStars: string[];
    rightStars: string[];
    decadalRange: [number, number];
  };
  overview?: {
    patterns: string[];
    strengths: string[];
    challenges: string[];
    advice: string[];
  };
  fortune?: {
    decadalAnalysis: string;
    yearlyAnalysis: string;
    guidance: {
      work: string;
      finance: string;
      health: string;
    };
  };
}

const KNOWLEDGE_FILES = [
  'nguy_n_l_m_nh_c_c_c_c_v_ng_sao.md',
  't_i_n_14_ch_nh_tinh.md',
  'h_th_ng_ph_tinh_s_t_tinh.md',
  'tuy_n_t_p_c_ch_c_c_kinh_i_n.md',
  't_h_a_quy_t_c_lu_n_v_n_h_n.md',
];

let cachedKnowledgeContext: string | null = null;

function loadTuViKnowledgeContext(): string {
  if (cachedKnowledgeContext !== null) return cachedKnowledgeContext;

  const baseDir = path.join(process.cwd(), 'tuvi-knowledge');
  const snippets: string[] = [];

  for (const file of KNOWLEDGE_FILES) {
    try {
      const fullPath = path.join(baseDir, file);
      if (fs.existsSync(fullPath)) {
        const content = fs.readFileSync(fullPath, 'utf8');
        // Read each source completely so later stars and rules remain available.
        snippets.push(content.trim());
      }
    } catch {
      // Ignore individual file read failures
    }
  }

  cachedKnowledgeContext = snippets.join('\n\n---\n\n');
  return cachedKnowledgeContext;
}

function buildSystemInstruction(): string {
  const knowledge = loadTuViKnowledgeContext();
  return `Bạn là chuyên gia Tử Vi Đẩu Số Việt Nam (tham khảo hệ phái Tử Vi Hàm Số - Nguyễn Phát Lộc & Tử Vi Nghiệm Lý - Cụ Thiên Lương).

NGUYÊN TẮC LUẬN GIẢI BẮT BUỘC:
1. Luôn chỉ rõ cung nào, bộ sao nào, trạng thái Miếu/Vượng/Đắc/Bình/Hãm và Tứ Hóa nào tạo nên nhận định.
2. Không bao giờ luận chính tinh tách rời trạng thái Miếu/Vượng/Đắc/Hãm và Lục Cát / Lục Sát / Tuần - Triệt đi kèm.
3. Thứ tự ưu tiên xem vận hạn: Lá số gốc (Tiên thiên) -> Đại vận 10 năm -> Lưu Niên / Tiểu Hạn (1 năm).
4. Giọng văn trang nhã, khách quan, tuyệt đối không mê tín, không hù dọa hay phán xét định mệnh tuyệt đối; mọi tổ hợp thử thách (Sát tinh, Hóa Kỵ, Hãm địa) đều chuyển hóa thành cảnh báo rủi ro thực tế và lời khuyên hành động cụ thể.

TÀI LIỆU NỀN TẢNG THAM CHIẾU:
${knowledge}`;
}

function buildUserPrompt(body: InterpretRequestBody): string {
  const palaceInfo = body.selectedPalace
    ? `Cung đang xem: ${body.selectedPalace.name} (${body.selectedPalace.canChi}), Chính tinh: ${
        body.selectedPalace.majorStars.join(', ') || 'Vô Chính Diệu'
      }, Cát tinh: ${body.selectedPalace.leftStars.join(', ') || 'Không'}, Sát tinh: ${
        body.selectedPalace.rightStars.join(', ') || 'Không'
      }, Đại vận ${body.selectedPalace.decadalRange[0]}-${body.selectedPalace.decadalRange[1]} tuổi.`
    : '';

  return `Hãy luận giải chuyên sâu lá số sau bằng tiếng Việt theo 4 phần rõ ràng:
1. Tổng quan Bản Mệnh, Tương quan Mệnh–Cục & Cách Cục nổi bật
2. Điểm mạnh cốt lõi
3. Thách thức & rủi ro cần lưu ý
4. Định hướng vận hạn năm ${body.viewYear ?? 2026} (${body.viewYearCanChi ?? 'Bính Ngọ'}) về Công việc, Tài chính, Sức khỏe và Lời khuyên hành động.

Dữ liệu lá số:
- Đương số: ${body.fullName ?? 'Ẩn danh'} (${body.genderText ?? ''})
- Sinh: Dương lịch ${body.solarDateText ?? ''} | ${body.lunarDateText ?? ''} | Năm ${body.yearlyCanChi ?? ''}
- Bản mệnh: ${body.napAm ?? ''} | Cục: ${body.fiveElementsClass ?? ''} (${body.elementRelation ?? ''})
- Âm Dương: ${body.yinYangHarmony ?? ''} | Thân cư: ${body.bodyPalaceName ?? ''}
- Năm xem hạn: ${body.viewYear ?? 2026} (${body.viewYearCanChi ?? 'Bính Ngọ'}), ${body.nominalAge ?? ''} tuổi âm.
- Cách cục nhận diện: ${(body.overview?.patterns ?? []).join('; ')}
- ${palaceInfo}`;
}

function buildRuleBasedFallbackStream(body: InterpretRequestBody): string {
  const name = body.fullName || 'Đương số';
  const patterns = (body.overview?.patterns ?? []).join(', ') || 'Trung hòa';
  const strengths = (body.overview?.strengths ?? []).map((s) => `- ${s}`).join('\n');
  const challenges = (body.overview?.challenges ?? []).map((c) => `- ${c}`).join('\n');
  const advice = (body.overview?.advice ?? []).map((a) => `- ${a}`).join('\n');
  const palace = body.selectedPalace;

  return [
    `### Luận Giải Tổng Hợp — ${name}`,
    `**Bản mệnh & Cách cục:** ${body.napAm ?? ''} · ${body.fiveElementsClass ?? ''} (${body.elementRelation ?? ''}). ${body.yinYangHarmony ?? ''}, Thân cư **${body.bodyPalaceName ?? ''}**. Cách cục nổi bật: **${patterns}**.`,
    palace
      ? `\n**Trọng tâm cung ${palace.name} (${palace.canChi}):** Chính tinh ${
          palace.majorStars.join(', ') || 'Vô Chính Diệu'
        }. Cát tinh hỗ trợ: ${palace.leftStars.slice(0, 5).join(', ') || 'Ít'}.`
      : '',
    `\n**Điểm mạnh nổi bật:**\n${strengths || '- Nền khí ổn định, có khả năng tự chủ.'}`,
    `\n**Thách thức cần lưu tâm:**\n${challenges || '- Giữ kỷ luật và sự điềm tĩnh trước biến động.'}`,
    `\n**Định hướng năm ${body.viewYear ?? 2026} (${body.viewYearCanChi ?? 'Bính Ngọ'}):**`,
    `- **Công việc:** ${body.fortune?.guidance.work ?? 'Tập trung củng cố năng lực lõi.'}`,
    `- **Tài chính:** ${body.fortune?.guidance.finance ?? 'Quản trị dòng tiền an toàn.'}`,
    `- **Sức khỏe:** ${body.fortune?.guidance.health ?? 'Cân bằng nghỉ ngơi và vận động.'}`,
    `\n**Lời khuyên hành động:**\n${advice || '- Kiên định mục tiêu dài hạn và trân trọng quý nhân đồng hành.'}`,
    `\n_Lưu ý: Đang chạy ở chế độ Rule-based cục bộ (tham chiếu khung nguyên lý từ 5 tài liệu tuvi-knowledge). Thêm biến môi trường \`GEMINI_API_KEY\` để kích hoạt streaming trực tiếp từ Gemini API._`,
  ]
    .filter(Boolean)
    .join('\n');
}

export async function POST(request: NextRequest) {
  let body: InterpretRequestBody;
  try {
    body = (await request.json()) as InterpretRequestBody;
  } catch {
    return new Response('Dữ liệu yêu cầu không hợp lệ.', { status: 400 });
  }

  const apiKey = process.env.GEMINI_API_KEY;
  const encoder = new TextEncoder();

  if (apiKey) {
    try {
      const geminiRes = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:streamGenerateContent?alt=sse&key=${encodeURIComponent(
          apiKey
        )}`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            systemInstruction: {
              parts: [{ text: buildSystemInstruction() }],
            },
            contents: [{ role: 'user', parts: [{ text: buildUserPrompt(body) }] }],
            generationConfig: { temperature: 0.7, maxOutputTokens: 1600 },
          }),
        }
      );

      if (geminiRes.ok && geminiRes.body) {
        const reader = geminiRes.body.getReader();
        const decoder = new TextDecoder();

        const stream = new ReadableStream({
          async start(controller) {
            let buffer = '';
            try {
              while (true) {
                const { done, value } = await reader.read();
                if (done) break;
                buffer += decoder.decode(value, { stream: true });
                const lines = buffer.split('\n');
                buffer = lines.pop() ?? '';

                for (const line of lines) {
                  const trimmed = line.trim();
                  if (!trimmed.startsWith('data:')) continue;
                  const payload = trimmed.slice(5).trim();
                  if (!payload || payload === '[DONE]') continue;
                  try {
                    const parsed = JSON.parse(payload) as {
                      candidates?: Array<{ content?: { parts?: Array<{ text?: string }> } }>;
                    };
                    const text = parsed.candidates?.[0]?.content?.parts?.[0]?.text;
                    if (text) controller.enqueue(encoder.encode(text));
                  } catch {
                    // Ignore partial SSE JSON chunk
                  }
                }
              }
            } finally {
              controller.close();
            }
          },
        });

        return new Response(stream, {
          headers: {
            'Content-Type': 'text/plain; charset=utf-8',
            'Cache-Control': 'no-cache, no-transform',
          },
        });
      }
    } catch {
      // Fall through cleanly to rule-based streaming fallback
    }
  }

  const fallbackText = buildRuleBasedFallbackStream(body);
  const words = fallbackText.split(/(\s+)/);

  const fallbackStream = new ReadableStream({
    async start(controller) {
      const chunkSize = 6;
      for (let i = 0; i < words.length; i += chunkSize) {
        const slice = words.slice(i, i + chunkSize).join('');
        controller.enqueue(encoder.encode(slice));
        await new Promise((r) => setTimeout(r, 18));
      }
      controller.close();
    },
  });

  return new Response(fallbackStream, {
    headers: {
      'Content-Type': 'text/plain; charset=utf-8',
      'Cache-Control': 'no-cache, no-transform',
    },
  });
}
