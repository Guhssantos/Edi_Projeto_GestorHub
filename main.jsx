import React, { useState } from 'react';

const ACCENT = '#0f6cbd';
const TODAY = { y: 2026, m: 6, d: 17 }; // 17 de julho de 2026
const monthNames = ['Janeiro','Fevereiro','Março','Abril','Maio','Junho','Julho','Agosto','Setembro','Outubro','Novembro','Dezembro'];
const weekdaysShort = ['Do','Se','Te','Qu','Qu','Se','Sá'];
const weekdayFull = ['Domingo','Segunda-feira','Terça-feira','Quarta-feira','Quinta-feira','Sexta-feira','Sábado'];

function buildCalendar(viewY, viewM, selDay, showToday, onPick) {
  const daysInMonth = (y, m) => new Date(y, m + 1, 0).getDate();
  const firstWeekday = new Date(viewY, viewM, 1).getDay();
  const nDays = daysInMonth(viewY, viewM);
  const prevNDays = daysInMonth(viewY, viewM === 0 ? 11 : viewM - 1);
  const days = [];
  for (let i = 0; i < firstWeekday; i++) {
    days.push({ key: 'p' + i, num: prevNDays - firstWeekday + 1 + i, bg: 'transparent', color: '#d2d0ce', weight: 400, onClick: () => {} });
  }
  for (let d = 1; d <= nDays; d++) {
    const isSel = d === selDay;
    const isTd = showToday && d === TODAY.d && viewM === TODAY.m && viewY === TODAY.y;
    days.push({ key: 'd' + d, num: d, bg: isSel ? '#242424' : 'transparent', color: isSel ? '#fff' : '#242424', weight: (isSel || isTd) ? 700 : 400, onClick: () => onPick(d) });
  }
  while (days.length % 7 !== 0) days.push({ key: 'n' + days.length, num: '', bg: 'transparent', color: '#d2d0ce', weight: 400, onClick: () => {} });
  return days;
}

function MiniCalendar({ viewY, viewM, days, monthLabel, onPrev, onNext }) {
  return (
    <div>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 14 }}>
        <button onClick={onPrev} style={{ background: 'none', border: 'none', fontSize: 18, color: '#616161', cursor: 'pointer', width: 30, height: 30 }}>‹</button>
        <span style={{ fontSize: 15, fontWeight: 700, color: '#242424' }}>{monthLabel}</span>
        <button onClick={onNext} style={{ background: 'none', border: 'none', fontSize: 18, color: '#616161', cursor: 'pointer', width: 30, height: 30 }}>›</button>
      </div>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7,1fr)', gap: 2, marginBottom: 4 }}>
        {weekdaysShort.map((w, i) => (
          <div key={i} style={{ textAlign: 'center', fontSize: 10.5, fontWeight: 600, color: '#a19f9d', padding: '4px 0' }}>{w}</div>
        ))}
      </div>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7,1fr)', gap: 2 }}>
        {days.map((d) => (
          <button key={d.key} onClick={d.onClick} style={{ aspectRatio: '1', border: 'none', background: d.bg, color: d.color, borderRadius: '50%', fontSize: 13, fontWeight: d.weight, cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            {d.num}
          </button>
        ))}
      </div>
    </div>
  );
}

