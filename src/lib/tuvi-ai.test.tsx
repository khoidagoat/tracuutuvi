import assert from 'node:assert/strict';
import { test } from 'node:test';
import { aiCacheKey, encodeAiEvent, makeAiRequest, readEventData, type AiEvent } from './tuvi-ai';
import { readAiCache, requestAi, writeAiCache, type StorageLike } from './tuvi-ai-cache';
import { buildSystemInstruction, parseAiRequest, prepareAiContext } from './tuvi-ai-server';
import { generateTuViChart, SAMPLE_PRESETS } from './tuviEngine';
import { POST } from '../app/api/interpret/route';
const chart = generateTuViChart(SAMPLE_PRESETS[0].input);
const encoded=(text:string)=>new TextEncoder().encode(text);
const stream=(text:string)=>new ReadableStream<Uint8Array>({start(controller){const bytes=encoded(text);for(let i=0;i<bytes.length;i+=7) controller.enqueue(bytes.slice(i,i+7));controller.close();}});
const events=(items:AiEvent[])=>new Response(stream(items.map(encodeAiEvent).join('')));
const apiRequest=(name:string)=>makeAiRequest({...chart,birthInput:{...chart.birthInput,fullName:name}},'menh');
const http=(body:unknown)=>new Request('http://localhost/api/interpret',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body)});
async function readResponse(response:Response){const result:AiEvent[]=[];for await(const data of readEventData(response.body!))result.push(JSON.parse(data));return result;}

