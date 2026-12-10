'use client';
import React, { useMemo, useState } from 'react';
import { BookOpen } from 'lucide-react';
import { getAllMajorStarsDict, getAllMinorStarsDict } from '@/lib/tuviInterpreter';

export default function ReadingTools() {
  const [dictSearch, setDictSearch] = useState('');
  const dictionary = useMemo(() => [
    ...getAllMajorStarsDict().map(star => ({ name: star.name, text: star.summary })),
    ...getAllMinorStarsDict().map(star => ({ name: star.name, text: star.meaning })),
  ], []);
  const entries = dictionary.filter(star => `${star.name} ${star.text}`.toLowerCase().includes(dictSearch.toLowerCase()));
  return <div className="reading-tools">
      <details className="reading-inset rounded-xl p-4">
        <summary className="cursor-pointer text-sm font-semibold"><BookOpen className="mr-2 inline h-4 w-4" />Từ điển sao</summary>
        <label className="mt-4 block text-xs text-slate-400" htmlFor="reading-dictionary">Tìm tên sao hoặc ý nghĩa</label>
        <input id="reading-dictionary" value={dictSearch} onChange={e => setDictSearch(e.target.value)}
          className="mt-2 w-full rounded-lg border border-slate-700 bg-[var(--chart-panel)] px-3 py-2 text-sm" placeholder="Tử Vi, Văn Xương, Hóa Khoa…" />
        <div className="mt-3 max-h-96 space-y-3 overflow-y-auto pr-2">
          {entries.map(star => <div key={star.name}><h4 className="text-sm font-semibold text-amber-200">{star.name}</h4><p className="mt-1 text-xs leading-relaxed text-slate-300">{star.text}</p></div>)}
          {!entries.length && <p className="text-sm text-slate-400">Chưa tìm thấy sao phù hợp.</p>}
        </div>
      </details>
  </div>;
}
