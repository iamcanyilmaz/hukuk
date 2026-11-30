import { useState, useEffect, Fragment } from 'react';
import { GLOSSARY, norm, TOPICS, unitOf } from './data/index.js';

// ---------- İkonlar ----------
const P = {
  home: 'M3 10.5 12 3l9 7.5V20a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z',
  book: 'M4 4.5A2.5 2.5 0 0 1 6.5 2H20v17H6.5A2.5 2.5 0 0 0 4 21.5zM4 21.5A2.5 2.5 0 0 0 6.5 24H20',
  bolt: 'M13 2 4 14h7l-1 8 9-12h-7z',
  cards: 'M7 3h12a2 2 0 0 1 2 2v12M5 7h12a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V9a2 2 0 0 1 2-2z',
  exam: 'M9 3h6v3H9zM6 5h12a1 1 0 0 1 1 1v15a1 1 0 0 1-1 1H6a1 1 0 0 1-1-1V6a1 1 0 0 1 1-1zM8.5 12l2 2 4-4M8.5 17h7',
  moon: 'M20 14.5A8.5 8.5 0 0 1 9.5 4a8.5 8.5 0 1 0 10.5 10.5z',
  flame: 'M12 22c4 0 7-2.8 7-7 0-4.5-4-7-4-11-3 1.5-5 5-5 7-1-1-1.5-2-1.5-3C6 9.5 5 12 5 15c0 4.2 3 7 7 7z',
  x: 'M6 6l12 12M18 6 6 18',
  check: 'M5 12.5 10 17 19 7',
  chev: 'M9 6l6 6-6 6',
  back: 'M15 6l-6 6 6 6',
  gear: 'M12 15.5a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7zM19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z',
  alert: 'M12 9v4M12 17h.01M10.3 3.9 1.8 18a2 2 0 0 0 1.7 3h17a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0z',
  list: 'M8 6h13M8 12h13M8 18h13M3 6h.01M3 12h.01M3 18h.01',
  clock: 'M12 22a10 10 0 1 0 0-20 10 10 0 0 0 0 20zM12 6v6l4 2',
  scale: 'M12 3v18M7 21h10M5 7h14M5 7l-3 7a3.5 3.5 0 0 0 6 0zM19 7l-3 7a3.5 3.5 0 0 0 6 0z',
};
export function Icon({ n, size = 22, stroke = 1.8, fill }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill={fill || 'none'} stroke="currentColor" strokeWidth={stroke} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d={P[n]} />
    </svg>
  );
}

// ---------- Zengin metin: **kalın** kavramlar, dokununca tanım ----------
export function Rich({ text, onTerm }) {
  const parts = text.split(/(\*\*[^*]+\*\*)/g);
  return (
    <>
      {parts.map((p, i) => {
        if (p.startsWith('**')) {
          const w = p.slice(2, -2);
          const g = GLOSSARY[norm(w)];
          if (g && onTerm)
            return (
              <button key={i} className="kw kw-tap" onClick={(e) => { e.stopPropagation(); onTerm(g); }}>
                {w}
              </button>
            );
          return <b key={i} className="kw">{w}</b>;
        }
        return <Fragment key={i}>{p}</Fragment>;
      })}
    </>
  );
}

export function TermSheet({ term, onClose }) {
  if (!term) return null;
  return (
    <div className="sheet-bg" onClick={onClose}>
      <div className="sheet" onClick={(e) => e.stopPropagation()}>
        <div className="sheet-grab" />
        <div className="eyebrow">{TOPICS[term.topic]?.title}</div>
        <h3 className="serif">{term.term}</h3>
        <p>{term.def}</p>
        <button className="btn ghost wide" onClick={onClose}>Kapat</button>
      </div>
    </div>
  );
}

// Tarayıcı confirm() yerine uygulama içi onay (bazı ortamlarda confirm engelli)
export function ConfirmSheet({ ask, onClose }) {
  if (!ask) return null;
  return (
    <div className="sheet-bg" onClick={onClose}>
      <div className="sheet" onClick={(e) => e.stopPropagation()}>
        <div className="sheet-grab" />
        <h3 className="serif">{ask.title}</h3>
        {ask.text && <p>{ask.text}</p>}
        <div className="btn-row">
          <button className="btn ghost" onClick={onClose}>Vazgeç</button>
          <button className={`btn ${ask.danger ? 'danger' : 'primary'}`} onClick={() => { onClose(); ask.ok(); }}>{ask.okLabel || 'Evet'}</button>
        </div>
      </div>
    </div>
  );
}

export function Hot({ small }) {
  return (
    <span className={`hot ${small ? 'sm' : ''}`}>
      <Icon n="flame" size={small ? 11 : 13} stroke={2} /> Çok çıkmış
    </span>
  );
}

