import { NOTES, CARDS, QS, TOPICS, CORE_UNITS } from '../data/index.js';
import { dueItems, topicMastery } from './store.js';

export function shuffle(arr) {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

// Soru şıklarını karıştır; doğru cevabın yeni yerini döndür
export function prepareQ(q) {
  if (q.ns) return { ...q, opts: q.o.map((t, i) => ({ t, ok: i === q.a })) };
  return { ...q, opts: shuffle(q.o.map((t, i) => ({ t, ok: i === q.a }))) };
}

// Konu ağırlığı: zayıf + çok çıkan konular öne
function topicWeight(s, tid) {
  const t = TOPICS[tid];
  const m = topicMastery(s, tid);
  return (1 - m) * 2 + (t.hot || 0) * 0.35 + Math.random() * 0.8;
}

// "Yolda" oturumu: kısa not → soru → kart döngüsü
export function buildQuick(s, { units = CORE_UNITS, len = 12 } = {}) {
  const topics = Object.values(TOPICS)
    .filter((t) => units.includes(t.unit))
    .map((t) => ({ id: t.id, w: topicWeight(s, t.id) }))
    .sort((a, b) => b.w - a.w)
    .slice(0, 6)
    .map((t) => t.id);

  const due = dueItems(s, { units }).slice(0, 4);
  const steps = [];
  const used = new Set();
  let ti = 0;
  while (steps.length < len) {
    const tid = topics[ti % topics.length];
    ti++;
    const notes = shuffle(NOTES.filter((n) => n.topic === tid && !used.has(n.id)));
    const qs = shuffle(QS.filter((q) => q.topic === tid && !used.has(q.id)));
    const cards = shuffle(CARDS.filter((c) => c.topic === tid && !used.has(c.id)));
    if (notes[0]) { steps.push({ type: 'note', item: notes[0] }); used.add(notes[0].id); }
    if (qs[0] && steps.length < len) { steps.push({ type: 'q', item: prepareQ(qs[0]) }); used.add(qs[0].id); }
    if (cards[0] && steps.length < len) { steps.push({ type: 'card', item: cards[0] }); used.add(cards[0].id); }
    if (due.length && steps.length < len) {
      const d = due.shift();
      if (!used.has(d.id)) {
        steps.push(d.kind === 'q' ? { type: 'q', item: prepareQ(d) } : { type: 'card', item: d });
        used.add(d.id);
      }
    }
    if (ti > 40) break;
  }
  return steps.slice(0, len);
}

// Gece tekrarı: vadesi gelenler + yanlış defteri
export function buildReview(s, { max = 25 } = {}) {
  const due = dueItems(s);
  const wrongIds = Object.keys(s.wrong).filter((id) => !due.find((d) => d.id === id));
  const wrong = wrongIds.map((id) => QS.find((q) => q.id === id)).filter(Boolean);
  let items = [...due, ...wrong];
  if (items.length < 8) {
    // az kart varsa: görülmüş ama kutusu düşük olanlar
    const extra = [...CARDS, ...QS]
      .filter((it) => s.srs[it.id] && s.srs[it.id].box <= 3 && !items.find((x) => x.id === it.id))
      .sort((a, b) => s.srs[a.id].box - s.srs[b.id].box);
    items = [...items, ...extra];
  }
  return items.slice(0, max).map((it) => (it.kind === 'q' ? { type: 'q', item: prepareQ(it) } : { type: 'card', item: it }));
}

export function buildCards(s, { units = CORE_UNITS, mode = 'smart', topic, max = 30 } = {}) {
  let pool = CARDS.filter((c) => units.includes(c.unit) && (!topic || c.topic === topic));
  if (mode === 'hot') pool = pool.filter((c) => c.hot);
  if (mode === 'due') {
    const due = new Set(dueItems(s, { kinds: ['term', 'list'] }).map((d) => d.id));
    pool = pool.filter((c) => due.has(c.id));
  }
  // akıllı sıralama: yeni ve zayıflar önce
  pool = shuffle(pool).sort((a, b) => (s.srs[a.id]?.box ?? -1) - (s.srs[b.id]?.box ?? -1));
  return pool.slice(0, max).map((c) => ({ type: 'card', item: c }));
}

export function buildDrill(s, { units = CORE_UNITS, topic, hot, n = 10, ids } = {}) {
  let pool = ids ? QS.filter((q) => ids.includes(q.id)) : QS.filter((q) => units.includes(q.unit) && (!topic || q.topic === topic));
  if (hot) pool = pool.filter((q) => q.hot);
  pool = shuffle(pool).sort((a, b) => (s.srs[a.id]?.box ?? -1) - (s.srs[b.id]?.box ?? -1));
  return pool.slice(0, n).map((q) => ({ type: 'q', item: prepareQ(q) }));
}

// Deneme sınavı: ünitelere dengeli dağıt, çok çıkanlara hafif ağırlık
export function buildExam({ units = CORE_UNITS, n = 20 }) {
  const per = Math.floor(n / units.length);
  let rest = n - per * units.length;
  const out = [];
  for (const u of shuffle(units)) {
    const k = per + (rest-- > 0 ? 1 : 0);
    const pool = QS.filter((q) => q.unit === u);
    const hot = shuffle(pool.filter((q) => q.hot));
    const cold = shuffle(pool.filter((q) => !q.hot));
    const pick = [...hot.slice(0, Math.ceil(k * 0.6)), ...cold].slice(0, k);
    out.push(...(pick.length < k ? [...pick, ...shuffle(pool).filter((q) => !pick.includes(q)).slice(0, k - pick.length)] : pick));
  }
  return shuffle(out).map(prepareQ);
}
