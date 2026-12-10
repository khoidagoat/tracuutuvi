export interface GeminiFailure {
  code: string;
  message: string;
  httpStatus: number;
  providerStatus?: string;
  reason?: string;
  retrySeconds?: number;
}
const statuses = new Set(['INVALID_ARGUMENT','FAILED_PRECONDITION','UNAUTHENTICATED','PERMISSION_DENIED','NOT_FOUND','RESOURCE_EXHAUSTED','INTERNAL','UNAVAILABLE','DEADLINE_EXCEEDED']);
const reasons = new Set(['API_KEY_INVALID','API_KEY_EXPIRED','API_KEY_SERVICE_BLOCKED','API_KEY_HTTP_REFERRER_BLOCKED','API_KEY_IP_ADDRESS_BLOCKED','SERVICE_DISABLED','BILLING_DISABLED','CONSUMER_INVALID','LOCATION_POLICY_VIOLATED']);
function record(value: unknown): Record<string, unknown> {
  return value !== null && typeof value === 'object' && !Array.isArray(value) ? value as Record<string, unknown> : {};
}
function retryDelay(value: unknown): number | undefined {
  if (typeof value !== 'string' || !/^\d+(?:\.\d+)?s?$/.test(value)) return undefined;
  const seconds = Math.ceil(Number(value.replace(/s$/,'')));
  return seconds > 0 && seconds <= 86400 ? seconds : undefined;
}
export function classifyGeminiFailure(httpStatus: number, payload: unknown, retryAfter?: string | null): GeminiFailure {
  const error = record(record(payload).error);
  const details = Array.isArray(error.details) ? error.details.map(record) : [];
  const reason = details.map(detail=>detail.reason).find((value): value is string=>typeof value==='string' && reasons.has(value));
  const providerStatus = typeof error.status === 'string' && statuses.has(error.status) ? error.status : undefined;
  const retrySeconds = retryDelay(retryAfter) ?? details.map(detail=>retryDelay(detail.retryDelay)).find(Boolean);
  const base = { httpStatus, ...(providerStatus ? {providerStatus} : {}), ...(reason ? {reason} : {}), ...(retrySeconds ? {retrySeconds} : {}) };
  // Chỉ dùng nội dung thô để phân loại. Không đưa message, URL, key hay metadata của Google ra log/giao diện.
  const text = typeof error.message==='string' ? error.message : '';
  if (httpStatus===401 || reason==='API_KEY_INVALID' || reason==='API_KEY_EXPIRED' || /api key (?:not valid|is invalid|expired)/i.test(text)) return { ...base,code:'AI_KEY_INVALID',message:'Khóa Gemini chưa hợp lệ hoặc đã hết hiệu lực. Quản trị viên cần kiểm tra lại khóa API trong cấu hình Vercel.' };
  if (reason==='SERVICE_DISABLED') return { ...base,code:'AI_SERVICE_DISABLED',message:'Dịch vụ Gemini chưa được bật cho dự án Google đang dùng. Quản trị viên cần kiểm tra quyền sử dụng API của dự án.' };
  if (reason==='BILLING_DISABLED') return { ...base,code:'AI_BILLING_REQUIRED',message:'Google yêu cầu kiểm tra trạng thái thanh toán hoặc hạn mức của dự án đang dùng. Quản trị viên cần xem cấu hình tài khoản Google.' };
  if (httpStatus===403) return { ...base,code:'AI_ACCESS_DENIED',message:'Google đang từ chối quyền truy cập Gemini của dự án hoặc khóa API này. Quản trị viên cần kiểm tra quyền, giới hạn của khóa và khu vực được hỗ trợ.' };
  if (httpStatus===404) return { ...base,code:'AI_MODEL_NOT_FOUND',message:'Model Gemini đang cấu hình không tồn tại hoặc không hỗ trợ cách gọi này. Quản trị viên cần cập nhật model được cấp quyền sử dụng.' };
  if (httpStatus===429) {
    const violations = details.flatMap(detail=>Array.isArray(detail.violations) ? detail.violations.map(record) : []);
    const zeroQuota = violations.some(item=>typeof item.quotaValue==='string' && /^0(?:\.0+)?$/.test(item.quotaValue));
    const dailyQuota = violations.some(item=>typeof item.quotaId==='string' && /perday/i.test(item.quotaId));
    return { ...base,code:zeroQuota ? 'AI_QUOTA_UNAVAILABLE' : dailyQuota ? 'AI_DAILY_QUOTA' : 'AI_QUOTA_LIMIT',
      message:zeroQuota ? 'Model đang dùng chưa có hạn mức Gemini khả dụng cho dự án này. Quản trị viên cần kiểm tra quota trong Google AI Studio.'
        : dailyQuota ? 'Dự án Gemini đã chạm hạn mức theo ngày. Bạn có thể thử lại khi Google cấp lại hạn mức; các luận giải nền vẫn dùng được.'
          : `Dự án Gemini đang chạm giới hạn lượt gọi hoặc số token.${retrySeconds ? ` Bạn thử lại sau khoảng ${retrySeconds} giây nhé.` : ' Bạn chờ một lúc rồi thử lại nhé.'}` };
  }
  if (httpStatus===400) return { ...base,code:'AI_REQUEST_REJECTED',message:'Gemini không chấp nhận cấu hình yêu cầu hiện tại. Quản trị viên cần kiểm tra model, tham số và điều kiện sử dụng của dự án Google.' };
  if (httpStatus>=500) return { ...base,code:'AI_PROVIDER_UNAVAILABLE',message:'Dịch vụ Gemini đang gặp lỗi hoặc quá tải. Bạn thử lại sau nhé; toàn bộ luận giải nền vẫn sẵn sàng.' };
  return { ...base,code:'AI_PROVIDER_ERROR',message:'Gemini chưa xử lý được yêu cầu. Quản trị viên có thể xem mã lỗi an toàn trong log Vercel để xác định nguyên nhân.' };
}
export async function readGeminiFailure(response: Response): Promise<GeminiFailure> {
  let payload: unknown;
  try { payload=await response.json(); } catch { /* Non-JSON error pages still have a useful HTTP status. */ }
  return classifyGeminiFailure(response.status,payload,response.headers.get('retry-after'));
}
export function logGeminiFailure(failure: GeminiFailure, model: string): void {
  console.warn('[tuvi-ai]', JSON.stringify({code:failure.code,httpStatus:failure.httpStatus,providerStatus:failure.providerStatus,reason:failure.reason,retrySeconds:failure.retrySeconds,model}));
}
