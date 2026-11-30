import { useEffect, useState } from 'react';
import { Icon } from './components.jsx';
import Runner from './Runner.jsx';
import { ExamSetup, ExamRun, ExamResult } from './Exam.jsx';
import { Home, Learn, UnitView, TopicView, CardsHome, Wrong, Settings } from './Screens.jsx';
import { useStore, getState } from './lib/store.js';
import { buildQuick, buildReview, buildCards, buildDrill } from './lib/session.js';

const TABS = [
  ['home', 'Bugün', 'home'],
  ['learn', 'Konular', 'book'],
  ['quick', 'Yolda', 'bolt'],
  ['cards', 'Kartlar', 'cards'],
  ['exam', 'Sınav', 'exam'],
];

function useTheme() {
  const s = useStore();
  const [tick, setTick] = useState(0);
  useEffect(() => {
    const t = setInterval(() => setTick((x) => x + 1), 5 * 60 * 1000);
    const mq = window.matchMedia('(prefers-color-scheme: dark)');
    const f = () => setTick((x) => x + 1);
    mq.addEventListener?.('change', f);
    return () => { clearInterval(t); mq.removeEventListener?.('change', f); };
  }, []);
  const pref = s.settings.theme;
  const h = new Date().getHours();
  const sysDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
  const dark = pref === 'dark' || (pref === 'auto' && (sysDark || h >= 21 || h < 6));
  useEffect(() => {
    document.documentElement.dataset.theme = dark ? 'dark' : 'light';
    document.querySelector('meta[name=theme-color]')?.setAttribute('content', dark ? '#0d0e12' : '#f4f2ec');
  }, [dark, tick]);
  return dark;
}

export default function App() {
  useTheme();
  const [tab, setTab] = useState('home');
  const [stack, setStack] = useState([]); // sayfa yığını
  const [overlay, setOverlay] = useState(null); // tam ekran oturum

  useEffect(() => { window.scrollTo(0, 0); }, [tab, stack.length, overlay]);

  const openRunner = (title, build, extra = {}) => {
    const steps = build();
    setOverlay({ kind: 'run', title, steps, build, ...extra });
  };

  function go(name, p = {}, replace = false) {
    const s = getState();
    switch (name) {
      case 'tab':
        setStack([]);
        if (p.tab === 'quick') return go('quick');
        setTab(p.tab);
        return;
      case 'quick':
        return openRunner('Yolda · 5 dk', () => buildQuick(s, {}));
      case 'review':
        return openRunner('Yatmadan önce', () => buildReview(getState()), { night: true, review: true });
      case 'drill':
        return openRunner(p.title || 'Soru çöz', () => buildDrill(getState(), p));
      case 'cards':
        return openRunner(p.title || 'Kartlar', () => buildCards(getState(), p));
      default:
        setStack((st) => (replace ? [...st.slice(0, -1), { name, p }] : [...st, { name, p }]));
    }
  }
  const back = () => setStack((st) => st.slice(0, -1));

  if (overlay?.kind === 'run')
    return (
      <Runner
        key={overlay.steps.map((x) => x.item.id).join()}
        title={overlay.title}
        steps={overlay.steps}
        night={overlay.night}
        review={overlay.review}
        onClose={() => setOverlay(null)}
        onAgain={() => setOverlay({ ...overlay, steps: overlay.build() })}
      />
    );
  if (overlay?.kind === 'exam')
    return <ExamRun cfg={overlay.cfg} onClose={() => setOverlay(null)} onFinish={(data) => setOverlay({ kind: 'result', data })} />;
  if (overlay?.kind === 'result')
    return (
      <ExamResult
        data={overlay.data}
        onClose={() => setOverlay(null)}
        onDrillWrong={(ids) => go('drill', { ids, n: ids.length, title: 'Sınav yanlışları' })}
      />
    );

  const top = stack[stack.length - 1];
  let page;
  if (top?.name === 'unit') page = <UnitView id={top.p.id} go={go} back={back} />;
  else if (top?.name === 'topic') page = <TopicView id={top.p.id} go={go} back={back} />;
  else if (top?.name === 'wrong') page = <Wrong go={go} back={back} />;
  else if (top?.name === 'settings') page = <Settings back={back} />;
  else if (tab === 'home') page = <Home go={go} />;
  else if (tab === 'learn') page = <Learn go={go} />;
  else if (tab === 'cards') page = <CardsHome go={go} />;
  else if (tab === 'exam') page = <ExamSetup onStart={(cfg) => setOverlay({ kind: 'exam', cfg })} />;

  return (
    <div className="app">
      <div className="scroll-area" key={(top?.name || tab) + (top?.p?.id || '')}>{page}</div>
      <nav className="tabbar">
        {TABS.map(([k, l, ic]) => (
          <button key={k} className={tab === k && !stack.length ? 'on' : ''} onClick={() => go('tab', { tab: k })}>
            <Icon n={ic} size={22} stroke={tab === k ? 2.2 : 1.7} />
            <span>{l}</span>
          </button>
        ))}
      </nav>
    </div>
  );
}
