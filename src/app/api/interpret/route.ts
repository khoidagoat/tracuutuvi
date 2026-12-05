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

function buildPrompt(body: InterpretRequestBody): string {
  const palaceInfo = body.selectedPalace
    ? `Cung đang xem: ${body.selectedPalace.name} (${body.selectedPalace.canChi}), Chính tinh: ${
        body.selectedPalace.majorStars.join(', ') || 'Vô Chính Diệu'
      }, Cát tinh: ${body.selectedPalace.leftStars.join(', ') || 'Không'}, Sát tinh: ${
        body.selectedPalace.rightStars.join(', ') || 'Không'
      }, Đại vận ${body.selectedPalace.decadalRange[0]}-${body.selectedPalace.decadalRange[1]} tuổi.`
    : '';

  return `Bạn là chuyên gia Tử Vi Đẩu Số phương Đông, giọng văn trang nhã, khách quan, mang tính định hướng tích cực và thực tế.
Hãy luận giải chuyên sâu lá số sau bằng tiếng Việt theo bố cục rõ ràng gồm:
1. Tổng quan khí chất & Cách cục nổi bật
2. Điểm mạnh cốt lõi
3. Thách thức cần lưu ý
4. Định hướng vận hạn năm ${body.viewYear ?? 2026} (${body.viewYearCanChi ?? 'Bính Ngọ'}) về Công việc, Tài chính, Sức khỏe và Lời khuyên hành động.

Dữ liệu lá số:
- Đương số: ${body.fullName ?? 'Ẩn danh'} (${body.genderText ?? ''})
- Sinh: Dương lịch ${body.solarDateText ?? ''} | ${body.lunarDateText ?? ''} | Năm ${body.yearlyCanChi ?? ''}
- Bản mệnh: ${body.napAm ?? ''} | Cục: ${body.fiveElementsClass ?? ''} (${body.elementRelation ?? ''})
- Âm Dương: ${body.yinYangHarmony ?? ''} | Thân cư: ${body.bodyPalaceName ?? ''}
- Năm xem hạn: ${body.viewYear ?? 2026} (${body.viewYearCanChi ?? 'Bính Ngọ'}), ${body.nominalAge ?? ''} tuổi âm.
- Cách cục gợi ý: ${(body.overview?.patterns ?? []).join('; ')}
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
    `\n_Lưu ý: Đang chạy ở chế độ Rule-based cục bộ. Thêm biến môi trường \`GEMINI_API_KEY\` để kích hoạt streaming trực tiếp từ Gemini API._`,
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
            contents: [{ role: 'user', parts: [{ text: buildPrompt(body) }] }],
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

  // Rule-based streaming response (works out-of-the-box without API key)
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
