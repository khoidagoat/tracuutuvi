import assert from 'node:assert/strict';
import { test } from 'node:test';
import { classifyGeminiFailure, logGeminiFailure, readGeminiFailure } from './tuvi-ai-errors';
import { POST } from '../app/api/interpret/route';
import { makeAiRequest, readEventData, type AiEvent } from './tuvi-ai';
import { generateTuViChart, SAMPLE_PRESETS } from './tuviEngine';

test('Phân biệt khóa, quyền, dịch vụ, model, cấu hình, quota và lỗi máy chủ Gemini',()=>{
  const cases: Array<[number,unknown,string]> = [
    [400,{error:{message:'API key not valid. Please pass a valid API key.'}},'AI_KEY_INVALID'],
    [400,{error:{details:[{reason:'API_KEY_INVALID'}]}},'AI_KEY_INVALID'],
    [401,{},'AI_KEY_INVALID'],
    [403,{error:{status:'PERMISSION_DENIED',details:[{reason:'SERVICE_DISABLED'}]}},'AI_SERVICE_DISABLED'],
    [403,{error:{details:[{reason:'BILLING_DISABLED'}]}},'AI_BILLING_REQUIRED'],
    [403,{},'AI_ACCESS_DENIED'], [404,{},'AI_MODEL_NOT_FOUND'],
    [400,{error:{status:'INVALID_ARGUMENT'}},'AI_REQUEST_REJECTED'],
    [429,{error:{status:'RESOURCE_EXHAUSTED'}},'AI_QUOTA_LIMIT'],
    [429,{error:{details:[{violations:[{quotaValue:'0'}]}]}},'AI_QUOTA_UNAVAILABLE'],
    [429,{error:{details:[{violations:[{quotaId:'GenerateRequestsPerDayPerProjectPerModel-FreeTier'}]}]}},'AI_DAILY_QUOTA'],
    [503,{},'AI_PROVIDER_UNAVAILABLE'],
  ];
  for(const [status,payload,code] of cases) assert.equal(classifyGeminiFailure(status,payload).code,code);
});

test('Retry delay có giới hạn; lỗi HTML được xử lý; log không lộ key, message hay metadata',async()=>{
  assert.equal(classifyGeminiFailure(429,{error:{details:[{retryDelay:'12.2s'}]}}).retrySeconds,13);
  assert.equal(classifyGeminiFailure(429,{},'8').retrySeconds,8);
  assert.equal(classifyGeminiFailure(429,{},'999999999').retrySeconds,undefined);
  assert.equal((await readGeminiFailure(new Response('<html>unavailable</html>',{status:503}))).code,'AI_PROVIDER_UNAVAILABLE');
  const failure=classifyGeminiFailure(400,{error:{message:'API key not valid: PRIVATE_SECRET, chart Personal Name',status:'PRIVATE_SECRET',details:[{reason:'PRIVATE_SECRET',metadata:{apiKey:'PRIVATE_SECRET'}}]}});
  const original=console.warn;const logs:unknown[][]=[];
  try {console.warn=(...items)=>{logs.push(items);};logGeminiFailure(failure,'gemini-2.5-flash');} finally {console.warn=original;}
  assert.ok(!JSON.stringify(logs).includes('PRIVATE_SECRET'));
  assert.ok(!JSON.stringify(logs).includes('Personal Name'));
  assert.ok(!failure.message.includes('PRIVATE_SECRET'));
});

