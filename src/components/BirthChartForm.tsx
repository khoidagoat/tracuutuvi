'use client';

import React, { useMemo } from 'react';
import { Calendar, Clock, Compass, Sparkles, User, Wand2 } from 'lucide-react';
import type { BirthInput, CalendarType, GenderCode } from '@/lib/tuviTypes';
import { previewDateConversion, SAMPLE_PRESETS, TIME_BRANCH_OPTIONS } from '@/lib/tuviEngine';

interface BirthChartFormProps {
  value: BirthInput;
  onChange: (next: BirthInput) => void;
  onSubmit: (input: BirthInput) => void;
  errorMsg?: string | null;
}

export const VIEW_YEAR_CAN_CHI = (year: number): string => {
  const stems = ['Canh', 'Tân', 'Nhâm', 'Quý', 'Giáp', 'Ất', 'Bính', 'Đinh', 'Mậu', 'Kỷ'];
  const branches = ['Thân', 'Dậu', 'Tuất', 'Hợi', 'Tý', 'Sửu', 'Dần', 'Mão', 'Thìn', 'Tỵ', 'Ngọ', 'Mùi'];
  return `${stems[((year % 10) + 10) % 10]} ${branches[((year % 12) + 12) % 12]}`;
};

const VIEW_YEAR_OPTIONS = Array.from({ length: 11 }, (_, idx) => {
  const y = 2022 + idx; // 2022..2032, prominently featuring 2024..2030
  return {
    year: y,
    label: `${y} - ${VIEW_YEAR_CAN_CHI(y)}`,
  };
});