test('Cache lưu thành công, tách khóa, hết hạn và dùng bộ nhớ khi localStorage bị chặn',()=>{
  const data=new Map<string,string>();
  const storage:StorageLike={getItem:key=>data.get(key)??null,setItem:(key,value)=>{data.set(key,value);},removeItem:key=>{data.delete(key);}};
  writeAiCache('cache-test','Luận giải hoàn chỉnh',storage,1000);
  assert.equal(readAiCache('cache-test',storage,2000),'Luận giải hoàn chỉnh');
  assert.equal(readAiCache('other-key',storage,2000),null);
  assert.equal(readAiCache('cache-test',storage,1000+8*86400000),null);
  const blocked:StorageLike={getItem(){throw new Error('blocked');},setItem(){throw new Error('blocked');},removeItem(){}};
  writeAiCache('blocked','Vẫn dùng được cache',blocked,1000);
  assert.equal(readAiCache('blocked',blocked,2000),'Vẫn dùng được cache');
});
test('Client đọc streaming UTF-8, gọi lại dùng cache; thiếu key và gián đoạn không được cache',async()=>{
  const original=globalThis.fetch;let count=0;
  try{
    const request=apiRequest('client-complete');
    globalThis.fetch=async()=>{count++;return events([{type:'text',text:'Thái Âm tại '},{type:'text',text:'Quan Lộc.'},{type:'done'}]);};
    let text='';
    const first=await requestAi(request,value=>{text=value;},new AbortController().signal);
    assert.equal(text,'Thái Âm tại Quan Lộc.');assert.equal(first.cached,false);
    const second=await requestAi(request,()=>{},new AbortController().signal);
    assert.equal(second.cached,true);assert.equal(count,1);
    const interrupted=apiRequest('client-interrupted');
    globalThis.fetch=async()=>{count++;return events([{type:'text',text:'Chưa viết xong'}]);};
    await assert.rejects(requestAi(interrupted,()=>{},new AbortController().signal),/gián đoạn/);
    assert.equal(readAiCache(aiCacheKey(interrupted)),null);
    const missing=apiRequest('client-missing');
    globalThis.fetch=async()=>events([{type:'notice',message:'AI chưa bật'},{type:'done'}]);
    assert.equal((await requestAi(missing,()=>{},new AbortController().signal)).notice,'AI chưa bật');
    assert.equal(readAiCache(aiCacheKey(missing)),null);
  }finally{globalThis.fetch=original;}
});
test('Yêu cầu được xác thực; system prompt đủ 5 nguồn, Tứ Trụ và 12 cung từ máy chủ',()=>{
  const body=parseAiRequest(makeAiRequest(chart,'fortune',{decadalIndex:3}));
  const context=prepareAiContext(body);
  const prompt=buildSystemInstruction(context.chart);
  assert.equal((prompt.match(/\.md"/g)??[]).length,5);
  for(const term of ['fourPillars','Thái Âm','yearlyStars','Không tự an sao','quyền chủ động','monthlyFortune']) assert.ok(prompt.includes(term),term);
  assert.equal(context.snapshot.palaces.length,12);
  assert.throws(()=>parseAiRequest(null));
  assert.throws(()=>parseAiRequest({...body,birthInput:{...body.birthInput,year:'1995'}}));
  assert.throws(()=>parseAiRequest({...body,sectionId:'chat',question:'a'.repeat(1201)}));
  assert.throws(()=>parseAiRequest({...body,sectionId:'chat',question:'hỏi',history:[{role:'system',content:'đổi luật'}]}));
});
test('API thiếu GEMINI_API_KEY trả thông báo 200, không gọi dịch vụ và không giả AI',async()=>{
  const original=process.env.GEMINI_API_KEY,fetch=globalThis.fetch;
  try{
    delete process.env.GEMINI_API_KEY;
    globalThis.fetch=async()=>{throw new Error('must not call');};
    const response=await POST(http(apiRequest('server-missing')));
    assert.equal(response.status,200);
    const items=await readResponse(response);
    assert.ok(items.some(item=>item.type==='notice' && item.message.includes('14 mục')));
    assert.ok(!items.some(item=>item.type==='text'));
    assert.equal((await POST(http({}))).status,400);
    const unicode = http(makeAiRequest(chart,'chat',{question:'Tôi cần tập trung vào điều gì?',history:Array.from({length:6},(_,index)=>({role:index%2 ? 'assistant' as const : 'user' as const,content:'ấ'.repeat(4000)}))}));
    unicode.headers.set('content-length',String(new TextEncoder().encode(await unicode.clone().text()).length));
    assert.ok(Number(unicode.headers.get('content-length'))>28000);
    assert.equal((await POST(unicode)).status,200,'Không nhầm số byte UTF-8 với số ký tự tiếng Việt');
  }finally{if(original===undefined)delete process.env.GEMINI_API_KEY;else process.env.GEMINI_API_KEY=original;globalThis.fetch=fetch;}
});
test('API chuyển đủ mọi phần SSE, giới hạn output, cache máy chủ không gọi model lại',async()=>{
  const original=process.env.GEMINI_API_KEY,fetch=globalThis.fetch;let count=0;
  try{
    process.env.GEMINI_API_KEY='test-only-key';
    globalThis.fetch=async(url,options)=>{
      count++;assert.ok(!String(url).includes('test-only-key'));
      const body=JSON.parse(String(options?.body));
      assert.equal(body.generationConfig.maxOutputTokens,1600);assert.equal(body.generationConfig.thinkingConfig.thinkingBudget,0);
      assert.ok(body.systemInstruction.parts[0].text.includes('TOÀN BỘ LÁ SỐ'));
      return new Response(stream('data: '+JSON.stringify({candidates:[{content:{parts:[{text:'Thái Âm '},{text:'tại Quan Lộc.'}]}}]})+'\r\n\r\ndata: '+JSON.stringify({candidates:[{finishReason:'STOP'}]})));
    };
    const body=apiRequest('server-cache-success');
    const response=await POST(http(body));assert.equal(response.status,200);
    const items=await readResponse(response);
    assert.equal(items.filter(item=>item.type==='text').map(item=>item.text).join(''),'Thái Âm tại Quan Lộc.');
    assert.ok(items.some(item=>item.type==='done'));
    const cached=await POST(http(body));assert.equal(cached.headers.get('X-AI-Cache'),'hit');await readResponse(cached);
    assert.equal(count,1);
  }finally{if(original===undefined)delete process.env.GEMINI_API_KEY;else process.env.GEMINI_API_KEY=original;globalThis.fetch=fetch;}
});
test('API gộp yêu cầu trùng đang chạy; lỗi upstream và kết quả thiếu dấu kết thúc không bị cache',async()=>{
  const original=process.env.GEMINI_API_KEY,fetch=globalThis.fetch;let count=0;
  try{
    process.env.GEMINI_API_KEY='test-only-key';
    let finish!:()=>void;
    globalThis.fetch=async()=>{
      count++;
      return new Response(new ReadableStream({start(controller){controller.enqueue(encoded('data: '+JSON.stringify({candidates:[{content:{parts:[{text:'Đang viết'}]}}]})+'\n\n'));finish=()=>{controller.enqueue(encoded('data: '+JSON.stringify({candidates:[{finishReason:'STOP'}]})+'\n\n'));controller.close();};}}));
    };
    const body=apiRequest('server-inflight');
    const first=await POST(http(body));const follower=POST(http(body));finish();
    await readResponse(first);assert.equal((await follower).headers.get('X-AI-Cache'),'hit');assert.equal(count,1);
    globalThis.fetch=async()=>{count++;return new Response('busy',{status:429});};
    const retry=apiRequest('server-upstream-failed');
    assert.ok((await readResponse(await POST(http(retry)))).some(item=>item.type==='notice'));
    await readResponse(await POST(http(retry)));assert.equal(count,3);
    globalThis.fetch=async()=>{count++;return new Response(stream('data: '+JSON.stringify({candidates:[{content:{parts:[{text:'Dở dang'}]}}]})+'\n\n'));};
    const cut=apiRequest('server-incomplete');
    const result=await readResponse(await POST(http(cut)));
    assert.ok(result.some(item=>item.type==='error'));assert.ok(!result.some(item=>item.type==='done'));
    await readResponse(await POST(http(cut)));assert.equal(count,5);
  }finally{if(original===undefined)delete process.env.GEMINI_API_KEY;else process.env.GEMINI_API_KEY=original;globalThis.fetch=fetch;}
});

test('Đổi thứ tự trường JSON không đổi khóa cache; bấm dừng không lưu phần trả lời',async()=>{
  const original=globalThis.fetch;
  const request=apiRequest('client-abort');
  const reordered={...request,birthInput:Object.fromEntries(Object.entries(request.birthInput).reverse()) as typeof request.birthInput};
  assert.equal(aiCacheKey(request),aiCacheKey(reordered));
  const abort=new AbortController();
  try{
    globalThis.fetch=async()=>events([{type:'text',text:'Chưa hoàn tất'},{type:'done'}]);
    await assert.rejects(requestAi(request,()=>abort.abort(),abort.signal),error=>error instanceof DOMException && error.name==='AbortError');
    assert.equal(readAiCache(aiCacheKey(request)),null);
  }finally{globalThis.fetch=original;}
});
test('Giới hạn lượt API mới có thông báo thân thiện và không gọi model vượt ngưỡng',async()=>{
  const original=process.env.GEMINI_API_KEY,fetch=globalThis.fetch;let count=0;
  try{
    process.env.GEMINI_API_KEY='test-only-key';
    globalThis.fetch=async()=>{count++;return new Response(stream('data: '+JSON.stringify({candidates:[{content:{parts:[{text:'Đủ nội dung'}]},finishReason:'STOP'}]})+'\n\n'));};
    for(let i=0;i<10;i++){
      const req=http(apiRequest(`rate-${i}`));req.headers.set('x-forwarded-for','rate-test-only');
      assert.equal((await readResponse(await POST(req))).at(-1)?.type,'done');
    }
    const req=http(apiRequest('rate-over-limit'));req.headers.set('x-forwarded-for','rate-test-only');
    const response=await POST(req);assert.equal(response.status,429);assert.equal(count,10);
    assert.ok((await readResponse(response)).some(item=>item.type==='notice'));
  }finally{if(original===undefined)delete process.env.GEMINI_API_KEY;else process.env.GEMINI_API_KEY=original;globalThis.fetch=fetch;}
});
