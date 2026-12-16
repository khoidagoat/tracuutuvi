import {Heart,Sparkles,ArrowUpRight} from 'lucide-react';
import type {SpouseReport} from '@/lib/tuvi-spouse';
import {LoveTimingWindow} from '../PersonalPalaceDetails';
import ReadingBasis from '../ReadingBasis';

export default function SpouseReading({report}:{report:SpouseReport}){
  return <div className="space-y-6" data-spouse-results>
    <section className="reading-card p-6 sm:p-8" data-spouse-block="hero">
      <p className="reading-label flex items-center gap-2"><Heart className="h-4 w-4"/>HỒ SƠ DUYÊN SỐ · {report.name}</p>
      <h1 className="mt-4 font-serif text-3xl leading-tight sm:text-5xl">Bạn đời &amp; Vận duyên</h1>
      <p className="mt-3 text-sm leading-7 text-slate-400">Hiểu hình mẫu {report.role}, cách hai người ảnh hưởng tới nhau và những năm thuận để mở lòng.</p>
      <h2 className="mt-6 font-serif text-2xl text-amber-200" data-spouse-rhythm>{report.rhythm}</h2>
      <p className="mt-2 max-w-3xl text-sm leading-7 text-slate-300">{report.rhythmReason}</p>
      <div className="mt-5 flex flex-wrap gap-2">{report.keywords.map(word=><span key={word} className="reading-body-badge">{word}</span>)}</div>
      <p className="mt-4 text-sm leading-7 text-slate-300" data-spouse-basis>{report.basis.summary}.</p>
      <p className="mt-4 text-xs leading-6 text-slate-400">Hình mẫu trong lá số là một góc tham khảo; sự phù hợp còn cần thời gian tìm hiểu con người thực tế.</p>
    </section>
    <section className="space-y-4" aria-labelledby="spouse-portrait" data-spouse-block="portrait">
      <h2 id="spouse-portrait" className="font-serif text-2xl font-semibold">Chân dung bạn đời tương lai</h2>
      <div className="grid items-start gap-4 lg:grid-cols-2">{report.cards.map(card=><article key={card.id} className="reading-card p-5 sm:p-6" data-spouse-card={card.id}>
        <h3 className="flex items-start gap-2 text-base font-semibold text-amber-200"><Sparkles className="mt-1 h-4 w-4 shrink-0"/>{card.title}</h3>
        {card.label&&<p className="reading-body-badge mt-3 inline-block" data-appearance-label>{card.label}</p>}
        <div className="mt-3 space-y-3 text-sm leading-7 text-slate-300">{card.text.split(/\n\n+/).map((p,i)=><p key={i}>{p}</p>)}</div>
        <ReadingBasis basis={card.readingBasis}>
          <p className="mt-4 font-semibold">Các sao bổ sung đã xét</p>
          <ul className="mt-2 list-disc pl-4">{[...new Set(card.evidence)].map(text=><li key={text}>{text}</li>)}</ul>
        </ReadingBasis>
      </article>)}</div>
    </section>
    <section className="reading-card p-5 sm:p-7" aria-labelledby="spouse-influences" data-spouse-block="influences">
      <h2 id="spouse-influences" className="font-serif text-2xl font-semibold">Tương tác ngầm giữa bạn &amp; Bạn đời</h2>
      <p className="mt-3 text-sm leading-7 text-slate-400">Can cung Mệnh và Phu Thê cho thấy cách trao và nhận trong tình cảm: điều gì giúp hai người gần nhau, điều gì dễ khiến sự quan tâm trở thành sức ép.</p>
      <div className="mt-5 grid gap-5 lg:grid-cols-2">{report.interactions.map(direction=><div key={direction.id} data-spouse-direction={direction.id}>
        <h3 className="font-semibold text-amber-200 flex items-center gap-2"><ArrowUpRight className="h-4 w-4"/>{direction.title}</h3>
        <p className="mt-1 text-xs leading-6 text-slate-400">Phi Hóa từ Can {direction.stem} của cung {direction.from}</p>
        <div className="mt-3 space-y-3">{direction.effects.filter(effect=>effect.relevant).map(effect=><article key={effect.mutagen} className="reading-inset rounded-xl p-4">
          <h4 className="text-sm font-semibold">Hóa {effect.mutagen} · {effect.palace}</h4>
          <p className="mt-2 text-sm leading-7 text-slate-300">{effect.text}</p>
          <p className="mt-2 text-xs leading-6 text-slate-400">{effect.star} tại {effect.palace}, {effect.branch}</p>
        </article>)}</div>
        {!direction.effects.some(effect=>effect.relevant)&&<p className="mt-3 text-sm leading-7 text-slate-300">{direction.id==='self-to-partner'?'Tứ Hóa từ Mệnh không hội vào Phu Thê, Phúc Đức hay Thiên Di.':'Tứ Hóa từ Phu Thê không hội vào Mệnh, Thân, Tài Bạch hay Quan Lộc.'} Quan hệ tình cảm cần được nhìn thêm ở các sao gốc tại Mệnh–Phu Thê.</p>}
        <details className="mt-3 text-xs leading-6 text-slate-400"><summary className="cursor-pointer">Xem đủ bốn vị trí Phi Hóa</summary>
          <ul className="mt-2 list-disc pl-4">{direction.effects.map(effect=><li key={effect.mutagen}>Can {effect.stem} · {effect.star} Hóa {effect.mutagen} tại {effect.palace} ({effect.branch})</li>)}</ul>
        </details>
      </div>)}</div>
    </section>
    <section className="reading-card p-5 sm:p-7" data-spouse-block="timing">
      <LoveTimingWindow years={report.years} showBars/>
    </section>
  </div>;
}
