import { useState } from 'react';
import { Icon, QuestionView, CardView, NoteView, TermSheet } from './components.jsx';
import { grade, markReviewDone } from './lib/store.js';

// Kart / soru / not adımlarından oluşan oturumu oynatır
export default function Runner({ title, steps, onClose, night, review, onAgain }) {
  const [i, setI] = useState(0);
  const [res, setRes] = useState({ ok: 0, bad: 0, cards: 0, known: 0 });
  const [term, setTerm] = useState(null);
  const done = i >= steps.length;
  const step = steps[i];

  const next = () => {
    if (i + 1 >= steps.length && review) markReviewDone();
    setI(i + 1);
  };

  if (!steps.length)
    return (
      <div className={`runner ${night ? 'night' : ''}`}>
        <header className="run-head">
          <button className="icon-btn" onClick={onClose} aria-label="Kapat"><Icon n="x" /></button>
          <div className="run-title">{title}</div>
          <span style={{ width: 40 }} />
        </header>
        <div className="empty">
          <div className="serif big">Şimdilik bu kadar ✓</div>
          <p>Tekrar zamanı gelmiş kart yok. Biraz yeni konu çalış ya da "Yolda" moduyla devam et; yanlış yaptıkların ve zorlandıkların buraya düşecek.</p>
          <button className="btn primary wide" onClick={onClose}>Tamam</button>
        </div>
      </div>
    );

  return (
    <div className={`runner ${night ? 'night' : ''}`}>
      <header className="run-head">
        <button className="icon-btn" onClick={onClose} aria-label="Kapat"><Icon n="x" /></button>
        <div className="run-title">{title}</div>
        <div className="run-count">{Math.min(i + 1, steps.length)}/{steps.length}</div>
      </header>
      <div className="run-prog"><div style={{ width: `${(i / steps.length) * 100}%` }} /></div>

      <main className="run-body" key={i}>
        {done ? (
          <div className="summary">
            <div className="serif big">{review ? 'İyi geceler 🌙' : 'Oturum bitti!'}</div>
            <div className="sum-grid">
              {res.ok + res.bad > 0 && (
                <div className="sum-box">
                  <b>{res.ok}/{res.ok + res.bad}</b>
                  <span>doğru soru</span>
                </div>
              )}
              {res.cards > 0 && (
                <div className="sum-box">
                  <b>{res.known}/{res.cards}</b>
                  <span>bilinen kart</span>
                </div>
              )}
            </div>
            <p className="muted center">
              {review
                ? 'Uyurken beyin bu tekrarları pekiştirir. Yanlışların yarın tekrar karşına çıkacak.'
                : res.bad > 0
                  ? 'Yanlış yaptıkların yanlış defterine ve tekrar kutusuna eklendi.'
                  : 'Harika gidiyorsun.'}
            </p>
            {onAgain && <button className="btn primary wide" onClick={onAgain}>Bir tur daha</button>}
            <button className="btn ghost wide" onClick={onClose}>Kapat</button>
          </div>
        ) : step.type === 'note' ? (
          <NoteView n={step.item} onNext={next} onTerm={setTerm} />
        ) : step.type === 'q' ? (
          <QuestionView
            q={step.item}
            onTerm={setTerm}
            onDone={(ok) => {
              grade(step.item.id, ok ? 2 : 0);
              setRes((r) => ({ ...r, ok: r.ok + (ok ? 1 : 0), bad: r.bad + (ok ? 0 : 1) }));
              next();
            }}
          />
        ) : (
          <CardView
            c={step.item}
            onTerm={setTerm}
            onGrade={(g) => {
              grade(step.item.id, g);
              setRes((r) => ({ ...r, cards: r.cards + 1, known: r.known + (g === 2 ? 1 : 0) }));
              next();
            }}
          />
        )}
      </main>
      <TermSheet term={term} onClose={() => setTerm(null)} />
    </div>
  );
}