export function Ring({ value, size = 56, label }) {
  const r = (size - 6) / 2;
  const c = 2 * Math.PI * r;
  return (
    <div className="ring" style={{ width: size, height: size }}>
      <svg width={size} height={size}>
        <circle cx={size / 2} cy={size / 2} r={r} className="ring-bg" />
        <circle cx={size / 2} cy={size / 2} r={r} className="ring-fg" strokeDasharray={c} strokeDashoffset={c * (1 - value)} />
      </svg>
      <span>{label ?? `%${Math.round(value * 100)}`}</span>
    </div>
  );
}

export function Bar({ value }) {
  return (
    <div className="bar">
      <div style={{ width: `${Math.round(Math.max(0, Math.min(1, value)) * 100)}%` }} />
    </div>
  );
}

export function TopicTag({ topic }) {
  const t = TOPICS[topic];
  if (!t) return null;
  const u = unitOf(t.unit);
  return (
    <div className="eyebrow">
      {u.bonus ? 'Bonus' : `Ünite ${u.id}`} · {t.title}
    </div>
  );
}

// ---------- Soru ----------
const LETTERS = ['A', 'B', 'C', 'D', 'E'];
export function QuestionView({ q, onDone, onTerm, examMode, selected, onSelect }) {
  const [pick, setPick] = useState(null);
  useEffect(() => setPick(null), [q.id]);
  const chosen = examMode ? selected : pick;
  const answered = !examMode && pick !== null;
  return (
    <div className="qv">
      {!examMode && <TopicTag topic={q.topic} />}
      {q.hot && !examMode && <Hot small />}
      <p className="q-text">{q.q}</p>
      <div className="opts">
        {q.opts.map((o, i) => {
          let cls = 'opt';
          if (answered) {
            if (o.ok) cls += ' ok';
            else if (i === pick) cls += ' bad';
            else cls += ' dim';
          } else if (chosen === i) cls += ' sel';
          return (
            <button
              key={i}
              className={cls}
              disabled={answered}
              onClick={() => (examMode ? onSelect(i === selected ? null : i) : setPick(i))}
            >
              <span className="letter">{LETTERS[i]}</span>
              <span className="opt-t">{o.t}</span>
              {answered && o.ok && <Icon n="check" size={18} stroke={2.4} />}
              {answered && !o.ok && i === pick && <Icon n="x" size={18} stroke={2.4} />}
            </button>
          );
        })}
      </div>
      {answered && (
        <div className={`explain ${q.opts[pick].ok ? 'good' : 'badx'}`}>
          <strong>{q.opts[pick].ok ? 'Doğru!' : 'Yanlış.'}</strong> <Rich text={q.e} onTerm={onTerm} />
        </div>
      )}
      {answered && (
        <button className="btn primary wide sticky-cta" onClick={() => onDone(q.opts[pick].ok)}>
          Devam
        </button>
      )}
    </div>
  );
}

// ---------- Flash kart ----------
export function CardView({ c, onGrade, onTerm }) {
  const [flip, setFlip] = useState(false);
  useEffect(() => setFlip(false), [c.id]);
  return (
    <div className="cv">
      <TopicTag topic={c.topic} />
      <button className={`flash ${flip ? 'flipped' : ''}`} onClick={() => setFlip(true)}>
        <div className="flash-inner">
          <div className="face face-front">
            {c.kind === 'list' && <div className="pill">Say / sırala</div>}
            <div className="serif flash-term">{c.term}</div>
            {c.hot && <Hot small />}
            <div className="tap-hint">Cevabı görmek için dokun</div>
          </div>
          <div className="face face-back">
            <div className="flash-small serif">{c.term}</div>
            {c.kind === 'list' ? (
              <ol className="flash-list">{c.items.map((x, i) => <li key={i}>{x}</li>)}</ol>
            ) : (
              <p className="flash-def">{c.def}</p>
            )}
            {c.hint && <div className="hint">💡 {c.hint}</div>}
          </div>
        </div>
      </button>
      {flip ? (
        <div className="grade-row">
          <button className="btn g0" onClick={() => onGrade(0)}>Bilemedim</button>
          <button className="btn g1" onClick={() => onGrade(1)}>Zor</button>
          <button className="btn g2" onClick={() => onGrade(2)}>Bildim</button>
        </div>
      ) : (
        <button className="btn primary wide" onClick={() => setFlip(true)}>Çevir</button>
      )}
    </div>
  );
}

// ---------- Mikro not ----------
export function NoteView({ n, onNext, onTerm }) {
  return (
    <div className="nv">
      <TopicTag topic={n.topic} />
      <div className="note-card">
        <div className="pill">Kısa not</div>
        <p className="note-text"><Rich text={n.text} onTerm={onTerm} /></p>
      </div>
      <button className="btn primary wide" onClick={onNext}>Anladım</button>
    </div>
  );
}
