import { useEffect, useState } from 'react';
import { Icon, Hot, Ring, Bar, Rich, TermSheet, ConfirmSheet } from './components.jsx';
import { UNITS, TOPICS, QS, NOTES, TOTALS, unitOf } from './data/index.js';
import {
  useStore, unitMastery, topicMastery, overallMastery, streak, daysLeft, dueItems, today, markRead, setSetting, resetAll,
} from './lib/store.js';

// ---------- 5 günlük plan ----------
function planFor(dl) {
  if (dl <= 0) return { day: 'Sınav günü', unit: null, focus: 'Son tekrar', tasks: ['hot', 'wrong'] };
  if (dl === 1) return { day: 'Son gün', unit: 4, focus: 'Ünite 4 + genel deneme', tasks: ['read', 'drill', 'exam', 'review'] };
  if (dl === 2) return { day: 'Gün 3', unit: 3, focus: 'Ünite 3 · Hukuk sistemleri', tasks: ['read', 'drill', 'review'] };
  if (dl === 3) return { day: 'Gün 2', unit: 2, focus: 'Ünite 2 · Kaynaklar', tasks: ['read', 'drill', 'review'] };
  return { day: dl === 4 ? 'Gün 1' : 'Isınma', unit: 1, focus: 'Ünite 1 · Sosyal düzen ve yaptırım', tasks: ['read', 'drill', 'review'] };
}

export function Home({ go }) {
  const s = useStore();
  const dl = daysLeft(s);
  const plan = planFor(dl);
  const due = dueItems(s).length;
  const wrong = Object.keys(s.wrong).length;
  const td = s.days[today()] || { a: 0, c: 0, cards: 0, units: {}, review: false };
  const hour = new Date().getHours();
  const nightish = hour >= 21 || hour < 4;
  const st = streak(s);
  const om = overallMastery(s);

  const unitTopics = plan.unit ? Object.values(TOPICS).filter((t) => t.unit === plan.unit) : [];
  const readDone = unitTopics.length && unitTopics.every((t) => s.read[t.id]);
  const drillDone = plan.unit && (td.units[plan.unit] || 0) >= 15;
  const examDone = s.exams.some((e) => today(new Date(e.ts)) === today());

  const taskDefs = {
    read: { label: `Konuları oku (${unitTopics.filter((t) => s.read[t.id]).length}/${unitTopics.length})`, done: readDone, act: () => go('unit', { id: plan.unit }) },
    drill: { label: `15 soru çöz (${Math.min(td.units[plan.unit] || 0, 15)}/15)`, done: drillDone, act: () => go('drill', { units: [plan.unit], n: 15, title: `Ünite ${plan.unit} · Soru` }) },
    exam: { label: '20 soruluk genel deneme', done: examDone, act: () => go('tab', { tab: 'exam' }) },
    review: { label: 'Yatmadan önce tekrar', done: td.review, act: () => go('review') },
    hot: { label: 'Çok çıkanlar: 20 soru', done: false, act: () => go('drill', { hot: true, n: 20, title: 'Çok çıkanlar' }) },
    wrong: { label: `Yanlış defterini bitir (${wrong})`, done: wrong === 0, act: () => go('wrong') },
  };

  return (
    <div className="page">
      <div className="home-head">
        <div>
          <div className="eyebrow">HUK101U · Hukukun Temel Kavramları</div>
          <h1 className="serif h1">{greet(hour)}, {s.settings.name}</h1>
        </div>
        <button className="icon-btn" onClick={() => go('settings')} aria-label="Ayarlar"><Icon n="gear" /></button>
      </div>

      <div className="hero">
        <div>
          <div className="hero-num serif">{dl > 0 ? dl : dl === 0 ? 'Bugün' : '—'}</div>
          <div className="hero-sub">{dl > 0 ? 'gün kaldı · Ara sınav 5-6 Aralık' : dl === 0 ? 'Sınav günü. Başarılar!' : 'Ara sınav geçti'}</div>
        </div>
        <Ring value={om} size={76} />
      </div>

      <div className="card plan">
        <div className="plan-head">
          <span className="pill dark">{plan.day}</span>
          <span className="plan-focus">{plan.focus}</span>
        </div>
        {plan.tasks.map((k) => {
          const t = taskDefs[k];
          return (
            <button key={k} className={`task ${t.done ? 'done' : ''}`} onClick={t.act}>
              <span className="tick">{t.done && <Icon n="check" size={14} stroke={3} />}</span>
              <span className="task-l">{t.label}</span>
              <Icon n="chev" size={18} />
            </button>
          );
        })}
      </div>

      <div className="actions">
        <button className="action a1" onClick={() => go('quick')}>
          <Icon n="bolt" size={26} />
          <b>Yolda</b>
          <span>5 dk · not + soru + kart</span>
        </button>
        <button className={`action a2 ${nightish ? 'glow' : ''}`} onClick={() => go('review')}>
          <Icon n="moon" size={26} />
          <b>Yatmadan önce</b>
          <span>{due > 0 ? `${due} kart tekrar bekliyor` : 'Günün tekrarı'}</span>
        </button>
        <button className="action a3" onClick={() => go('tab', { tab: 'exam' })}>
          <Icon n="exam" size={26} />
          <b>Deneme sınavı</b>
          <span>AÖF formatı · süreli</span>
        </button>
        <button className="action a4" onClick={() => go('drill', { hot: true, n: 15, title: 'Çok çıkanlar' })}>
          <Icon n="flame" size={26} />
          <b>Çok çıkanlar</b>
          <span>Son yılların favorileri</span>
        </button>
      </div>

      <div className="stats">
        <div><b>{st}</b><span>gün seri</span></div>
        <div><b>{td.a}</b><span>bugün soru</span></div>
        <div><b>{td.a ? Math.round((td.c / td.a) * 100) : 0}%</b><span>isabet</span></div>
        <button onClick={() => go('wrong')}><b className={wrong ? 'red' : ''}>{wrong}</b><span>yanlış defteri</span></button>
      </div>

      <div className="section-title">Üniteler</div>
      <div className="card list">
        {UNITS.map((u) => (
          <button key={u.id} className="row tap" onClick={() => go('unit', { id: u.id })}>
            <div className="row-main">
              <div className="row-t">{u.bonus ? '★ ' : `${u.id}. `}{u.title}</div>
              <Bar value={unitMastery(s, u.id)} />
            </div>
            <div className="row-pct">%{Math.round(unitMastery(s, u.id) * 100)}</div>
          </button>
        ))}
      </div>
      <p className="foot-note">{TOTALS.notes} kısa not · {TOTALS.cards} kart · {TOTALS.qs} soru. Sorular senin notlarından yazıldı; son yıllarda sık çıkan konular 🔥 ile işaretli.</p>
    </div>
  );
}