test('API trả đúng thông báo, header và log cho lỗi Google, không gọi model thay thế hoặc giấu lỗi quota',async()=>{
  const key=process.env.GEMINI_API_KEY,model=process.env.GEMINI_MODEL,fetch=globalThis.fetch,warn=console.warn;
  const logs:unknown[][]=[];let calls=0;
  const chart=generateTuViChart(SAMPLE_PRESETS[0].input);
  try {
    process.env.GEMINI_API_KEY='PRIVATE_TEST_SECRET';delete process.env.GEMINI_MODEL;
    console.warn=(...items)=>{logs.push(items);};
    const cases: Array<[number,unknown,string]> = [
      [400,{error:{details:[{reason:'API_KEY_INVALID'}],message:'PRIVATE_TEST_SECRET'}},'AI_KEY_INVALID'],
      [403,{error:{status:'PERMISSION_DENIED'}},'AI_ACCESS_DENIED'],
      [404,{error:{status:'NOT_FOUND'}},'AI_MODEL_NOT_FOUND'],
      [429,{error:{status:'RESOURCE_EXHAUSTED',details:[{retryDelay:'27s'}]}},'AI_QUOTA_LIMIT'],
      [503,{error:{status:'UNAVAILABLE'}},'AI_PROVIDER_UNAVAILABLE'],
    ];
    for(const [status,payload,code] of cases) {
      globalThis.fetch=async()=>{calls++;return Response.json(payload,{status});};
      const body=makeAiRequest({...chart,birthInput:{...chart.birthInput,fullName:`error-${code}`}},'overview');
      const response=await POST(new Request('http://localhost/api/interpret',{method:'POST',body:JSON.stringify(body)}));
      assert.equal(response.status,200);assert.equal(response.headers.get('X-AI-Error'),code);
      if(status===429) assert.equal(response.headers.get('Retry-After'),'27');
      const items:AiEvent[]=[];for await(const data of readEventData(response.body!))items.push(JSON.parse(data));
      assert.ok(items.some(item=>item.type==='notice' && item.code===code));
      assert.ok(!items.some(item=>item.type==='text'));
      assert.ok(!JSON.stringify(items).includes('PRIVATE_TEST_SECRET'));
    }
    assert.equal(calls,cases.length,'Không tự thử model khác gây thêm quota');
    assert.equal(logs.length,cases.length);
    assert.ok(!JSON.stringify(logs).includes('PRIVATE_TEST_SECRET'));
    assert.ok(!JSON.stringify(logs).includes('error-AI_'));
  } finally {
    globalThis.fetch=fetch;console.warn=warn;
    if(key===undefined)delete process.env.GEMINI_API_KEY;else process.env.GEMINI_API_KEY=key;
    if(model===undefined)delete process.env.GEMINI_MODEL;else process.env.GEMINI_MODEL=model;
  }
});

test('Tên model hỗ trợ prefix/space; chỉ Flash 2.5 mới nhận tham số tắt thinking',async()=>{
  const key=process.env.GEMINI_API_KEY,model=process.env.GEMINI_MODEL,fetch=globalThis.fetch;
  const chart=generateTuViChart(SAMPLE_PRESETS[0].input);
  try {
    process.env.GEMINI_API_KEY='test-only';let calls=0;
    for(const name of [' models/gemini-2.5-flash ','gemini-test-model']) {
      process.env.GEMINI_MODEL=name;
      globalThis.fetch=async(url,options)=>{
        calls++;assert.ok(!String(url).includes('models/models/'));
        const config=JSON.parse(String(options?.body)).generationConfig;
        assert.equal('thinkingConfig' in config,name.includes('2.5-flash'));
        return new Response('data: '+JSON.stringify({candidates:[{content:{parts:[{text:'Đã phân tích'}]},finishReason:'STOP'}]})+'\n\n');
      };
      const body=makeAiRequest({...chart,birthInput:{...chart.birthInput,fullName:`model-${calls}`}},'menh');
      const response=await POST(new Request('http://localhost/api/interpret',{method:'POST',body:JSON.stringify(body)}));
      const items:string[]=[];for await(const data of readEventData(response.body!))items.push(data);
      assert.ok(items.some(item=>item===JSON.stringify({type:'done'})));
    }
    process.env.GEMINI_MODEL='model/sai định dạng';
    const response=await POST(new Request('http://localhost/api/interpret',{method:'POST',body:JSON.stringify(makeAiRequest(chart,'career'))}));
    assert.equal(response.headers.get('X-AI-Error'),'AI_MODEL_CONFIG');assert.equal(calls,2);
  } finally {
    globalThis.fetch=fetch;
    if(key===undefined)delete process.env.GEMINI_API_KEY;else process.env.GEMINI_API_KEY=key;
    if(model===undefined)delete process.env.GEMINI_MODEL;else process.env.GEMINI_MODEL=model;
  }
});
