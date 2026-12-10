import React from 'react';
function inline(text: string) {
  return text.split(/(\*\*[^*]+\*\*)/g).map((part,index) => part.startsWith('**') && part.endsWith('**')
    ? <strong key={index} className="font-semibold text-amber-100">{part.slice(2,-2)}</strong> : <React.Fragment key={index}>{part}</React.Fragment>);
}
export default function AiText({ text }: { text: string }) {
  return <div className="space-y-2 whitespace-pre-wrap break-words text-sm leading-7 text-slate-300">
    {text.split('\n').map((line,index) => /^#{1,4}\s/.test(line)
      ? <h5 key={index} className="pt-2 font-semibold text-amber-200">{inline(line.replace(/^#{1,4}\s/,''))}</h5>
      : <p key={index}>{inline(line.replace(/^[-*]\s/,'• '))}</p>)}
  </div>;
}
