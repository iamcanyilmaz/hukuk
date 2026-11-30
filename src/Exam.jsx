import { useEffect, useMemo, useState } from 'react';
import { Icon, QuestionView, Rich, TopicTag, TermSheet, ConfirmSheet } from './components.jsx';
import { UNITS, TOPICS } from './data/index.js';
import { buildExam } from './lib/session.js';
import { grade, saveExam, useStore } from './lib/store.js';

export function ExamSetup({ onStart }) {
  const s = useStore();
  const [units, setUnits] = useState([1, 2, 3, 4]);
  const [n, setN] = useState(20);
  const [timed, setTimed] = useState(true);
  const toggle = (u) => setUnits((x) => (x.includes(u) ? x.filter((y) => y !== u) : [...x, u].sort()));
  const last = s.exams.slice(0, 5);
  return (
    <div className="page">
      <h1 className="serif h1">Deneme Sınavı</h1>
      <p className="muted">AÖF formatında, 5 şıklı, 4 yanlış 1 doğruyu götürür. Emin olmadığın soruyu boş bırakmak daha iyi olabilir. Cevaplar sınav bitince gösterilir.</p>

      <div className="card">
        <div className="label">Üniteler</div>
        <div className="chips">
          {UNITS.map((u) => (
            <button key={u.id} className={`chip ${units.includes(u.id) ? 'on' : ''}`} onClick={() => toggle(u.id)}>
              {u.bonus ? 'Bonus' : `Ünite ${u.id}`}
            </button>
          ))}
        </div>
        <div className="label">Soru sayısı</div>
        <div className="chips">
          {[10, 20, 30].map((k) => (
            <button key={k} className={`chip ${n === k ? 'on' : ''}`} onClick={() => setN(k)}>{k} soru</button>
          ))}
        </div>
        <label className="switch-row">
          <span>Süre tut <small className="muted">(soru başına 1 dk)</small></span>
          <input type="checkbox" checked={timed} onChange={(e) => setTimed(e.target.checked)} />
        </label>
        <button className="btn primary wide" disabled={!units.length} onClick={() => onStart({ units, n, timed })}>
          Sınavı başlat
        </button>
      </div>

      {last.length > 0 && (
        <>
          <div className="section-title">Son denemelerin</div>
          <div className="card list">
            {last.map((e) => (
              <div key={e.ts} className="row">
                <div>
                  <div className="row-t">{e.score ?? Math.round((e.c / e.n) * 100)} puan</div>
                  <div className="row-s">{e.c}/{e.n} doğru · {e.units.map((u) => (u === 5 ? 'B' : u)).join(', ')}. üniteler</div>
                </div>
                <div className="row-s">{new Date(e.ts).toLocaleDateString('tr-TR', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' })}</div>
              </div>
            ))}
          </div>
        </>
      )}
    </div>
  );
}

export function ExamRun({ cfg, onClose, onFinish }) {
  const qs = useMemo(() => buildExam(cfg), [cfg]);
  const [i, setI] = useState(0);
  const [ans, setAns] = useState({});
  const [grid, setGrid] = useState(false);
  const [left, setLeft] = useState(cfg.timed ? cfg.n * 60 : null);
  const [start] = useState(Date.now());
  const [ask, setAsk] = useState(null);

  useEffect(() => {
    if (left === null) return;
    if (left <= 0) {
      finish();
      return;
    }
    const t = setTimeout(() => setLeft((x) => x - 1), 1000);
    return () => clearTimeout(t);
  }, [left]);

  function finish() {
    let c = 0;
    let w = 0;
    qs.forEach((q, k) => {
      const a = ans[k];
      const ok = a !== undefined && a !== null && q.opts[a].ok;
      if (ok) c++;
      else if (a !== undefined && a !== null) w++;
      if (a !== undefined && a !== null) grade(q.id, ok ? 2 : 0);
      else grade(q.id, 0);
    });
    const net = c - w / 4;
    const score = Math.max(0, Math.round((net / qs.length) * 1000) / 10);
    const rec = { ts: Date.now(), n: qs.length, c, w, net, score, units: cfg.units, sec: Math.round((Date.now() - start) / 1000) };
    saveExam(rec);
    onFinish({ qs, ans, rec });
  }

  const answered = Object.values(ans).filter((x) => x !== null && x !== undefined).length;
  const q = qs[i];
  const mm = left !== null ? `${Math.floor(left / 60)}:${String(left % 60).padStart(2, '0')}` : null;

  return (
    <div className="runner exam">
      <header className="run-head">
        <button className="icon-btn" onClick={() => setAsk({ title: 'Sınavdan çıkılsın mı?', text: 'Cevapların kaydedilmez.', okLabel: 'Çık', danger: true, ok: onClose })} aria-label="Çık"><Icon n="x" /></button>
        <button className="run-title tap" onClick={() => setGrid(!grid)}>
          Soru {i + 1}/{qs.length} <Icon n="list" size={16} />
        </button>
        <div className={`run-count ${left !== null && left < 60 ? 'warn' : ''}`}>{mm ? <><Icon n="clock" size={14} /> {mm}</> : `${answered}✓`}</div>
      </header>
      <div className="run-prog"><div style={{ width: `${(answered / qs.length) * 100}%` }} /></div>

      {grid && (
        <div className="qgrid">
          {qs.map((_, k) => (
            <button key={k} className={`qg ${k === i ? 'cur' : ''} ${ans[k] !== undefined && ans[k] !== null ? 'done' : ''}`} onClick={() => { setI(k); setGrid(false); }}>
              {k + 1}
            </button>
          ))}
        </div>
      )}

      <main className="run-body" key={i}>
        <QuestionView q={q} examMode selected={ans[i] ?? null} onSelect={(v) => setAns({ ...ans, [i]: v })} />
      </main>

      <footer className="exam-foot">
        <button className="btn ghost" disabled={i === 0} onClick={() => setI(i - 1)}>Önceki</button>
        {i < qs.length - 1 ? (
          <button className="btn primary" onClick={() => setI(i + 1)}>Sonraki</button>
        ) : (
          <button className="btn primary" onClick={() => (answered < qs.length ? setAsk({ title: `${qs.length - answered} soru boş`, text: 'Boş sorular yanlış sayılır. Sınav bitirilsin mi?', okLabel: 'Bitir', ok: finish }) : finish())}>
            Sınavı bitir
          </button>
        )}
      </footer>
      <ConfirmSheet ask={ask} onClose={() => setAsk(null)} />
    </div>
  );
}

export function ExamResult({ data, onClose, onDrillWrong }) {
  const { qs, ans, rec } = data;
  const [term, setTerm] = useState(null);
  const [filter, setFilter] = useState('wrong');
  const w = rec.w ?? 0;
  const blank = rec.n - rec.c - w;
  const score = rec.score ?? Math.round((rec.c / rec.n) * 100);
  const byUnit = {};
  const weak = {};
  qs.forEach((q, k) => {
    const ok = ans[k] !== undefined && ans[k] !== null && q.opts[ans[k]].ok;
    byUnit[q.unit] ||= { c: 0, n: 0 };
    byUnit[q.unit].n++;
    if (ok) byUnit[q.unit].c++;
    else weak[q.topic] = (weak[q.topic] || 0) + 1;
  });
  const weakTopics = Object.entries(weak).sort((a, b) => b[1] - a[1]).slice(0, 4);
  const shown = qs.map((q, k) => ({ q, k, a: ans[k], ok: ans[k] !== undefined && ans[k] !== null && q.opts[ans[k]].ok })).filter((x) => (filter === 'all' ? true : !x.ok));
  const wrongIds = qs.filter((q, k) => !(ans[k] !== undefined && ans[k] !== null && q.opts[ans[k]].ok)).map((q) => q.id);

  return (
    <div className="runner">
      <header className="run-head">
        <button className="icon-btn" onClick={onClose}><Icon n="x" /></button>
        <div className="run-title">Sonuç</div>
        <span style={{ width: 40 }} />
      </header>
      <main className="run-body scroll">
        <div className="score-hero">
          <div className="score serif">{score}</div>
          <div className="muted">{rec.c} doğru · {w} yanlış · {blank} boş · net {(rec.net ?? rec.c).toLocaleString('tr-TR')}</div>
          <div className="muted small">AÖF kuralı: 4 yanlış 1 doğruyu götürür · {Math.floor(rec.sec / 60)} dk {rec.sec % 60} sn</div>
          <div className="score-msg">{score >= 85 ? 'Sınava hazırsın. Çok iyi!' : score >= 60 ? 'İyi gidiyor, zayıf konuları kapat.' : 'Zayıf konulara odaklan, yarın tekrar dene.'}</div>
        </div>

        <div className="card">
          {Object.entries(byUnit).map(([u, v]) => (
            <div key={u} className="unit-row">
              <span>{u === '5' ? 'Bonus' : `Ünite ${u}`}</span>
              <div className="bar small"><div style={{ width: `${(v.c / v.n) * 100}%` }} /></div>
              <b>{v.c}/{v.n}</b>
            </div>
          ))}
        </div>

        {weakTopics.length > 0 && (
          <>
            <div className="section-title">Dönmen gereken konular</div>
            <div className="card list">
              {weakTopics.map(([t, k]) => (
                <div key={t} className="row"><div className="row-t">{TOPICS[t].title}</div><div className="row-s">{k} yanlış</div></div>
              ))}
            </div>
            <button className="btn primary wide" onClick={() => onDrillWrong(wrongIds)}>Yanlışları tekrar çöz ({wrongIds.length})</button>
          </>
        )}

        <div className="seg">
          <button className={filter === 'wrong' ? 'on' : ''} onClick={() => setFilter('wrong')}>Yanlış/boş</button>
          <button className={filter === 'all' ? 'on' : ''} onClick={() => setFilter('all')}>Tümü</button>
        </div>
        {shown.map(({ q, k, a, ok }) => (
          <div key={k} className={`card review-q ${ok ? 'okb' : 'badb'}`}>
            <TopicTag topic={q.topic} />
            <p className="q-text sm"><b>{k + 1}.</b> {q.q}</p>
            {a !== undefined && a !== null && !ok && <div className="your">Senin cevabın: {q.opts[a].t}</div>}
            {(a === undefined || a === null) && <div className="your">Boş bıraktın</div>}
            <div className="right">✓ {q.opts.find((o) => o.ok).t}</div>
            <div className="explain-sm"><Rich text={q.e} onTerm={setTerm} /></div>
          </div>
        ))}
        <button className="btn ghost wide" onClick={onClose}>Kapat</button>
      </main>
      <TermSheet term={term} onClose={() => setTerm(null)} />
    </div>
  );
}