function greet(h) {
  if (h < 5) return 'İyi geceler';
  if (h < 12) return 'Günaydın';
  if (h < 18) return 'Merhaba';
  return 'İyi akşamlar';
}

// ---------- Konular ----------
export function Learn({ go }) {
  const s = useStore();
  return (
    <div className="page">
      <h1 className="serif h1">Konular</h1>
      <p className="muted">Ünite seç, kısa notları oku, anahtar kelimelere dokunarak tanımını gör.</p>
      {UNITS.map((u) => (
        <button key={u.id} className={`unit-card ${u.bonus ? 'bonus' : ''}`} onClick={() => go('unit', { id: u.id })}>
          <div className="unit-num serif">{u.bonus ? '★' : u.id}</div>
          <div className="unit-body">
            <div className="unit-title">{u.title}</div>
            <div className="unit-meta">{u.topics.length} konu · {QS.filter((q) => q.unit === u.id).length} soru</div>
            <Bar value={unitMastery(s, u.id)} />
          </div>
          <Icon n="chev" />
        </button>
      ))}
    </div>
  );
}

export function UnitView({ id, go, back }) {
  const s = useStore();
  const u = unitOf(id);
  return (
    <div className="page">
      <button className="back" onClick={back}><Icon n="back" size={20} /> Geri</button>
      <div className="eyebrow">{u.bonus ? 'Bonus' : `Ünite ${u.id}`}</div>
      <h1 className="serif h1">{u.title}</h1>
      {u.bonus && <div className="callout"><Icon n="alert" size={18} /> Bu kısım senin notlarında yok; son yılların ara sınavlarında sorulduğu için eklendi.</div>}
      <div className="btn-row">
        <button className="btn primary" onClick={() => go('drill', { units: [u.id], n: 15, title: `${u.bonus ? 'Bonus' : `Ünite ${u.id}`} · Soru` })}>15 soru çöz</button>
        <button className="btn ghost" onClick={() => go('cards', { units: [u.id], title: `${u.bonus ? 'Bonus' : `Ünite ${u.id}`} · Kartlar` })}>Kartlar</button>
      </div>
      <div className="card list">
        {u.topics.map((t) => {
          const m = topicMastery(s, t.id);
          return (
            <button key={t.id} className="row tap" onClick={() => go('topic', { id: t.id })}>
              <div className="row-main">
                <div className="row-t">
                  {s.read[t.id] && <span className="read-dot" title="Okundu" />} {t.title}
                </div>
                <div className="row-s">
                  {t.notes.length} not {t.hot >= 4 && <Hot small />}
                </div>
              </div>
              <Ring value={m} size={40} />
            </button>
          );
        })}
      </div>
      {u.timeline && (
        <>
          <div className="section-title">Zaman çizelgesi</div>
          <div className="card timeline">
            {u.timeline.map(([y, e]) => (
              <div key={y} className="tl"><b>{y}</b><span>{e}</span></div>
            ))}
          </div>
        </>
      )}
    </div>
  );
}

