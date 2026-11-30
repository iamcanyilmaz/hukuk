import u1 from './u1.js';
import u2 from './u2.js';
import u3 from './u3.js';
import u4 from './u4.js';
import bonus from './bonus.js';

export const EXAM_DATE = '2026-12-05';
export const COURSE = { code: 'HUK101U', name: 'Hukukun Temel Kavramları' };

export const UNITS = [u1, u2, u3, u4, bonus];
export const CORE_UNITS = [1, 2, 3, 4];

export const TOPICS = {};
export const NOTES = [];
export const TERMS = [];
export const QS = [];
export const LISTS = [];

for (const u of UNITS) {
  u.topics.forEach((t) => {
    TOPICS[t.id] = { ...t, unit: u.id };
    t.notes.forEach((text, i) => NOTES.push({ id: `n:${t.id}:${i}`, topic: t.id, unit: u.id, text }));
  });
  u.terms.forEach(([topic, term, def, hot], i) =>
    TERMS.push({ id: `t:${u.id}:${i}`, kind: 'term', topic, unit: u.id, term, def, hot: !!hot }),
  );
  u.qs.forEach((q, i) =>
    QS.push({
      id: `q:${u.id}:${i}`,
      kind: 'q',
      topic: q.t,
      unit: u.id,
      q: q.q,
      o: q.o,
      a: q.a ?? 0,
      e: q.e,
      ns: !!q.ns,
      hot: !!q.hot,
    }),
  );
  (u.lists || []).forEach((l, i) =>
    LISTS.push({ id: `l:${u.id}:${i}`, kind: 'list', unit: u.id, ...l }),
  );
}

// Flash kartlar: kavramlar + "say/sırala" listeleri
export const CARDS = [
  ...TERMS,
  ...LISTS.map((l) => ({ id: l.id, kind: 'list', topic: l.topic, unit: l.unit, term: l.title, items: l.items, hint: l.hint, hot: (TOPICS[l.topic]?.hot ?? 0) >= 4 })),
];

export const ITEMS_BY_ID = {};
[...CARDS, ...QS].forEach((it) => (ITEMS_BY_ID[it.id] = it));

// Notlardaki **kalın** kelimeler için sözlük (dokununca tanım)
export const GLOSSARY = {};
TERMS.forEach((t) => {
  const key = norm(t.term);
  GLOSSARY[key] = t;
  // "Ahlak kuralları" → "ahlak" eşleşmesi için kısa anahtar
  const short = key.split(' (')[0];
  if (!GLOSSARY[short]) GLOSSARY[short] = t;
});

export function norm(s) {
  return s.toLocaleLowerCase('tr').replace(/[^\p{L}\p{N} ()/]/gu, '').trim();
}

export function unitOf(id) {
  return UNITS.find((u) => u.id === id);
}

export const TOTALS = {
  topics: Object.keys(TOPICS).length,
  notes: NOTES.length,
  cards: CARDS.length,
  qs: QS.length,
};
