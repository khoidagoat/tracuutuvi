import type { ReadingBasis as Basis } from '@/lib/reading-basis-types';

export default function ReadingBasis({basis,children}:{basis:Basis;children?:React.ReactNode}){
  return <details className="reading-basis" data-reading-basis>
    <summary>Căn cứ từ lá số <span aria-hidden="true">· {basis.entries.length} điểm đối chiếu</span></summary>
    <div className="reading-basis-content">{basis.entries.map(entry=><article key={entry.id} className="reading-basis-entry" data-basis-tone={entry.tone}>
      <h5>{entry.title}</h5><p className="reading-basis-observation">{entry.observation}</p><p data-basis-meaning>{entry.interpretation}</p>
    </article>)}{children}</div>
  </details>;
}