export function TopicView({ id, go, back }) {
  const s = useStore();
  const t = TOPICS[id];
  const u = unitOf(t.unit);
  const [term, setTerm] = useState(null);
  useEffect(() => { markRead(id); }, [id]);
  const lists = (u.lists || []).filter((l) => l.topic === id);
  const comps = (u.compare || []).filter((c) => c.topic === id);
  const nq = QS.filter((q) => q.topic === id).length;
  const topicIds = u.topics.map((x) => x.id);
  const idx = topicIds.indexOf(id);
  return (
    <div className="page">
      <button className="back" onClick={back}><Icon n="back" size={20} /> {u.bonus ? 'Bonus' : `Ünite ${u.id}`}</button>
      <h1 className="serif h1">{t.title}</h1>
      <div className="topic-meta">
        {t.hot >= 4 && <Hot />}
        <span className="muted">Ustalık %{Math.round(topicMastery(s, id) * 100)}</span>
      </div>
      <div className="notes">
        {t.notes.map((n, i) => (
          <div key={i} className="note-line">
            <span className="nl-num">{i + 1}</span>
            <p><Rich text={n} onTerm={setTerm} /></p>
          </div>
        ))}
      </div>
      {lists.map((l) => (
        <div key={l.title} className="card mini">
          <div className="label">{l.title}</div>
          <ol className="olist">{l.items.map((x, i) => <li key={i}>{x}</li>)}</ol>
          {l.hint && <div className="hint">💡 {l.hint}</div>}
        </div>
      ))}
      {comps.map((c) => (
        <div key={c.title} className="card mini">
          <div className="label">⚖️ {c.title}</div>
          <div className="tbl-wrap">
            <table className="tbl">
              <thead><tr>{c.cols.map((h, i) => <th key={i}>{h}</th>)}</tr></thead>
              <tbody>{c.rows.map((r, i) => <tr key={i}>{r.map((x, j) => <td key={j}>{x}</td>)}</tr>)}</tbody>
            </table>
          </div>
        </div>
      ))}
      <div className="btn-row sticky-actions">
        <button className="btn primary" onClick={() => go('drill', { topic: id, n: nq, title: t.title })}>{nq} soru çöz</button>
        <button className="btn ghost" onClick={() => go('cards', { topic: id, units: [t.unit], title: t.title })}>Kartlar</button>
      </div>
      {idx < topicIds.length - 1 && (
        <button className="next-topic" onClick={() => go('topic', { id: topicIds[idx + 1] }, true)}>
          Sonraki konu: <b>{TOPICS[topicIds[idx + 1]].title}</b> <Icon n="chev" size={18} />
        </button>
      )}
      <TermSheet term={term} onClose={() => setTerm(null)} />
    </div>
  );
}

// ---------- Kartlar ----------
export function CardsHome({ go }) {
  const s = useStore();
  const due = dueItems(s, { kinds: ['term', 'list'] }).length;
  return (
    <div className="page">
      <h1 className="serif h1">Kartlar</h1>
      <p className="muted">Ön yüzde kavram, arkada tanım. "Bilemedim" dediğin kart birkaç dakika sonra, "Bildim" dediğin günler sonra geri gelir.</p>
      <div className="deck-grid">
        <button className="deck d1" onClick={() => go('cards', { mode: 'smart', title: 'Akıllı deste' })}>
          <b>Akıllı deste</b><span>Yeni ve zayıf kartlar önce</span>
        </button>
        <button className="deck d2" onClick={() => go('cards', { mode: 'due', title: 'Tekrar zamanı' })}>
          <b>Tekrar zamanı</b><span>{due} kart bekliyor</span>
        </button>
        <button className="deck d3" onClick={() => go('cards', { mode: 'hot', title: 'Çok çıkanlar' })}>
          <b>🔥 Çok çıkanlar</b><span>Sınavda sık sorulan kavramlar</span>
        </button>
        {UNITS.map((u) => (
          <button key={u.id} className="deck" onClick={() => go('cards', { units: [u.id], title: u.bonus ? 'Bonus kartlar' : `Ünite ${u.id} kartları` })}>
            <b>{u.bonus ? '★ Bonus' : `Ünite ${u.id}`}</b><span>{u.short}</span>
          </button>
        ))}
      </div>
    </div>
  );
}

