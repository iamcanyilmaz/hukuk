import { useSyncExternalStore } from 'react';
import { ITEMS_BY_ID, TOPICS, CARDS, QS, NOTES, EXAM_DATE } from '../data/index.js';

const KEY = 'htk-v1';
const MIN = 60 * 1000;
const H = 60 * MIN;
const D = 24 * H;
// Sınava 5 gün kaldığı için aralıklar sıkıştırıldı (Leitner kutuları)
export const INTERVALS = [0, 10 * MIN, 3 * H, 1 * D, 2 * D, 4 * D];

const blank = () => ({
  v: 1,
  srs: {}, // itemId -> {box, due, r, w, last}
  wrong: {}, // qid -> ts
  days: {}, // 'YYYY-MM-DD' -> {a, c, cards, units:{1:n}, review:bool}
  read: {}, // topicId -> ts
  exams: [], // {ts, n, c, units, sec}
  settings: { theme: 'auto', examDate: EXAM_DATE, name: 'Can' },
});

function load() {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return blank();
    const s = JSON.parse(raw);
    return { ...blank(), ...s, settings: { ...blank().settings, ...(s.settings || {}) } };
  } catch {
    return blank();
  }
}

let state = load();
const subs = new Set();

function save() {
  try {
    localStorage.setItem(KEY, JSON.stringify(state));
  } catch {
    /* depolama dolu veya kapalı */
  }
}

export function setState(fn) {
  state = fn(state);
  save();
  subs.forEach((f) => f());
}

export function getState() {
  return state;
}

export function useStore(sel = (s) => s) {
  return useSyncExternalStore(
    (f) => {
      subs.add(f);
      return () => subs.delete(f);
    },
    () => sel(state),
  );
}

export function today(d = new Date()) {
  const z = new Date(d.getTime() - d.getTimezoneOffset() * 60000);
  return z.toISOString().slice(0, 10);
}

function bumpDay(s, patch) {
  const k = today();
  const d = s.days[k] || { a: 0, c: 0, cards: 0, units: {}, review: false };
  return { ...s.days, [k]: patch(d) };
}

// Kart veya soru sonucu kaydet. grade: 0 = bilemedim, 1 = zor, 2 = bildim
export function grade(itemId, g) {
  const it = ITEMS_BY_ID[itemId];
  setState((s) => {
    const prev = s.srs[itemId] || { box: 0, due: 0, r: 0, w: 0 };
    let box;
    let due;
    const now = Date.now();
    if (g === 0) {
      box = 1;
      due = now + 2 * MIN;
    } else if (g === 1) {
      box = Math.max(1, prev.box);
      due = now + INTERVALS[box] / 2;
    } else {
      box = Math.min(5, prev.box + 1);
      due = now + INTERVALS[box];
    }
    const srs = { ...s.srs, [itemId]: { box, due, r: prev.r + (g > 0 ? 1 : 0), w: prev.w + (g === 0 ? 1 : 0), last: now } };
    let wrong = s.wrong;
    if (it?.kind === 'q') {
      wrong = { ...s.wrong };
      if (g === 0) wrong[itemId] = now;
      else if (wrong[itemId] && prev.box >= 1 && g === 2) delete wrong[itemId];
    }
    const days = bumpDay(s, (d) =>
      it?.kind === 'q'
        ? { ...d, a: d.a + 1, c: d.c + (g > 0 ? 1 : 0), units: { ...d.units, [it.unit]: (d.units[it.unit] || 0) + 1 } }
        : { ...d, cards: d.cards + 1 },
    );
    return { ...s, srs, wrong, days };
  });
}

export function markRead(topicId) {
  setState((s) => (s.read[topicId] ? s : { ...s, read: { ...s.read, [topicId]: Date.now() } }));
}

export function markReviewDone() {
  setState((s) => ({ ...s, days: bumpDay(s, (d) => ({ ...d, review: true })) }));
}

export function saveExam(rec) {
  setState((s) => ({ ...s, exams: [rec, ...s.exams].slice(0, 50) }));
}

export function setSetting(k, v) {
  setState((s) => ({ ...s, settings: { ...s.settings, [k]: v } }));
}

export function resetAll() {
  setState(() => blank());
}

// ---- Hesaplamalar ----

export function dueItems(s, { kinds = ['term', 'list', 'q'], units } = {}) {
  const now = Date.now();
  return Object.entries(s.srs)
    .filter(([id, r]) => r.box >= 1 && r.due <= now && ITEMS_BY_ID[id] && kinds.includes(ITEMS_BY_ID[id].kind))
    .filter(([id]) => !units || units.includes(ITEMS_BY_ID[id].unit))
    .sort((a, b) => a[1].box - b[1].box || a[1].due - b[1].due)
    .map(([id]) => ITEMS_BY_ID[id]);
}

// 0..1 arası ustalık. Kutu 4+ = tam öğrenilmiş sayılır.
function itemScore(s, id) {
  const r = s.srs[id];
  if (!r) return 0;
  return Math.min(r.box, 4) / 4;
}

const topicItems = {};
[...CARDS, ...QS].forEach((it) => {
  (topicItems[it.topic] ||= []).push(it.id);
});

export function topicMastery(s, topicId) {
  const ids = topicItems[topicId] || [];
  if (!ids.length) return 0;
  return ids.reduce((a, id) => a + itemScore(s, id), 0) / ids.length;
}

export function unitMastery(s, unitId) {
  const ts = Object.values(TOPICS).filter((t) => t.unit === unitId);
  if (!ts.length) return 0;
  const ids = ts.flatMap((t) => topicItems[t.id] || []);
  return ids.reduce((a, id) => a + itemScore(s, id), 0) / (ids.length || 1);
}

export function overallMastery(s, units = [1, 2, 3, 4]) {
  const ids = [...CARDS, ...QS].filter((it) => units.includes(it.unit)).map((it) => it.id);
  return ids.reduce((a, id) => a + itemScore(s, id), 0) / (ids.length || 1);
}

export function streak(s) {
  let n = 0;
  const d = new Date();
  for (;;) {
    const k = today(d);
    const x = s.days[k];
    if (x && (x.a > 0 || x.cards > 0)) n++;
    else if (k !== today()) break;
    d.setDate(d.getDate() - 1);
    if (n > 400) break;
  }
  return n;
}

export function daysLeft(s) {
  const [y, m, dd] = (s.settings.examDate || EXAM_DATE).split('-').map(Number);
  const exam = new Date(y, m - 1, dd);
  const t = new Date();
  const t0 = new Date(t.getFullYear(), t.getMonth(), t.getDate());
  return Math.round((exam - t0) / D);
}

export function seenCount(s, ids) {
  return ids.filter((id) => s.srs[id]).length;
}

export const noteCount = NOTES.length;