export default function App() {
  const accent = ACCENT;
  const compact = false;
  const showTimeline = true;
  const cardPad = compact ? '13px 14px 15px' : '18px 18px 20px';
  const sectionPad = compact ? '12px 16px 20px' : '18px 16px 24px';
  const listGap = compact ? 6 : 9;

  const [tab, setTab] = useState(0);
  const [showCal, setShowCal] = useState(false);
  const [viewY, setViewY] = useState(2026);
  const [viewM, setViewM] = useState(6);
  const [selDay, setSelDay] = useState(17);
  const [showSettings, setShowSettings] = useState(false);

  const [reminders, setReminders] = useState([
    { id: 1, text: 'Enviar relatório semanal de riscos', done: false, due: '2026-07-18T17:00', priority: 'alta', repeat: 'weekly' },
    { id: 2, text: 'Confirmar sala para reunião de terça', done: true, due: '2026-07-21T09:00', priority: 'media', repeat: 'none' },
    { id: 3, text: 'Revisar proposta do fornecedor', done: false, due: '', priority: 'media', repeat: 'none' },
    { id: 4, text: 'Arrumar a mesa de trabalho', done: false, due: '2026-07-17T00:00', priority: 'baixa', repeat: 'daily' },
  ]);
  const [completedOpen, setCompletedOpen] = useState(false);

  const [showTaskModal, setShowTaskModal] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [taskText, setTaskText] = useState('');
  const [taskPriority, setTaskPriority] = useState('baixa');
  const [taskRepeat, setTaskRepeat] = useState('none');
  const [taskViewY, setTaskViewY] = useState(2026);
  const [taskViewM, setTaskViewM] = useState(6);
  const [taskSelDay, setTaskSelDay] = useState(null);
  const [taskTime, setTaskTime] = useState('');
  const [showDatePicker, setShowDatePicker] = useState(false);
  const [showMoreOptions, setShowMoreOptions] = useState(false);

  const isTodaySelected = selDay === TODAY.d && viewM === TODAY.m && viewY === TODAY.y;
  const calDays = buildCalendar(viewY, viewM, selDay, true, (d) => { setSelDay(d); setShowCal(false); });
  const monthLabel = monthNames[viewM] + ' ' + viewY;
  const prevMonth = () => viewM === 0 ? (setViewM(11), setViewY(viewY - 1)) : setViewM(viewM - 1);
  const nextMonth = () => viewM === 11 ? (setViewM(0), setViewY(viewY + 1)) : setViewM(viewM + 1);
  const selectedDateLabel = weekdayFull[new Date(viewY, viewM, selDay).getDay()] + ', ' + selDay + ' de ' + monthNames[viewM].toLowerCase();
  const stopClick = (e) => e.stopPropagation();

  // ---- AGENDA / EVENTS ----
  const C = { meet: accent, focus: '#8764b8', break: '#107c41', oneone: '#c19c00' };
  const scheduleEvents = [
    { time: '08:30', start: 510, dur: 30, title: 'Daily Standup', sub: 'Equipe de Produto · Teams', kind: 'meet', tag: 'Reunião', joinUrl: 'https://teams.microsoft.com/l/meetup-join/daily-standup' },
    { time: '10:00', start: 600, dur: 60, title: 'Alinhamento — Projeto Atlas', sub: 'Diretoria · Sala Vega', kind: 'meet', tag: 'Reunião', joinUrl: 'https://teams.microsoft.com/l/meetup-join/projeto-atlas' },
    { time: '12:00', start: 720, dur: 60, title: 'Almoço', sub: 'Bloqueado na agenda', kind: 'break', tag: 'Pessoal' },
    { time: '14:00', start: 840, dur: 60, title: 'Review de Chamados — Suporte', sub: 'Time N2 · Teams', kind: 'meet', tag: 'Reunião', joinUrl: 'https://teams.microsoft.com/l/meetup-join/review-chamados' },
    { time: '16:30', start: 990, dur: 30, title: '1:1 com a Liderança', sub: 'Mariana Alves · Sala Orion', kind: 'oneone', tag: '1:1', joinUrl: 'https://teams.microsoft.com/l/meetup-join/1-1-lideranca' },
  ];
  const events = isTodaySelected ? scheduleEvents : [];
  const tagStyle = {
    meet: { tagColor: accent, tagBg: '#eef6fc' },
    break: { tagColor: '#107c41', tagBg: '#eef9f1' },
    oneone: { tagColor: '#9a7d00', tagBg: '#fbf6e4' },
    focus: { tagColor: '#8764b8', tagBg: '#f4f0fb' },
  };

  const DAY_START = 480, DAY_END = 1080, SPAN = 600; // 08:00–18:00
  const segments = events.map((e, i) => {
    const occupied = e.kind !== 'break';
    return {
      key: i,
      leftPct: ((e.start - DAY_START) / SPAN * 100).toFixed(2),
      widthPct: (e.dur / SPAN * 100).toFixed(2),
      color: occupied ? C[e.kind] : '#a7d7b5',
      short: e.dur >= 60 ? e.title.split(' ')[0] : '',
      label: e.title,
    };
  });
  const durFmt = (m) => m >= 60 ? (m % 60 === 0 ? (m / 60) + 'h' : Math.floor(m / 60) + 'h' + (m % 60)) : m + 'min';
  const blocks = [...events].sort((a, b) => a.start - b.start);
  const freeGaps = [];
  let cursor = DAY_START;
  for (const b of blocks) {
    if (b.start > cursor) freeGaps.push({ start: cursor, dur: b.start - cursor });
    cursor = Math.max(cursor, b.start + b.dur);
  }
  if (cursor < DAY_END) freeGaps.push({ start: cursor, dur: DAY_END - cursor });
  const freeGapsView = freeGaps.map((g, i) => ({
    key: i,
    leftPct: ((g.start - DAY_START) / SPAN * 100).toFixed(2),
    widthPct: (g.dur / SPAN * 100).toFixed(2),
    label: g.dur >= 45 ? durFmt(g.dur) : '',
  }));
  const fmtHM = (m) => String(Math.floor(m / 60)).padStart(2, '0') + ':' + String(m % 60).padStart(2, '0');
  const freeAgendaItems = freeGaps.filter(g => g.dur >= 15).map(g => ({ isFree: true, start: g.start, time: fmtHM(g.start), durLabel: durFmt(g.dur) }));
  const eventsForAgenda = events.map(e => ({ ...e, isFree: false }));
  const agendaItems = [...eventsForAgenda, ...freeAgendaItems]
    .sort((a, b) => a.start - b.start)
    .map((it, i) => it.isFree ? { ...it, key: 'f' + i } : { ...it, key: 'e' + i, color: C[it.kind], durLabel: it.dur >= 60 ? (it.dur / 60) + 'h' : it.dur + 'min', ...tagStyle[it.kind], hasLink: !!it.joinUrl, joinMeeting: it.joinUrl ? () => window.open(it.joinUrl, '_blank') : undefined });

  const occupiedMin = events.filter(e => e.kind !== 'break').reduce((a, e) => a + e.dur, 0);
  const freeMin = SPAN - events.reduce((a, e) => a + e.dur, 0);
  const lastEnd = events.length ? Math.max(...events.map(e => e.start + e.dur)) : DAY_START;
  const fmt = (m) => String(Math.floor(m / 60)).padStart(2, '0') + ':' + String(m % 60).padStart(2, '0');
  const pulseStats = [
    { label: 'Eventos', value: events.length, unit: '', color: accent },
    { label: 'Ocupado', value: (occupiedMin / 60).toFixed(1).replace('.0', ''), unit: 'h', color: '#8764b8' },
    { label: 'Livre', value: (freeMin / 60).toFixed(1).replace('.0', ''), unit: 'h', color: '#107c41' },
    { label: 'Término', value: events.length ? fmt(lastEnd) : '—', unit: '', color: '#c19c00' },
  ];
  const hourMarks = ['08', '10', '12', '14', '16', '18'];
  const nowMin = 11 * 60;
  const nowPct = ((nowMin - DAY_START) / SPAN * 100).toFixed(2);

  const homeColor = tab === 0 ? accent : '#9a9893';
  const notesColor = tab === 1 ? accent : '#9a9893';
  const anaColor = tab === 2 ? accent : '#9a9893';

  // ---- LEMBRETES ----
  const NOW = new Date(2026, 6, 17, 9, 41);
  const priorityMeta = {
    baixa: { color: '#8a8886', label: 'Baixa' },
    media: { color: '#c19c00', label: 'Média' },
    alta: { color: '#d13438', label: 'Alta' },
  };
  const fmtDue = (due) => {
    if (!due) return '';
    const d = new Date(due);
    if (isNaN(d)) return '';
    const dOnly = new Date(d.getFullYear(), d.getMonth(), d.getDate());
    const today0 = new Date(TODAY.y, TODAY.m, TODAY.d);
    const diffDays = Math.round((dOnly - today0) / 86400000);
    const hh = String(d.getHours()).padStart(2, '0'), mi = String(d.getMinutes()).padStart(2, '0');
    const timeSuffix = (hh === '00' && mi === '00') ? '' : ' · ' + hh + ':' + mi;
    if (diffDays === 0) return 'Hoje' + timeSuffix;
    if (diffDays === 1) return 'Amanhã' + timeSuffix;
    if (diffDays === -1) return 'Ontem' + timeSuffix;
    return String(d.getDate()).padStart(2, '0') + '/' + String(d.getMonth() + 1).padStart(2, '0') + timeSuffix;
  };
  const isOverdue = (due, done) => !done && !!due && new Date(due) < NOW;
  const parseDue = (due) => {
    if (!due) return null;
    const d = new Date(due);
    if (isNaN(d)) return null;
    return { y: d.getFullYear(), m: d.getMonth(), day: d.getDate(), time: String(d.getHours()).padStart(2, '0') + ':' + String(d.getMinutes()).padStart(2, '0') };
  };

  const toggleTask = (id) => setReminders(rs => rs.map(x => x.id === id ? { ...x, done: !x.done } : x));
  const removeTask = (id) => setReminders(rs => rs.filter(x => x.id !== id));

  const openEditTask = (r) => {
    const p = parseDue(r.due);
    setShowTaskModal(true); setEditingId(r.id); setTaskText(r.text);
    setTaskPriority(r.priority || 'baixa'); setTaskRepeat(r.repeat || 'none');
    setTaskViewY(p ? p.y : TODAY.y); setTaskViewM(p ? p.m : TODAY.m);
    setTaskSelDay(p ? p.day : null); setTaskTime(p ? p.time : '');
    setShowDatePicker(!!p); setShowMoreOptions(!!(r.repeat && r.repeat !== 'none'));
  };

  const mapTask = (r) => ({
    id: r.id, done: r.done, text: r.text,
    checkBg: r.done ? accent : '#fff', checkBorder: r.done ? accent : '#c8c6c4',
    textColor: r.done ? '#a19f9d' : '#242424', strike: r.done ? 'line-through' : 'none',
    hasFlag: !r.done && r.priority && r.priority !== 'baixa',
    flagColor: priorityMeta[r.priority || 'baixa'].color,
    hasDue: !!r.due, dueLabel: fmtDue(r.due),
    dueColor: isOverdue(r.due, r.done) ? '#c0362f' : '#8a8886',
    dueBg: isOverdue(r.due, r.done) ? '#fdf1f0' : '#f5f4f3',
    hasRepeat: !!r.repeat && r.repeat !== 'none',
  });

  const pendingRaw = reminders.filter(r => !r.done).sort((a, b) => (a.due ? new Date(a.due).getTime() : Infinity) - (b.due ? new Date(b.due).getTime() : Infinity));
  const completedRaw = reminders.filter(r => r.done).sort((a, b) => b.id - a.id);
  const pendingTasks = pendingRaw.map(mapTask);
  const completedTasks = completedRaw.map(mapTask);
  const pendingCount = pendingTasks.length, completedCount = completedTasks.length;
  const totalCount = pendingCount + completedCount;
  const progressPct = totalCount ? Math.round(completedCount / totalCount * 100) : 0;

  // ---- TASK MODAL ----
  const openNewTask = () => {
    setShowTaskModal(true); setEditingId(null); setTaskText(''); setTaskPriority('baixa'); setTaskRepeat('none');
    setTaskViewY(TODAY.y); setTaskViewM(TODAY.m); setTaskSelDay(null); setTaskTime(''); setShowDatePicker(false); setShowMoreOptions(false);
  };
  const taskPrevMonth = () => taskViewM === 0 ? (setTaskViewM(11), setTaskViewY(taskViewY - 1)) : setTaskViewM(taskViewM - 1);
  const taskNextMonth = () => taskViewM === 11 ? (setTaskViewM(0), setTaskViewY(taskViewY + 1)) : setTaskViewM(taskViewM + 1);
  const taskCalDays = buildCalendar(taskViewY, taskViewM, taskSelDay, false, (d) => setTaskSelDay(d));
  const taskMonthLabel = monthNames[taskViewM] + ' ' + taskViewY;
  const clearTaskDate = () => { setTaskSelDay(null); setTaskTime(''); setShowDatePicker(false); };
  const isEditing = editingId !== null;
  const canSaveTask = taskText.trim().length > 0;
  const deleteTask = () => { removeTask(editingId); setShowTaskModal(false); };
  const saveTask = () => {
    const txt = taskText.trim();
    if (!txt) return;
    let due = '';
    if (taskSelDay) {
      const dd = String(taskSelDay).padStart(2, '0');
      const mm = String(taskViewM + 1).padStart(2, '0');
      due = taskViewY + '-' + mm + '-' + dd + 'T' + (taskTime || '00:00');
    }
    if (isEditing) {
      setReminders(rs => rs.map(x => x.id === editingId ? { ...x, text: txt, priority: taskPriority, repeat: taskRepeat, due } : x));
    } else {
      setReminders(rs => [...rs, { id: Date.now(), text: txt, done: false, priority: taskPriority, repeat: taskRepeat, due }]);
    }
    setShowTaskModal(false);
  };
  const prioBtn = (active) => ({ bg: active ? true : false });

  // ---- ANÁLISE ----
  const kpis = [
    { label: 'Abertos', value: '42', delta: '+5', color: accent },
    { label: 'Resolvidos', value: '128', delta: '+12', color: '#107c41' },
    { label: 'SLA médio', value: '94%', delta: '-1pp', color: '#c19c00' },
    { label: 'Pendentes', value: '17', delta: '-3', color: '#8764b8' },
  ];
  const prioMax = 23;
  const priorities = [
    { label: 'Crítica', count: 6, color: '#d13438' },
    { label: 'Alta', count: 14, color: '#c19c00' },
    { label: 'Média', count: 23, color: accent },
    { label: 'Baixa', count: 16, color: '#107c41' },
  ].map(p => ({ ...p, pct: (p.count / prioMax * 100).toFixed(1) }));
  const catMax = 38;
  const categories = [
    { label: 'Acesso', count: 38 },
    { label: 'Rede', count: 27 },
    { label: 'Hardware', count: 19 },
    { label: 'Software', count: 31 },
    { label: 'Financeiro', count: 12 },
  ].map(c => ({ ...c, hPct: (c.count / catMax * 100).toFixed(1) }));
  const trendData = [14, 19, 16, 24, 21, 28, 26];
  const trendDays = ['S', 'T', 'Q', 'Q', 'S', 'S', 'D'];
  const tw = 300, th = 92, tmax = 30, pad = 4;
  const tx = (i) => (pad + i * ((tw - pad * 2) / (trendData.length - 1))).toFixed(1);
  const ty = (v) => (th - pad - (v / tmax) * (th - pad * 2)).toFixed(1);
  const trendPts = trendData.map((v, i) => tx(i) + ',' + ty(v));
  const trendPath = 'M ' + trendPts.join(' L ');
  const trendArea = trendPath + ` L ${tx(trendData.length - 1)},${th} L ${tx(0)},${th} Z`;
  const trendDots = trendData.map((v, i) => ({ cx: tx(i), cy: ty(v), day: trendDays[i] }));
  const tickets = [
    { id: '#4821', title: 'Falha de login no portal', prio: 'Crítica', pColor: '#d13438', status: 'Aberto', sColor: accent },
    { id: '#4815', title: 'Lentidão na VPN — filial SP', prio: 'Alta', pColor: '#c19c00', status: 'Em curso', sColor: '#8764b8' },
    { id: '#4809', title: 'Solicitação de novo notebook', prio: 'Média', pColor: accent, status: 'Aberto', sColor: accent },
    { id: '#4802', title: 'Erro no relatório financeiro', prio: 'Alta', pColor: '#c19c00', status: 'Resolvido', sColor: '#107c41' },
    { id: '#4798', title: 'Reset de senha — e-mail', prio: 'Baixa', pColor: '#107c41', status: 'Resolvido', sColor: '#107c41' },
  ];

  const user = { initials: 'RC', name: 'Rafael Costa', greeting: 'Bom dia', email: 'rafael.costa@empresa.com' };

  return (
    <div style={{ minHeight: '100vh', background: '#e8e8ea', display: 'flex', alignItems: 'flex-start', justifyContent: 'center', padding: '40px 20px', fontFamily: '"Segoe UI",system-ui,-apple-system,sans-serif', WebkitFontSmoothing: 'antialiased' }}>
      <div style={{ width: 402, height: 874, borderRadius: 44, overflow: 'hidden', boxShadow: '0 30px 60px rgba(0,0,0,0.35)', background: '#000' }}>
        <div style={{ height: '100%', display: 'flex', flexDirection: 'column', background: '#f3f2f1', position: 'relative' }}>

          {/* HEADER */}
          <div style={{ padding: '60px 20px 16px', background: `linear-gradient(180deg,${accent} 0%,#115ea3 100%)`, color: '#fff', flexShrink: 0 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
              <div style={{ width: 44, height: 44, borderRadius: '50%', background: 'rgba(255,255,255,0.18)', border: '1.5px solid rgba(255,255,255,0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 600, fontSize: 16, flexShrink: 0 }}>{user.initials}</div>
              <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{ fontSize: 12, opacity: 0.85, lineHeight: 1.2 }}>{user.greeting}</div>
                <div style={{ fontSize: 17, fontWeight: 600, lineHeight: 1.25, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{user.name}</div>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 6, background: 'rgba(255,255,255,0.16)', padding: '6px 10px', borderRadius: 999, fontSize: 11, fontWeight: 600, flexShrink: 0 }}>
                <span style={{ width: 7, height: 7, borderRadius: '50%', background: '#6bb700', display: 'inline-block' }} />Outlook
              </div>
              <button onClick={() => setShowCal(true)} style={iconBtnStyle}>
                <svg viewBox="0 0 24 24" style={iconSvgStyle}><rect x="3" y="5" width="18" height="16" rx="3" /><path d="M3 10h18M8 3v4M16 3v4" /><circle cx="8" cy="14.5" r="1" fill="#fff" stroke="none" /><circle cx="12" cy="14.5" r="1" fill="#fff" stroke="none" /><circle cx="16" cy="14.5" r="1" fill="#fff" stroke="none" /></svg>
              </button>
              <button onClick={() => setShowSettings(true)} style={iconBtnStyle}>
                <svg viewBox="0 0 24 24" style={iconSvgStyle}>
                  <circle cx="12" cy="12" r="3" />
                  <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09a1.65 1.65 0 0 0-1-1.51 1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09a1.65 1.65 0 0 0 1.51-1 1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z" />
                </svg>
              </button>
            </div>
            <div style={{ marginTop: 14, fontSize: 13, fontWeight: 500, opacity: 0.92, textTransform: 'capitalize' }}>{selectedDateLabel}</div>
          </div>

          {/* SETTINGS MODAL */}
          {showSettings && (
            <div style={{ position: 'absolute', inset: 0, background: 'rgba(0,0,0,0.4)', zIndex: 50, display: 'flex', alignItems: 'flex-end', justifyContent: 'center' }} onClick={() => setShowSettings(false)}>
              <div style={{ background: '#fff', borderRadius: '20px 20px 0 0', padding: '22px 20px 28px', width: '100%', maxWidth: 442, boxShadow: '0 -10px 30px rgba(0,0,0,0.2)' }} onClick={stopClick}>
                <div style={{ width: 36, height: 4, borderRadius: 2, background: '#e1dfdd', margin: '0 auto 20px' }} />
                <div style={{ fontSize: 15, fontWeight: 700, color: '#242424', marginBottom: 20 }}>Configurações</div>
                <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', textAlign: 'center', padding: '8px 0 22px' }}>
                  <div style={{ width: 72, height: 72, borderRadius: '50%', background: `linear-gradient(180deg,${accent} 0%,#115ea3 100%)`, color: '#fff', border: '1.5px solid rgba(0,0,0,0.06)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 600, fontSize: 24, marginBottom: 12 }}>{user.initials}</div>
                  <div style={{ fontSize: 17, fontWeight: 700, color: '#242424', lineHeight: 1.3 }}>{user.name}</div>
                  <div style={{ fontSize: 13, color: '#616161', marginTop: 2 }}>{user.email}</div>
                </div>
                <button onClick={() => setShowSettings(false)} style={{ width: '100%', border: '1px solid #e1dfdd', background: '#faf9f8', borderRadius: 12, padding: '13px 16px', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8, fontSize: 14, fontWeight: 600, color: '#d13438', cursor: 'pointer' }}>
                  <svg viewBox="0 0 24 24" style={{ width: 18, height: 18, stroke: '#d13438', fill: 'none', strokeWidth: 2, strokeLinecap: 'round', strokeLinejoin: 'round' }}>
                    <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" /><path d="M16 17l5-5-5-5" /><path d="M21 12H9" />
                  </svg>
                  Sair da Conta
                </button>
              </div>
            </div>
          )}

          {/* CALENDAR MODAL */}
          {showCal && (
            <div style={{ position: 'absolute', inset: 0, background: 'rgba(0,0,0,0.4)', zIndex: 50, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 24 }} onClick={() => setShowCal(false)}>
              <div style={{ background: '#fff', borderRadius: 20, padding: '18px 16px', width: '100%', maxWidth: 330, boxShadow: '0 20px 40px rgba(0,0,0,0.3)' }} onClick={stopClick}>
                <MiniCalendar viewY={viewY} viewM={viewM} days={calDays} monthLabel={monthLabel} onPrev={prevMonth} onNext={nextMonth} />
              </div>
            </div>
          )}

          {/* SCROLL CONTENT */}
          <div style={{ flex: 1, overflowY: 'auto', overflowX: 'hidden' }}>

            {tab === 0 && (
              <div style={{ padding: sectionPad }}>
                {/* DAY PULSE */}
                <div style={{ background: '#fff', borderRadius: 16, border: '1px solid #edebe9', boxShadow: '0 1px 3px rgba(0,0,0,0.06)', padding: cardPad, marginBottom: 18 }}>
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 4 }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                      <span style={{ width: 9, height: 9, borderRadius: '50%', background: accent, display: 'inline-block' }} />
                      <span style={{ fontSize: 15, fontWeight: 700, color: '#242424', letterSpacing: '-0.2px' }}>Day Pulse</span>
                    </div>
                    <span style={{ fontSize: 11, fontWeight: 600, color: '#616161', background: '#f3f2f1', padding: '4px 9px', borderRadius: 999 }}>Jornada 08h–18h</span>
                  </div>
                  <div style={{ fontSize: 12, color: '#616161', marginBottom: 16 }}>Como seu dia está distribuído</div>

                  {showTimeline && (
                    <div>
                      <div style={{ position: 'relative', height: 34, background: '#eef6fc', borderRadius: 8, overflow: 'hidden', marginBottom: 6 }}>
                        {freeGapsView.map(g => (
                          <div key={g.key} style={{ position: 'absolute', top: 0, bottom: 0, left: g.leftPct + '%', width: g.widthPct + '%', background: '#e3f3e9', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                            <span style={{ fontSize: 9, fontWeight: 700, color: '#107c41', whiteSpace: 'nowrap', overflow: 'hidden', padding: '0 2px' }}>{g.label}</span>
                          </div>
                        ))}
                        {segments.map(seg => (
                          <div key={seg.key} title={seg.label} style={{ position: 'absolute', top: 0, bottom: 0, left: seg.leftPct + '%', width: seg.widthPct + '%', background: seg.color, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                            <span style={{ fontSize: 9, fontWeight: 600, color: '#fff', opacity: 0.9, whiteSpace: 'nowrap', overflow: 'hidden', padding: '0 2px' }}>{seg.short}</span>
                          </div>
                        ))}
                        <div style={{ position: 'absolute', top: 0, bottom: 0, left: nowPct + '%', width: 2, background: '#d13438', zIndex: 2 }} />
                      </div>
                      <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 9.5, color: '#a19f9d', fontWeight: 600, marginBottom: 18 }}>
                        {hourMarks.map((h, i) => <span key={i}>{h}</span>)}
                      </div>
                    </div>
                  )}

                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
                    {pulseStats.map((s, i) => (
                      <div key={i} style={{ background: '#faf9f8', border: '1px solid #f0eeec', borderRadius: 12, padding: '12px 13px' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 7, marginBottom: 7 }}>
                          <span style={{ width: 8, height: 8, borderRadius: 2, background: s.color, display: 'inline-block' }} />
                          <span style={{ fontSize: 11, fontWeight: 600, color: '#616161' }}>{s.label}</span>
                        </div>
                        <div style={{ fontSize: 22, fontWeight: 700, color: '#242424', lineHeight: 1 }}>{s.value}<span style={{ fontSize: 12, fontWeight: 600, color: '#a19f9d', marginLeft: 2 }}>{s.unit}</span></div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* AGENDA */}
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '0 2px', marginBottom: 10 }}>
                  <span style={{ fontSize: 15, fontWeight: 700, color: '#242424', letterSpacing: '-0.2px' }}>Agenda de hoje</span>
                  <span style={{ fontSize: 12, fontWeight: 600, color: accent }}>{events.length} eventos</span>
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: listGap }}>
                  {agendaItems.map(ev => ev.isFree ? (
                    <div key={ev.key} style={{ display: 'flex', gap: 12, background: '#fbfdfc', border: '1px dashed #cdeada', borderRadius: 14, padding: '11px 14px' }}>
                      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', width: 46, flexShrink: 0, paddingTop: 1 }}>
                        <span style={{ fontSize: 13, fontWeight: 700, color: '#616161' }}>{ev.time}</span>
                      </div>
                      <div style={{ width: 3, borderRadius: 3, background: '#a7d7b5', flexShrink: 0 }} />
                      <div style={{ flex: 1, minWidth: 0, display: 'flex', alignItems: 'center', gap: 8 }}>
                        <svg viewBox="0 0 24 24" style={{ width: 14, height: 14, stroke: '#107c41', fill: 'none', strokeWidth: 2, strokeLinecap: 'round', strokeLinejoin: 'round', flexShrink: 0 }}><circle cx="12" cy="12" r="9" /><path d="M12 7v5l3 3" /></svg>
                        <span style={{ fontSize: 13, fontWeight: 600, color: '#107c41' }}>Tempo livre · {ev.durLabel}</span>
                      </div>
                    </div>
                  ) : (
                    <div key={ev.key} style={{ display: 'flex', gap: 12, background: '#fff', border: '1px solid #edebe9', borderRadius: 14, padding: '13px 14px', boxShadow: '0 1px 2px rgba(0,0,0,0.04)' }}>
                      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', width: 46, flexShrink: 0, paddingTop: 1 }}>
                        <span style={{ fontSize: 13, fontWeight: 700, color: '#242424' }}>{ev.time}</span>
                        <span style={{ fontSize: 10, color: '#a19f9d', fontWeight: 600 }}>{ev.durLabel}</span>
                      </div>
                      <div style={{ width: 3, borderRadius: 3, background: ev.color, flexShrink: 0 }} />
                      <div style={{ flex: 1, minWidth: 0, display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8 }}>
                        <div style={{ minWidth: 0 }}>
                          <div style={{ fontSize: 14, fontWeight: 600, color: '#242424', lineHeight: 1.3 }}>{ev.title}</div>
                          <div style={{ fontSize: 11.5, color: '#616161', marginTop: 2 }}>{ev.sub}</div>
                          <div style={{ display: 'inline-block', marginTop: 7, fontSize: 10, fontWeight: 600, color: ev.tagColor, background: ev.tagBg, padding: '2px 8px', borderRadius: 999 }}>{ev.tag}</div>
                        </div>
                        {ev.hasLink && (
                          <button onClick={ev.joinMeeting} style={{ flexShrink: 0, display: 'flex', alignItems: 'center', gap: 5, background: ev.tagBg, color: accent, border: 'none', borderRadius: 999, padding: '6px 11px', fontSize: 11.5, fontWeight: 600, cursor: 'pointer', whiteSpace: 'nowrap' }}>
                            <svg viewBox="0 0 24 24" style={{ width: 12, height: 12, stroke: accent, fill: 'none', strokeWidth: 2.2, strokeLinecap: 'round', strokeLinejoin: 'round' }}><path d="M15 10l5-3v10l-5-3" /><rect x="3" y="6" width="12" height="12" rx="2" /></svg>
                            Entrar
                          </button>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
                {events.length === 0 && (
                  <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 8, padding: '36px 20px', textAlign: 'center' }}>
                    <svg viewBox="0 0 24 24" style={{ width: 34, height: 34, stroke: '#c8c6c4', fill: 'none', strokeWidth: 1.6 }}><rect x="3" y="5" width="18" height="16" rx="3" /><path d="M3 10h18M8 3v4M16 3v4" /></svg>
                    <span style={{ fontSize: 13, fontWeight: 600, color: '#616161' }}>Nenhum compromisso neste dia</span>
                  </div>
                )}
              </div>
            )}

            {tab === 1 && (
              <div style={{ padding: sectionPad }}>
                <div style={{ marginBottom: 22 }}>
                  <div style={{ fontSize: 23, fontWeight: 700, color: '#1b1b1b', letterSpacing: '-0.5px' }}>Lembretes</div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginTop: 9 }}>
                    <div style={{ flex: 1, height: 4, background: '#ecebe9', borderRadius: 3, overflow: 'hidden' }}>
                      <div style={{ height: '100%', width: progressPct + '%', background: accent, borderRadius: 3 }} />
                    </div>
                    <span style={{ fontSize: 11, fontWeight: 600, color: '#9a9793', whiteSpace: 'nowrap' }}>{pendingCount} pendentes</span>
                  </div>
                </div>

                <div style={{ background: '#fff', borderRadius: 18, boxShadow: '0 2px 14px rgba(20,20,20,0.05)', overflow: 'hidden', marginBottom: 18 }}>
                  {pendingTasks.map(t => (
                    <div key={t.id} style={{ display: 'flex', alignItems: 'center', gap: 13, padding: '15px 16px', borderBottom: '1px solid #f4f3f2' }}>
                      <button onClick={() => toggleTask(t.id)} style={{ width: 21, height: 21, borderRadius: '50%', border: `1.75px solid ${t.checkBorder}`, background: t.checkBg, display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', flexShrink: 0, padding: 0 }}>
                        {t.done && <svg viewBox="0 0 24 24" style={{ width: 12, height: 12, stroke: '#fff', fill: 'none', strokeWidth: 3, strokeLinecap: 'round', strokeLinejoin: 'round' }}><polyline points="20 6 9 17 4 12" /></svg>}
                      </button>
                      <div onClick={() => openEditTask(reminders.find(r => r.id === t.id))} style={{ flex: 1, minWidth: 0, cursor: 'pointer' }}>
                        <div style={{ fontSize: 14, color: t.textColor, textDecoration: t.strike, lineHeight: 1.35, fontWeight: 500 }}>{t.text}</div>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginTop: 6, flexWrap: 'wrap' }}>
                          {t.hasFlag && <span style={{ width: 6, height: 6, borderRadius: '50%', background: t.flagColor, display: 'inline-block', flexShrink: 0 }} />}
                          {t.hasDue && <span style={{ fontSize: 10.5, fontWeight: 600, color: t.dueColor, background: t.dueBg, padding: '2px 8px', borderRadius: 999 }}>{t.dueLabel}</span>}
                          {t.hasRepeat && <svg viewBox="0 0 24 24" style={{ width: 11, height: 11, stroke: '#b3b0ac', fill: 'none', strokeWidth: 2, strokeLinecap: 'round', strokeLinejoin: 'round', flexShrink: 0 }}><path d="M17 2l4 4-4 4" /><path d="M3 11V9a4 4 0 0 1 4-4h14" /><path d="M7 22l-4-4 4-4" /><path d="M21 13v2a4 4 0 0 1-4 4H3" /></svg>}
                        </div>
                      </div>
                      <button onClick={() => removeTask(t.id)} style={{ background: 'none', border: 'none', color: '#d2d0ce', cursor: 'pointer', padding: 4, flexShrink: 0, display: 'flex' }}>
                        <svg viewBox="0 0 24 24" style={{ width: 15, height: 15, stroke: 'currentColor', fill: 'none', strokeWidth: 2, strokeLinecap: 'round', strokeLinejoin: 'round' }}><path d="M4 7h16M9 7V5a2 2 0 0 1 2-2h2a2 2 0 0 1 2 2v2m2 0-.8 12.1a2 2 0 0 1-2 1.9H7.8a2 2 0 0 1-2-1.9L5 7" /></svg>
                      </button>
                    </div>
                  ))}
                </div>

                <div>
                  <button onClick={() => setCompletedOpen(o => !o)} style={{ width: '100%', display: 'flex', alignItems: 'center', gap: 8, background: 'none', border: 'none', cursor: 'pointer', padding: '8px 4px', fontFamily: 'inherit' }}>
                    <svg viewBox="0 0 24 24" style={{ width: 13, height: 13, stroke: '#9a9793', fill: 'none', strokeWidth: 2.4, strokeLinecap: 'round', strokeLinejoin: 'round', transform: `rotate(${completedOpen ? 180 : 0}deg)`, transition: 'transform .2s', flexShrink: 0 }}><polyline points="6 9 12 15 18 9" /></svg>
                    <span style={{ fontSize: 12.5, fontWeight: 700, color: '#9a9793', letterSpacing: '.2px' }}>CONCLUÍDAS · {completedCount}</span>
                  </button>
                  {completedOpen && (
                    <div style={{ background: '#fff', borderRadius: 18, boxShadow: '0 2px 14px rgba(20,20,20,0.04)', overflow: 'hidden', marginTop: 6 }}>
                      {completedTasks.map(t => (
                        <div key={t.id} style={{ display: 'flex', alignItems: 'center', gap: 13, padding: '14px 16px', borderBottom: '1px solid #f4f3f2', opacity: 0.75 }}>
                          <button onClick={() => toggleTask(t.id)} style={{ width: 21, height: 21, borderRadius: '50%', border: `1.75px solid ${t.checkBorder}`, background: t.checkBg, display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', flexShrink: 0, padding: 0 }}>
                            <svg viewBox="0 0 24 24" style={{ width: 12, height: 12, stroke: '#fff', fill: 'none', strokeWidth: 3, strokeLinecap: 'round', strokeLinejoin: 'round' }}><polyline points="20 6 9 17 4 12" /></svg>
                          </button>
                          <div onClick={() => openEditTask(reminders.find(r => r.id === t.id))} style={{ flex: 1, minWidth: 0, cursor: 'pointer' }}>
                            <div style={{ fontSize: 14, color: t.textColor, textDecoration: t.strike, lineHeight: 1.35 }}>{t.text}</div>
                          </div>
                          <button onClick={() => removeTask(t.id)} style={{ background: 'none', border: 'none', color: '#d2d0ce', cursor: 'pointer', padding: 4, flexShrink: 0, display: 'flex' }}>
                            <svg viewBox="0 0 24 24" style={{ width: 15, height: 15, stroke: 'currentColor', fill: 'none', strokeWidth: 2, strokeLinecap: 'round', strokeLinejoin: 'round' }}><path d="M4 7h16M9 7V5a2 2 0 0 1 2-2h2a2 2 0 0 1 2 2v2m2 0-.8 12.1a2 2 0 0 1-2 1.9H7.8a2 2 0 0 1-2-1.9L5 7" /></svg>
                          </button>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            )}

            {tab === 2 && (
              <div style={{ padding: sectionPad }}>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 14 }}>
                  <div>
                    <div style={{ fontSize: 18, fontWeight: 700, color: '#242424', letterSpacing: '-0.3px' }}>Gestão de chamados</div>
                    <div style={{ fontSize: 12.5, color: '#616161', marginTop: 2 }}>Visão geral · últimos 7 dias</div>
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 5, background: '#fff4ce', border: '1px solid #f5e3a0', padding: '5px 9px', borderRadius: 8, flexShrink: 0 }}>
                    <span style={{ width: 9, height: 9, borderRadius: 2, background: '#e8a200', display: 'inline-block' }} />
                    <span style={{ fontSize: 10, fontWeight: 700, color: '#8a6d00' }}>Power BI</span>
                  </div>
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10, marginBottom: 16 }}>
                  {kpis.map((k, i) => (
                    <div key={i} style={{ background: '#fff', border: '1px solid #edebe9', borderRadius: 14, boxShadow: '0 1px 2px rgba(0,0,0,0.04)', padding: '13px 14px' }}>
                      <div style={{ fontSize: 11, fontWeight: 600, color: '#616161' }}>{k.label}</div>
                      <div style={{ display: 'flex', alignItems: 'baseline', gap: 7, marginTop: 6 }}>
                        <span style={{ fontSize: 26, fontWeight: 700, color: '#242424', lineHeight: 1 }}>{k.value}</span>
                        <span style={{ fontSize: 11, fontWeight: 700, color: k.color }}>{k.delta}</span>
                      </div>
                    </div>
                  ))}
                </div>

                <div style={{ background: '#fff', border: '1px solid #edebe9', borderRadius: 16, boxShadow: '0 1px 3px rgba(0,0,0,0.05)', padding: 16, marginBottom: 14 }}>
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 14 }}>
                    <span style={{ fontSize: 14, fontWeight: 700, color: '#242424' }}>Resolvidos por dia</span>
                    <span style={{ fontSize: 11, fontWeight: 600, color: '#107c41' }}>↑ tendência positiva</span>
                  </div>
                  <svg viewBox="0 0 300 92" preserveAspectRatio="none" style={{ width: '100%', height: 100, display: 'block' }}>
                    <defs>
                      <linearGradient id="ghTrend" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor={accent} stopOpacity="0.22" />
                        <stop offset="100%" stopColor={accent} stopOpacity="0" />
                      </linearGradient>
                    </defs>
                    <path d={trendArea} fill="url(#ghTrend)" />
                    <path d={trendPath} fill="none" stroke={accent} strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
                    {trendDots.map((d, i) => <circle key={i} cx={d.cx} cy={d.cy} r="3" fill="#fff" stroke={accent} strokeWidth="2" />)}
                  </svg>
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: 6, padding: '0 2px' }}>
                    {trendDots.map((d, i) => <span key={i} style={{ fontSize: 10, color: '#a19f9d', fontWeight: 600 }}>{d.day}</span>)}
                  </div>
                </div>

                <div style={{ background: '#fff', border: '1px solid #edebe9', borderRadius: 16, boxShadow: '0 1px 3px rgba(0,0,0,0.05)', padding: 16, marginBottom: 14 }}>
                  <span style={{ fontSize: 14, fontWeight: 700, color: '#242424' }}>Por prioridade</span>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 11, marginTop: 13 }}>
                    {priorities.map((p, i) => (
                      <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                        <span style={{ fontSize: 12, fontWeight: 600, color: '#3b3a39', width: 54, flexShrink: 0 }}>{p.label}</span>
                        <div style={{ flex: 1, height: 9, background: '#f3f2f1', borderRadius: 5, overflow: 'hidden' }}>
                          <div style={{ height: '100%', width: p.pct + '%', background: p.color, borderRadius: 5 }} />
                        </div>
                        <span style={{ fontSize: 12, fontWeight: 700, color: '#242424', width: 22, textAlign: 'right', flexShrink: 0 }}>{p.count}</span>
                      </div>
                    ))}
                  </div>
                </div>

                <div style={{ background: '#fff', border: '1px solid #edebe9', borderRadius: 16, boxShadow: '0 1px 3px rgba(0,0,0,0.05)', padding: 16, marginBottom: 14 }}>
                  <span style={{ fontSize: 14, fontWeight: 700, color: '#242424' }}>Por categoria</span>
                  <div style={{ display: 'flex', alignItems: 'flex-end', justifyContent: 'space-between', gap: 8, height: 120, marginTop: 16 }}>
                    {categories.map((c, i) => (
                      <div key={i} style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 7, height: '100%', justifyContent: 'flex-end' }}>
                        <span style={{ fontSize: 11, fontWeight: 700, color: '#242424' }}>{c.count}</span>
                        <div style={{ width: '100%', maxWidth: 30, height: c.hPct + '%', background: `linear-gradient(180deg,#2b88d8,${accent})`, borderRadius: '5px 5px 0 0', minHeight: 4 }} />
                        <span style={{ fontSize: 9.5, color: '#a19f9d', fontWeight: 600, textAlign: 'center', lineHeight: 1.1 }}>{c.label}</span>
                      </div>
                    ))}
                  </div>
                </div>

                <div style={{ background: '#fff', border: '1px solid #edebe9', borderRadius: 16, boxShadow: '0 1px 3px rgba(0,0,0,0.05)', overflow: 'hidden' }}>
                  <div style={{ padding: '14px 16px 10px', fontSize: 14, fontWeight: 700, color: '#242424' }}>Chamados recentes</div>
                  {tickets.map((t, i) => (
                    <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '11px 16px', borderTop: '1px solid #f3f2f1' }}>
                      <span style={{ width: 6, height: 6, borderRadius: '50%', background: t.pColor, flexShrink: 0 }} />
                      <div style={{ flex: 1, minWidth: 0 }}>
                        <div style={{ fontSize: 13, fontWeight: 600, color: '#242424', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{t.title}</div>
                        <div style={{ fontSize: 10.5, color: '#a19f9d', fontWeight: 600, marginTop: 1 }}>{t.id} · {t.prio}</div>
                      </div>
                      <span style={{ fontSize: 10, fontWeight: 700, color: t.sColor, flexShrink: 0 }}>{t.status}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* FAB */}
          {tab === 1 && (
            <button onClick={openNewTask} style={{ position: 'absolute', right: 20, bottom: 104, width: 52, height: 52, borderRadius: '50%', border: 'none', background: accent, boxShadow: '0 6px 16px rgba(0,0,0,0.28)', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', zIndex: 40 }}>
              <svg viewBox="0 0 24 24" style={{ width: 22, height: 22, stroke: '#fff', fill: 'none', strokeWidth: 2.4, strokeLinecap: 'round', strokeLinejoin: 'round' }}><path d="M12 5v14M5 12h14" /></svg>
            </button>
          )}

          {/* TASK MODAL */}
          {showTaskModal && (
            <div style={{ position: 'absolute', inset: 0, background: 'rgba(20,20,20,0.45)', zIndex: 60, display: 'flex', alignItems: 'flex-end', justifyContent: 'center' }} onClick={() => setShowTaskModal(false)}>
              <div style={{ background: '#fff', borderRadius: '26px 26px 0 0', padding: '8px 20px 26px', width: '100%', maxHeight: '88%', overflowY: 'auto', boxShadow: '0 -10px 34px rgba(0,0,0,0.28)' }} onClick={stopClick}>
                <div style={{ width: 36, height: 4, background: '#e5e3e1', borderRadius: 3, margin: '8px auto 18px' }} />
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 18 }}>
                  <span style={{ fontSize: 17, fontWeight: 700, color: '#1b1b1b', letterSpacing: '-0.3px' }}>{isEditing ? 'Editar lembrete' : 'Novo lembrete'}</span>
                  <button onClick={() => setShowTaskModal(false)} style={{ background: '#f4f3f2', border: 'none', color: '#8a8886', fontSize: 15, width: 28, height: 28, borderRadius: '50%', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>×</button>
                </div>

                <textarea value={taskText} onChange={(e) => setTaskText(e.target.value)} placeholder="O que você precisa fazer?" rows={2} style={{ width: '100%', border: 'none', borderRadius: 14, padding: '13px 14px', outline: 'none', resize: 'none', fontSize: 14.5, fontFamily: 'inherit', color: '#242424', background: '#f7f6f5', marginBottom: 22 }} />

                <div style={{ fontSize: 11, fontWeight: 700, color: '#a19f9d', marginBottom: 8, textTransform: 'uppercase', letterSpacing: '.4px' }}>Prioridade</div>
                <div style={{ display: 'flex', gap: 8, marginBottom: 22 }}>
                  {['baixa', 'media', 'alta'].map(p => (
                    <button key={p} onClick={() => setTaskPriority(p)} style={{ flex: 1, border: 'none', borderRadius: 999, padding: 9, fontSize: 12.5, fontWeight: 600, cursor: 'pointer', background: taskPriority === p ? priorityMeta[p].color : '#f3f2f1', color: taskPriority === p ? '#fff' : '#3b3a39' }}>
                      {p === 'baixa' ? 'Baixa' : p === 'media' ? 'Média' : 'Alta'}
                    </button>
                  ))}
                </div>

                {showDatePicker && (
                  <>
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 12 }}>
                      <span style={{ fontSize: 11, fontWeight: 700, color: '#a19f9d', textTransform: 'uppercase', letterSpacing: '.4px' }}>Data e horário</span>
                      <button onClick={clearTaskDate} style={{ background: 'none', border: 'none', color: accent, fontSize: 12, fontWeight: 600, cursor: 'pointer' }}>Limpar</button>
                    </div>
                    <div style={{ background: '#f7f6f5', borderRadius: 16, padding: 14, marginBottom: 22 }}>
                      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 12 }}>
                        <button onClick={taskPrevMonth} style={{ background: '#fff', border: 'none', fontSize: 15, color: '#616161', cursor: 'pointer', width: 28, height: 28, borderRadius: '50%' }}>‹</button>
                        <span style={{ fontSize: 13.5, fontWeight: 700, color: '#242424' }}>{taskMonthLabel}</span>
                        <button onClick={taskNextMonth} style={{ background: '#fff', border: 'none', fontSize: 15, color: '#616161', cursor: 'pointer', width: 28, height: 28, borderRadius: '50%' }}>›</button>
                      </div>
                      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7,1fr)', gap: 2, marginBottom: 4 }}>
                        {weekdaysShort.map((w, i) => <div key={i} style={{ textAlign: 'center', fontSize: 10, fontWeight: 600, color: '#b3b0ac', padding: '3px 0' }}>{w}</div>)}
                      </div>
                      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7,1fr)', gap: 2, marginBottom: 14 }}>
                        {taskCalDays.map(d => (
                          <button key={d.key} onClick={d.onClick} style={{ aspectRatio: '1', border: 'none', background: d.bg, color: d.color, borderRadius: '50%', fontSize: 12.5, fontWeight: d.weight, cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>{d.num}</button>
                        ))}
                      </div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                        <span style={{ fontSize: 12, fontWeight: 600, color: '#616161', flexShrink: 0 }}>Horário</span>
                        <input type="time" value={taskTime} onChange={(e) => setTaskTime(e.target.value)} style={{ flex: 1, border: 'none', borderRadius: 10, padding: '8px 10px', fontSize: 13, fontFamily: 'inherit', color: '#242424', background: '#fff' }} />
                      </div>
                    </div>
                  </>
                )}

                <div style={{ fontSize: 11, fontWeight: 700, color: '#a19f9d', marginBottom: 12, display: 'flex', gap: 16 }}>
                  {!showDatePicker && <button onClick={() => setShowDatePicker(true)} style={{ background: 'none', border: 'none', color: accent, fontSize: 12.5, fontWeight: 700, cursor: 'pointer', padding: 0 }}>+ Data e horário</button>}
                  <button onClick={() => setShowMoreOptions(o => !o)} style={{ background: 'none', border: 'none', color: accent, fontSize: 12.5, fontWeight: 700, cursor: 'pointer', padding: 0 }}>Mais opções</button>
                </div>

                {showMoreOptions && (
                  <div>
                    <div style={{ fontSize: 11, fontWeight: 700, color: '#a19f9d', marginBottom: 8, textTransform: 'uppercase', letterSpacing: '.4px' }}>Repetir</div>
                    <div style={{ display: 'flex', gap: 8, overflowX: 'auto', marginBottom: 8, paddingBottom: 2 }}>
                      {[['none', 'Não repete'], ['daily', 'Diária'], ['weekly', 'Semanal'], ['monthly', 'Mensal']].map(([val, label]) => (
                        <button key={val} onClick={() => setTaskRepeat(val)} style={{ flexShrink: 0, border: 'none', borderRadius: 999, padding: '9px 14px', fontSize: 12, fontWeight: 600, cursor: 'pointer', whiteSpace: 'nowrap', background: taskRepeat === val ? accent : '#f3f2f1', color: taskRepeat === val ? '#fff' : '#3b3a39' }}>{label}</button>
                      ))}
                    </div>
                  </div>
                )}

                <div style={{ height: 18 }} />

                <div style={{ display: 'flex', gap: 10 }}>
                  {isEditing && <button onClick={deleteTask} style={{ flex: 1, background: '#fff', border: '1.5px solid #f2d3d1', color: '#c0362f', borderRadius: 14, padding: 13, fontSize: 14, fontWeight: 700, cursor: 'pointer' }}>Excluir</button>}
                  <button onClick={saveTask} style={{ flex: 2, background: accent, color: '#fff', border: 'none', borderRadius: 14, padding: 13, fontSize: 14, fontWeight: 700, cursor: 'pointer', opacity: canSaveTask ? 1 : 0.5 }}>Salvar</button>
                </div>
              </div>
            </div>
          )}

          {/* BOTTOM TABS */}
          <div style={{ flexShrink: 0, display: 'flex', background: '#fff', borderTop: '1px solid #edebe9', padding: '8px 8px 30px' }}>
            <button onClick={() => setTab(0)} style={tabBtnStyle}>
              <svg viewBox="0 0 24 24" style={{ width: 24, height: 24, stroke: homeColor, fill: 'none', strokeWidth: 1.8, strokeLinecap: 'round', strokeLinejoin: 'round' }}><path d="M3 10.5 12 3l9 7.5" /><path d="M5 9.5V20h14V9.5" /></svg>
              <span style={{ fontSize: 10.5, fontWeight: 600, color: homeColor }}>Início</span>
            </button>
            <button onClick={() => setTab(1)} style={tabBtnStyle}>
              <svg viewBox="0 0 24 24" style={{ width: 24, height: 24, stroke: notesColor, fill: 'none', strokeWidth: 1.8, strokeLinecap: 'round', strokeLinejoin: 'round' }}><path d="M9 11l3 3 8-8" /><path d="M21 12v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h11" /></svg>
              <span style={{ fontSize: 10.5, fontWeight: 600, color: notesColor }}>Lembretes</span>
            </button>
            <button onClick={() => setTab(2)} style={tabBtnStyle}>
              <svg viewBox="0 0 24 24" style={{ width: 24, height: 24, stroke: anaColor, fill: 'none', strokeWidth: 1.8, strokeLinecap: 'round', strokeLinejoin: 'round' }}><path d="M4 20V10M10 20V4M16 20v-7M22 20H2" /></svg>
              <span style={{ fontSize: 10.5, fontWeight: 600, color: anaColor }}>Análise</span>
            </button>
          </div>

        </div>
      </div>
    </div>
  );
}

const iconBtnStyle = { background: 'rgba(255,255,255,0.16)', border: 'none', borderRadius: 10, width: 34, height: 34, display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', flexShrink: 0 };
const iconSvgStyle = { width: 20, height: 20, stroke: '#fff', fill: 'none', strokeWidth: 1.8, strokeLinecap: 'round', strokeLinejoin: 'round' };
const tabBtnStyle = { flex: 1, background: 'none', border: 'none', cursor: 'pointer', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 4, padding: '6px 0', fontFamily: 'inherit' };
