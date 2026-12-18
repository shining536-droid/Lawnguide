import { useState, type Dispatch, type SetStateAction } from 'react';

type Selection = Record<string, boolean>;
const LIMIT = 4;

export default function EvidenceChoices({ options, selected, setSelected }: {
  options: { value: string | number | boolean; label: string }[];
  selected: Selection;
  setSelected: Dispatch<SetStateAction<Selection>>;
}) {
  const items = options.filter(o => o.value !== '_none' && o.value !== '_other');
  const extras = options.filter(o => o.value === '_none' || o.value === '_other');
  const more = items.slice(LIMIT);
  const [expanded, setExpanded] = useState(() => more.some(o => selected[String(o.value)]));
  const hiddenSelected = more.filter(o => selected[String(o.value)]).length;

  function choice(option: typeof options[number]) {
    const key = String(option.value);
    const toggle = () => setSelected(prev => {
      if (key === '_none') return prev[key] ? {} : { _none: true };
      const next = { ...prev, [key]: !prev[key] };
      delete next._none;
      return next;
    });
    return (
      <label key={key} className="flex min-h-11 cursor-pointer items-center gap-3 rounded-xl border border-gray-200 bg-white px-4 py-2 text-left text-sm font-medium text-gray-700">
        <input type="checkbox" checked={!!selected[key]} onChange={toggle} className="h-4 w-4 shrink-0" />
        <span>{option.label}</span>
      </label>
    );
  }

  return (
    <>
      {(expanded ? items : items.slice(0, LIMIT)).map(choice)}
      {more.length > 0 && (
        <button type="button" aria-expanded={expanded} onClick={() => setExpanded(prev => !prev)}
          className="min-h-11 w-full rounded-xl border border-dashed border-blue-300 bg-blue-50 text-sm font-semibold text-blue-800">
          {expanded ? '자료 목록 접기' : `자료 ${more.length}개 더 보기${hiddenSelected ? ' · ' + hiddenSelected + '개 선택됨' : ''}`}
        </button>
      )}
      {extras.length > 0 && <div className="grid grid-cols-2 gap-2">{extras.map(choice)}</div>}
    </>
  );
}