export default function BirthChartForm({ value, onChange, onSubmit, errorMsg }: BirthChartFormProps) {
  const conversion = useMemo(
    () =>
      previewDateConversion({
        calendarType: value.calendarType,
        year: value.year,
        month: value.month,
        day: value.day,
        isLeapMonth: value.isLeapMonth,
      }),
    [value.calendarType, value.year, value.month, value.day, value.isLeapMonth]
  );

  const handleField = <K extends keyof BirthInput>(key: K, fieldVal: BirthInput[K]) => {
    onChange({ ...value, [key]: fieldVal });
  };

  const handleSampleClick = (presetIndex = 0) => {
    const preset = SAMPLE_PRESETS[presetIndex] ?? SAMPLE_PRESETS[0];
    onChange(preset.input);
    onSubmit(preset.input);
  };

  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSubmit(value);
  };

  return (
    <section className="relative rounded-2xl border border-amber-500/25 bg-[var(--chart-panel)] p-5 sm:p-6 shadow-[0_20px_60px_-20px_rgba(0,0,0,0.8)] backdrop-blur-md">
      <div className="mb-5 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between border-b border-amber-500/15 pb-4">
        <div>
          <div className="flex items-center gap-2 text-amber-400 text-xs font-semibold uppercase tracking-[0.18em]">
            <Compass className="h-3.5 w-3.5" />
            <span>Thiết Lập Tứ Trụ & Bản Mệnh</span>
          </div>
          <h2 className="mt-1 font-serif text-2xl sm:text-[26px] font-semibold text-amber-50 tracking-wide">
            Nhập Thông Tin Lập Lá Số
          </h2>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => handleSampleClick(0)}
            className="inline-flex items-center gap-1.5 rounded-xl border border-amber-400/40 bg-amber-500/10 px-3.5 py-2 text-xs sm:text-sm font-medium text-amber-200 transition hover:bg-amber-500/20 hover:border-amber-300 cursor-pointer"
          >
            <Wand2 className="h-3.5 w-3.5 text-amber-300" />
            <span>Xem lá số mẫu</span>
          </button>
          <button
            type="button"
            onClick={() => handleSampleClick(1)}
            className="inline-flex items-center rounded-xl border border-slate-700/80 bg-slate-800/50 px-3 py-2 text-xs text-slate-300 transition hover:border-amber-400/40 hover:text-amber-200 cursor-pointer"
            title="Mẫu Nữ sinh giờ Tý muộn (23h-00h)"
          >
            Mẫu Tý muộn
          </button>
          <button
            type="button"
            onClick={() => handleSampleClick(2)}
            className="inline-flex items-center rounded-xl border border-slate-700/80 bg-slate-800/50 px-3 py-2 text-xs text-slate-300 transition hover:border-amber-400/40 hover:text-amber-200 cursor-pointer"
            title="Mẫu tháng 6 nhuận năm 2025"
          >
            Mẫu Tháng nhuận
          </button>
        </div>
      </div>

      <form onSubmit={handleFormSubmit} className="space-y-4">
        <div className="grid grid-cols-1 gap-4 md:grid-cols-12">
          {/* Họ và tên */}
          <div className="md:col-span-5">
            <label htmlFor="fullName" className="mb-1.5 flex items-center gap-1.5 text-xs font-medium text-slate-300">
              <User className="h-3.5 w-3.5 text-amber-400" />
              Họ và tên đương số
            </label>
            <input
              id="fullName"
              type="text"
              value={value.fullName}
              onChange={(e) => handleField('fullName', e.target.value)}
              placeholder="Ví dụ: Nguyễn Minh Khôi"
              className="w-full rounded-xl border border-slate-700/80 bg-[var(--chart-center)] px-3.5 py-2.5 text-sm text-slate-100 placeholder-slate-500 outline-none transition focus:border-amber-400/70 focus:ring-2 focus:ring-amber-500/20"
            />
          </div>

          {/* Giới tính */}
          <div className="md:col-span-3">
            <span className="mb-1.5 block text-xs font-medium text-slate-300">Giới tính (Âm Dương)</span>
            <div className="grid grid-cols-2 gap-1.5 rounded-xl border border-slate-700/80 bg-[var(--chart-center)] p-1">
              {(
                [
                  { code: 'male', label: 'Nam' },
                  { code: 'female', label: 'Nữ' },
                ] as { code: GenderCode; label: string }[]
              ).map((g) => {
                const active = value.gender === g.code;
                return (
                  <button
                    key={g.code}
                    type="button"
                    onClick={() => handleField('gender', g.code)}
                    className={`rounded-lg py-1.5 text-sm font-medium transition cursor-pointer ${
                      active
                        ? 'bg-amber-500/25 text-amber-200 border border-amber-400/40 shadow-inner'
                        : 'text-slate-400 hover:text-slate-200 border border-transparent'
                    }`}
                  >
                    {g.label}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Loại lịch */}
          <div className="md:col-span-4">
            <span className="mb-1.5 block text-xs font-medium text-slate-300">Hệ lịch nhập vào</span>
            <div className="grid grid-cols-2 gap-1.5 rounded-xl border border-slate-700/80 bg-[var(--chart-center)] p-1">
              {(
                [
                  { code: 'solar', label: 'Dương lịch' },
                  { code: 'lunar', label: 'Âm lịch' },
                ] as { code: CalendarType; label: string }[]
              ).map((cal) => {
                const active = value.calendarType === cal.code;
                return (
                  <button
                    key={cal.code}
                    type="button"
                    onClick={() => handleField('calendarType', cal.code)}
                    className={`rounded-lg py-1.5 text-sm font-medium transition cursor-pointer ${
                      active
                        ? 'bg-amber-500/25 text-amber-200 border border-amber-400/40 shadow-inner'
                        : 'text-slate-400 hover:text-slate-200 border border-transparent'
                    }`}
                  >
                    {cal.label}
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-12">
          {/* Ngày Tháng Năm sinh */}
          <div className="md:col-span-5">
            <label className="mb-1.5 flex items-center gap-1.5 text-xs font-medium text-slate-300">
              <Calendar className="h-3.5 w-3.5 text-amber-400" />
              Ngày / Tháng / Năm sinh ({value.calendarType === 'solar' ? 'Dương lịch' : 'Âm lịch'})
            </label>
            <div className="grid grid-cols-3 gap-2">
              <div>
                <select
                  aria-label="Ngày sinh"
                  value={value.day}
                  onChange={(e) => handleField('day', Number(e.target.value))}
                  className="w-full rounded-xl border border-slate-700/80 bg-[var(--chart-center)] px-3 py-2.5 text-sm text-slate-100 outline-none transition focus:border-amber-400/70"
                >
                  {Array.from({ length: 31 }, (_, i) => i + 1).map((d) => (
                    <option key={d} value={d}>
                      Ngày {d}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <select
                  aria-label="Tháng sinh"
                  value={value.month}
                  onChange={(e) => handleField('month', Number(e.target.value))}
                  className="w-full rounded-xl border border-slate-700/80 bg-[var(--chart-center)] px-3 py-2.5 text-sm text-slate-100 outline-none transition focus:border-amber-400/70"
                >
                  {Array.from({ length: 12 }, (_, i) => i + 1).map((m) => (
                    <option key={m} value={m}>
                      Tháng {m}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <input
                  aria-label="Năm sinh"
                  type="number"
                  min={1901}
                  max={2099}
                  value={value.year}
                  onChange={(e) => handleField('year', Number(e.target.value) || 1995)}
                  className="w-full rounded-xl border border-slate-700/80 bg-[var(--chart-center)] px-3 py-2.5 text-sm text-slate-100 outline-none transition focus:border-amber-400/70"
                />
              </div>
            </div>

            {value.calendarType === 'lunar' && (
              <label className="mt-2 inline-flex items-center gap-2 text-xs text-amber-200/90 cursor-pointer">
                <input
                  type="checkbox"
                  checked={value.isLeapMonth}
                  onChange={(e) => handleField('isLeapMonth', e.target.checked)}
                  className="h-4 w-4 rounded border-amber-500/40 bg-[var(--chart-center)] text-amber-500 focus:ring-amber-500/30"
                />
                <span>Tháng nhuận (Âm lịch)</span>
              </label>
            )}
          </div>

          {/* Giờ sinh */}
          <div className="md:col-span-4">
            <label htmlFor="timeIndex" className="mb-1.5 flex items-center gap-1.5 text-xs font-medium text-slate-300">
              <Clock className="h-3.5 w-3.5 text-amber-400" />
              Giờ sinh (12 Canh giờ)
            </label>
            <select
              id="timeIndex"
              value={value.timeIndex}
              onChange={(e) => handleField('timeIndex', Number(e.target.value))}
              className="w-full rounded-xl border border-slate-700/80 bg-[var(--chart-center)] px-3.5 py-2.5 text-sm text-slate-100 outline-none transition focus:border-amber-400/70"
            >
              {TIME_BRANCH_OPTIONS.map((opt) => (
                <option key={opt.index} value={opt.index}>
                  {opt.label} ({opt.range})
                </option>
              ))}
            </select>
            <p className="mt-1 text-[11px] text-slate-400">
              Phân tách chuẩn Tý sớm (00h–01h) & Tý muộn (23h–00h).
            </p>
          </div>

          {/* Năm xem hạn */}
          <div className="md:col-span-3">
            <label htmlFor="viewYear" className="mb-1.5 flex items-center justify-between text-xs font-medium text-slate-300">
              <span>Năm xem hạn</span>
              <span className="text-amber-300 font-semibold">{value.viewYear} - {VIEW_YEAR_CAN_CHI(value.viewYear)}</span>
            </label>
            <select
              id="viewYear"
              value={value.viewYear}
              onChange={(e) => handleField('viewYear', Number(e.target.value) || 2026)}
              className="w-full rounded-xl border border-slate-700/80 bg-[var(--chart-center)] px-3.5 py-2.5 text-sm text-slate-100 outline-none transition focus:border-amber-400/70"
            >
              {!VIEW_YEAR_OPTIONS.some((o) => o.year === value.viewYear) && (
                <option value={value.viewYear}>
                  {value.viewYear} - {VIEW_YEAR_CAN_CHI(value.viewYear)}
                </option>
              )}
              {VIEW_YEAR_OPTIONS.map((opt) => (
                <option key={opt.year} value={opt.year}>
                  {opt.label}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Live Conversion Preview + Submit */}
        <div className="flex flex-col gap-3 rounded-xl border border-amber-500/20 bg-[var(--chart-center)] p-3.5 sm:flex-row sm:items-center sm:justify-between">
          <div className="space-y-0.5 text-xs">
            <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-slate-300">
              <span>
                Dương lịch: <strong className="text-amber-100">{conversion.solarText}</strong>
              </span>
              <span>
                Âm lịch: <strong className="text-amber-300">{conversion.lunarText}</strong>
              </span>
              <span>
                Năm Can Chi: <strong className="text-emerald-300">{conversion.yearCanChi}</strong>
              </span>
            </div>
            {conversion.leapNote && <p className="text-amber-400">{conversion.leapNote}</p>}
            {errorMsg && <p className="text-rose-400 font-medium">{errorMsg}</p>}
          </div>

          <button
            type="submit"
            disabled={!conversion.valid}
            className="inline-flex shrink-0 items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-amber-500 via-amber-400 to-yellow-500 px-6 py-2.5 text-sm font-semibold text-slate-950 shadow-[0_0_24px_rgba(245,158,11,0.35)] transition hover:brightness-110 active:scale-[0.99] disabled:opacity-50 cursor-pointer"
          >
            <Sparkles className="h-4 w-4" />
            <span>An Sao Lập Lá Số</span>
          </button>
        </div>
      </form>
    </section>
  );
}
