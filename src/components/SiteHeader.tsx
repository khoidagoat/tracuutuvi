'use client';

import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { Check, ChevronDown, History, Link2, Moon, MoonStar, Sun, Trash2 } from 'lucide-react';
import { deleteSavedChart, loadSavedCharts, type SavedChartItem } from '@/lib/tuviShare';
import { personalChartHref } from '@/lib/tuvi-current-birth';
import { useSiteTheme } from '@/lib/use-site-theme';
import type { BirthInput } from '@/lib/tuviTypes';
import ChartNavigation from './ChartNavigation';

type SiteHeaderProps = {
  active: 'individual' | 'spouse' | 'couple' | 'battu';
  input?: BirthInput;
  onShare: () => void | Promise<void>;
  shareDisabled?: boolean;
  copied?: boolean;
  onSelectSavedChart?: (input: BirthInput) => void;
};

export default function SiteHeader({ active, input, onShare, shareDisabled, copied, onSelectSavedChart }: SiteHeaderProps) {
  const { theme, setTheme } = useSiteTheme();
  const [saved, setSaved] = useState<SavedChartItem[]>([]);
  const [open, setOpen] = useState(false);
  const root = useRef<HTMLElement>(null);
  const history = useRef<HTMLDivElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const header = root.current;
    if (!header) return;
    const measure = () => document.documentElement.style.setProperty('--site-header-height', `${header.getBoundingClientRect().height}px`);
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(header);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    let frame = 0;
    const refresh = () => { cancelAnimationFrame(frame); frame = requestAnimationFrame(() => setSaved(loadSavedCharts())); };
    refresh();
    window.addEventListener('storage', refresh);
    return () => { cancelAnimationFrame(frame); window.removeEventListener('storage', refresh); };
  }, [input]);

  useEffect(() => {
    if (!open) return;
    const outside = (event: PointerEvent) => {
      if (!history.current?.contains(event.target as Node)) setOpen(false);
    };
    const escape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') { setOpen(false); trigger.current?.focus(); }
    };
    document.addEventListener('pointerdown', outside);
    document.addEventListener('keydown', escape);
    return () => { document.removeEventListener('pointerdown', outside); document.removeEventListener('keydown', escape); };
  }, [open]);

  const select = (item: SavedChartItem) => {
    setOpen(false);
    if (onSelectSavedChart) onSelectSavedChart(item.input);
    else window.location.assign(personalChartHref('/', item.input));
  };
  return <header ref={root} className="site-header" data-site-header>
    <div className="site-header-top">
      <Link prefetch={input ? false : null} href={personalChartHref('/', input)} className="site-brand" aria-label="Huyền Cơ Tử Vi — Trang chủ">
        <span className="site-brand-mark"><MoonStar className="h-5 w-5" aria-hidden="true" /></span>
        <span><span className="site-brand-title font-serif">Huyền Cơ Tử Vi</span>
          <span className="site-brand-subtitle">Lập Lá Số &amp; Luận Giải Đẩu Số Hiện Đại</span></span>
      </Link>
      <div className="site-header-actions">
        <div className="site-history" ref={history}>
          <button ref={trigger} type="button" className="site-header-button site-history-trigger" aria-expanded={open} aria-controls="site-saved-charts" onClick={() => setOpen(value => !value)}>
            <History className="h-3.5 w-3.5" aria-hidden="true" /><span>Lá số đã lưu ({saved.length})</span><ChevronDown className="h-3.5 w-3.5" aria-hidden="true" />
          </button>
          {open && <div id="site-saved-charts" className="site-history-panel">
            <p className="site-history-heading">10 lá số tra cứu gần nhất</p>
            {!saved.length ? <p className="px-2 py-4 text-center text-xs leading-6 text-slate-400">Những lá số cá nhân đã lập sẽ xuất hiện tại đây.</p>
              : <ul className="mt-1 max-h-72 space-y-1 overflow-y-auto">{saved.map(item => <li key={item.id} className="site-history-item">
                <button type="button" className="site-history-select" onClick={() => select(item)}>
                  <span className="block truncate font-medium text-amber-100">{item.input.fullName || 'Đương số ẩn danh'}</span>
                  <span className="mt-1 block truncate text-[11px] text-slate-400">{item.summaryLabel}</span>
                </button>
                <button type="button" className="site-history-delete" aria-label={`Xóa lá số đã lưu của ${item.input.fullName || 'đương số ẩn danh'}`} onClick={() => setSaved(deleteSavedChart(item.id))}><Trash2 className="h-3.5 w-3.5" aria-hidden="true" /></button>
              </li>)}</ul>}
          </div>}
        </div>
        <button type="button" className="site-header-button site-share" onClick={() => void onShare()} disabled={shareDisabled} title={shareDisabled ? 'Lập lá số để chia sẻ' : 'Sao chép link lá số'}>
          {copied ? <Check className="h-3.5 w-3.5" aria-hidden="true" /> : <Link2 className="h-3.5 w-3.5" aria-hidden="true" />}
          <span className="hidden sm:inline">{copied ? 'Đã sao chép link' : 'Sao chép link lá số'}</span><span className="sm:hidden">{copied ? 'Đã sao chép' : 'Chia sẻ'}</span>
        </button>
        <div className="site-theme-switch" role="group" aria-label="Chế độ giao diện toàn trang">
          {([{ value: 'dark', label: 'Chế độ tối', Icon: Moon }, { value: 'light', label: 'Chế độ sáng', Icon: Sun }] as const).map(({ value, label, Icon }) => <button key={value} type="button" aria-label={label} title={label} aria-pressed={theme === value} onClick={() => setTheme(value)}><Icon className="h-4 w-4" aria-hidden="true" /></button>)}
        </div>
      </div>
    </div>
    <ChartNavigation active={active} input={input} />
  </header>;
}
