import { useId, useRef, useState } from 'react';
import { filterCommentMentions, findCommentMention, insertCommentMention } from '../../../lib/songhyeonCommentMentions.js';

export default function CommentMentionInput({ value, onChange, options, children, ...textareaProps }) {
  const inputRef = useRef(null);
  const composing = useRef(false);
  const listId = useId();
  const [mention, setMention] = useState(null);
  const [active, setActive] = useState(0);
  const names = mention ? filterCommentMentions(options, mention.query) : [];
  const activeIndex = Math.min(active, Math.max(0, names.length - 1));

  const updateMention = (input) => {
    setMention(input.selectionStart === input.selectionEnd ? findCommentMention(input.value, input.selectionStart) : null);
    setActive(0);
  };
  const selectName = (name) => {
    const next = insertCommentMention(value, mention, name);
    onChange(next.value);
    setMention(null);
    requestAnimationFrame(() => {
      inputRef.current?.focus();
      inputRef.current?.setSelectionRange(next.cursor, next.cursor);
    });
  };

  return <div className="relative">
    <textarea {...textareaProps} ref={inputRef} value={value}
      aria-autocomplete="list" aria-controls={mention ? listId : undefined}
      aria-activedescendant={mention && names.length ? `${listId}-${activeIndex}` : undefined}
      onChange={(event) => { onChange(event.target.value); updateMention(event.target); }}
      onClick={(event) => updateMention(event.currentTarget)}
      onFocus={(event) => updateMention(event.currentTarget)}
      onKeyUp={(event) => { if (['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(event.key)) updateMention(event.currentTarget); }}
      onBlur={() => setMention(null)}
      onCompositionStart={() => { composing.current = true; }}
      onCompositionEnd={(event) => { composing.current = false; updateMention(event.currentTarget); }}
      onKeyDown={(event) => {
        if (!mention || composing.current || event.nativeEvent.isComposing || event.keyCode === 229) return;
        if (event.key === 'Escape') { event.preventDefault(); setMention(null); }
        if (!names.length) return;
        if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
          event.preventDefault();
          const next = (activeIndex + (event.key === 'ArrowDown' ? 1 : -1) + names.length) % names.length;
          setActive(next);
          document.getElementById(`${listId}-${next}`)?.scrollIntoView({ block: 'nearest' });
        } else if (event.key === 'Enter' || event.key === 'Tab') {
          event.preventDefault(); selectName(names[activeIndex]);
        }
      }} />
    {children}
    {mention ? <div id={listId} role="listbox" aria-label="멘션 대상" className="absolute bottom-full left-0 z-30 mb-2 max-h-[220px] w-[260px] max-w-full overflow-y-auto rounded-[9px] border border-[#444] bg-[#252525] py-1 shadow-2xl">
      {names.length ? names.map((name, index) => <button key={name} id={`${listId}-${index}`} type="button" role="option" aria-selected={index === activeIndex}
        onMouseDown={(event) => event.preventDefault()} onClick={() => selectName(name)}
        className={`block w-full px-3 py-2 text-left text-[13px] text-[#D1D1D6] hover:bg-[#333] ${index === activeIndex ? 'bg-[#333]' : ''}`}>
        <span className="text-[#7fa6c8]">@</span>{name}
      </button>) : <div role="status" className="px-3 py-2 text-[12px] text-[#A1A1AA]">{options.length ? '일치하는 이름이 없습니다.' : '멤버 목록을 불러오는 중입니다. 잠시 후 다시 시도해 주세요.'}</div>}
    </div> : null}
  </div>;
}
