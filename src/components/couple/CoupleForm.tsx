'use client';

import { ArrowLeftRight, ArrowRight, FlaskConical, Heart } from 'lucide-react';
import { previewDateConversion, TIME_BRANCH_OPTIONS } from '@/lib/tuviEngine';
import { sampleCouple, validateCouplePerson, type CoupleInput, type CouplePerson } from '@/lib/tuvi-couple-input';
import { VIEW_YEAR_CAN_CHI } from '../BirthChartForm';

function PersonFields({ side, value, onChange }: { side: 'A' | 'B'; value: CouplePerson; onChange: (value: CouplePerson) => void }) {
  const id = `couple-${side}`;
  const field = <K extends keyof CouplePerson>(key: K, next: CouplePerson[K]) => onChange({ ...value, [key]: next });
  const conversion = previewDateConversion(value);
  let validDate = conversion.valid;
  try { validateCouplePerson(value, `Người ${side}`); } catch { validDate = false; }
  return <fieldset className="couple-person">
    <legend><span className="couple-person-letter">{side}</span><span>Người {side}<small>{side === 'A' ? 'Bạn' : 'Người thương'}</small></span></legend>
    <div className="couple-person-fields">
      <div className="couple-field">
        <label htmlFor={`${id}-name`}>Họ và tên</label>
        <input id={`${id}-name`} name={`n${side === 'A' ? 1 : 2}`} autoComplete="off" maxLength={80} value={value.fullName} onChange={e => field('fullName', e.target.value)} placeholder={side === 'A' ? 'Tên của bạn' : 'Tên người thương'} />
      </div>
      <div className="couple-inline-fields">
        <div className="couple-field"><label htmlFor={`${id}-calendar`}>Loại lịch</label>
          <select id={`${id}-calendar`} value={value.calendarType} onChange={e => onChange({ ...value, calendarType: e.target.value as CouplePerson['calendarType'], day: e.target.value === 'lunar' ? Math.min(30, value.day) : value.day, isLeapMonth: false })}>
            <option value="solar">Dương lịch</option><option value="lunar">Âm lịch</option>
          </select>
        </div>
        <div className="couple-field"><label htmlFor={`${id}-gender`}>Giới tính</label>
          <select id={`${id}-gender`} value={value.gender} onChange={e => field('gender', e.target.value as CouplePerson['gender'])}><option value="male">Nam</option><option value="female">Nữ</option></select>
        </div>
      </div>
      <div className="couple-date-fields">
        <div className="couple-field"><label htmlFor={`${id}-day`}>Ngày sinh</label><select id={`${id}-day`} value={value.day} onChange={e => field('day', Number(e.target.value))}>
          {Array.from({ length: value.calendarType === 'lunar' ? 30 : 31 }, (_, i) => <option key={i + 1} value={i + 1}>{i + 1}</option>)}
        </select></div>
        <div className="couple-field"><label htmlFor={`${id}-month`}>Tháng</label><select id={`${id}-month`} value={value.month} onChange={e => field('month', Number(e.target.value))}>
          {Array.from({ length: 12 }, (_, i) => <option key={i + 1} value={i + 1}>{i + 1}</option>)}
        </select></div>
        <div className="couple-field"><label htmlFor={`${id}-year`}>Năm sinh</label><input id={`${id}-year`} type="number" required min={1901} max={2099} value={value.year || ''} onChange={e => field('year', Number(e.target.value))} /></div>
      </div>
      {value.calendarType === 'lunar' && <label className="couple-checkbox"><input type="checkbox" checked={value.isLeapMonth} onChange={e => field('isLeapMonth', e.target.checked)} />Tháng nhuận âm lịch</label>}
      <div className="couple-field"><label htmlFor={`${id}-hour`}>Giờ sinh · 12 canh giờ</label>
        <select id={`${id}-hour`} value={value.timeIndex} onChange={e => field('timeIndex', Number(e.target.value))}>
          {TIME_BRANCH_OPTIONS.map(hour => <option key={hour.index} value={hour.index}>{hour.label} ({hour.range})</option>)}
        </select>
      </div>
      <p className="couple-field-note">Tý sớm và Tý muộn được tách để tính đúng ngày sinh.</p>
      <div className="couple-conversion" aria-live="polite">
        {validDate ? <><span>Dương lịch <strong>{conversion.solarText}</strong></span><span>Âm lịch <strong>{conversion.lunarText}</strong></span></> : <span>Ngày sinh hoặc tháng nhuận chưa hợp lệ. Vui lòng kiểm tra lại.</span>}
      </div>
    </div>
  </fieldset>;
}

export default function CoupleForm({ input, onChange, onSubmit, error, dirty }: { input: CoupleInput; onChange: (value: CoupleInput) => void; onSubmit: () => void; error: string | null; dirty: boolean }) {
  return <section className="couple-form-card" aria-labelledby="couple-form-heading">
    <div className="couple-form-heading"><div><p className="reading-label">Bắt đầu từ hai người</p><h2 id="couple-form-heading" className="font-serif text-2xl font-semibold">Thông tin lá số cặp đôi</h2></div><Heart className="h-5 w-5 text-amber-300" /></div>
    <form onSubmit={e => { e.preventDefault(); onSubmit(); }}>
      <div className="couple-form-grid">
        <PersonFields side="A" value={input.personA} onChange={personA => onChange({ ...input, personA })} />
        <PersonFields side="B" value={input.personB} onChange={personB => onChange({ ...input, personB })} />
      </div>
      <div className="couple-form-toolbar">
        <div className="couple-field"><label htmlFor="couple-view-year">Năm xem vận hạn chung</label><input id="couple-view-year" type="number" required min={1920} max={2099} value={input.year || ''} onChange={e => onChange({ ...input, year: Number(e.target.value) })} /><span className="couple-field-note">{input.year >= 1920 && input.year <= 2099 ? VIEW_YEAR_CAN_CHI(input.year) : '1920–2099'}</span></div>
        <div className="couple-form-tools">
          <button type="button" className="couple-button" onClick={() => onChange({ ...input, personA: input.personB, personB: input.personA })}><ArrowLeftRight className="h-4 w-4" />Đảo vị trí A ↔ B</button>
          <button type="button" className="couple-button" onClick={() => onChange(sampleCouple(input.year))}><FlaskConical className="h-4 w-4" />Điền nhanh mẫu thử</button>
        </div>
        <button type="submit" className="couple-button couple-button-primary">Lập Lá Số Cặp Đôi<ArrowRight className="h-4 w-4" /></button>
      </div>
      {error && <p role="alert" className="couple-form-message text-rose-300">{error}</p>}
      {dirty && !error && <p role="status" className="couple-form-message text-amber-200">Thông tin vừa thay đổi. Bấm “Lập Lá Số Cặp Đôi” để cập nhật kết quả và link chia sẻ.</p>}
    </form>
  </section>;
}