// ---------- Yanlış defteri ----------
export function Wrong({ go, back }) {
  const s = useStore();
  const [term, setTerm] = useState(null);
  const ids = Object.keys(s.wrong).sort((a, b) => s.wrong[b] - s.wrong[a]);
  const qs = ids.map((id) => QS.find((q) => q.id === id)).filter(Boolean);
  return (
    <div className="page">
      <button className="back" onClick={back}><Icon n="back" size={20} /> Geri</button>
      <h1 className="serif h1">Yanlış defteri</h1>
      <p className="muted">Yanlış yaptığın sorular burada birikir. Tekrar çözüp doğru bildiğinde defterden silinir.</p>
      {qs.length > 0 ? (
        <>
          <button className="btn primary wide" onClick={() => go('drill', { ids, n: ids.length, title: 'Yanlış defteri' })}>Hepsini tekrar çöz ({qs.length})</button>
          {qs.map((q) => (
            <div key={q.id} className="card review-q badb">
              <div className="eyebrow">{unitOf(q.unit).bonus ? 'Bonus' : `Ünite ${q.unit}`} · {TOPICS[q.topic].title}</div>
              <p className="q-text sm">{q.q}</p>
              <div className="right">✓ {q.o[q.a]}</div>
              <div className="explain-sm"><Rich text={q.e} onTerm={setTerm} /></div>
            </div>
          ))}
        </>
      ) : (
        <div className="empty"><div className="serif big">Defter temiz ✓</div><p>Yanlış yaptığın her soru otomatik buraya eklenir.</p></div>
      )}
      <TermSheet term={term} onClose={() => setTerm(null)} />
    </div>
  );
}

// ---------- Ayarlar ----------
export function Settings({ back }) {
  const s = useStore();
  const [ask, setAsk] = useState(null);
  return (
    <div className="page">
      <button className="back" onClick={back}><Icon n="back" size={20} /> Geri</button>
      <h1 className="serif h1">Ayarlar</h1>
      <div className="card">
        <div className="label">Tema</div>
        <div className="chips">
          {[['auto', 'Otomatik'], ['light', 'Açık'], ['dark', 'Koyu']].map(([k, l]) => (
            <button key={k} className={`chip ${s.settings.theme === k ? 'on' : ''}`} onClick={() => setSetting('theme', k)}>{l}</button>
          ))}
        </div>
        <p className="muted small">Otomatik: telefonun ayarı + akşam 21:00'den sonra koyu.</p>
        <div className="label">İsim</div>
        <input className="input" value={s.settings.name} onChange={(e) => setSetting('name', e.target.value)} />
        <div className="label">Sınav tarihi</div>
        <input className="input" type="date" value={s.settings.examDate} onChange={(e) => setSetting('examDate', e.target.value)} />
        <p className="muted small">Final için (16-17 Ocak) tarihi buradan değiştirebilirsin.</p>
      </div>
      <div className="card">
        <div className="label">İlerleme</div>
        <p className="muted small">İlerlemen bu cihazda saklanır. Toplam {Object.keys(s.srs).length} kart/soru görüldü, {s.exams.length} deneme çözüldü.</p>
        <button className="btn danger wide" onClick={() => setAsk({ title: 'Tüm ilerleme silinsin mi?', text: 'Kartlar, yanlış defteri ve denemeler sıfırlanır.', okLabel: 'Sıfırla', danger: true, ok: resetAll })}>İlerlemeyi sıfırla</button>
      </div>
      <p className="foot-note">İçerik: Anadolu Üniversitesi AÖF HUK101U ünite özetleri (Ünite 1-4) + son yılların ara sınavlarında sık sorulan konular. Sorular özgün olarak yazılmıştır.</p>
      <ConfirmSheet ask={ask} onClose={() => setAsk(null)} />
    </div>
  );
}

export { NOTES };
