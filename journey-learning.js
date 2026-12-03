// Learning records stay in this browser. This module never sends them over the network.
window.JourneyLearning = (() => {
  const key = 'journey.learning.v1';
  const intervals = [1, 3, 7];
  const seoul = new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Asia/Seoul', year: 'numeric', month: '2-digit', day: '2-digit'
  });

  function today() {
    const parts = Object.fromEntries(seoul.formatToParts().map(p => [p.type, p.value]));
    return [parts.year, parts.month, parts.day].join('-');
  }

  function validDate(value) {
    if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
    const date = new Date(value + 'T00:00:00Z');
    return Number.isFinite(+date) && date.toISOString().slice(0, 10) === value;
  }

  function addDays(date, count) {
    const result = new Date(date + 'T00:00:00Z');
    result.setUTCDate(result.getUTCDate() + count);
    return result.toISOString().slice(0, 10);
  }

  function read() {
    try {
      return JSON.parse(localStorage.getItem(key)) ?? { records: {}, done: {} };
    } catch {
      return { records: {}, done: {} };
    }
  }

  function strings(value) {
    return Array.isArray(value) ? [...new Set(value.filter(x => typeof x === 'string').map(x => x.trim()).filter(Boolean))] : [];
  }

  function fields(value) {
    return Object.fromEntries(['original', 'corrected', 'natural', 'grammarKo', 'source', 'title']
      .map(name => [name, typeof value[name] === 'string' ? value[name].trim() : '']));
  }

  function importRecords(input) {
    const days = Array.isArray(input) ? input : [input];
    if (!days.length) throw new Error('가져올 기록이 없습니다.');
    const state = read();
    for (const day of days) {
      if (!day || day.schemaVersion !== 1 || day.timezone !== 'Asia/Seoul' ||
          !validDate(day.date) || !Array.isArray(day.conversation)) {
        throw new Error('날짜, 시간대, 버전 또는 회화 형식을 확인하세요.');
      }
      const saved = state.records[day.date] ?? { conversation: [] };
      const entries = new Map(saved.conversation.map(item => [item.id, item]));
      for (const item of day.conversation) {
        if (!item || typeof item.id !== 'string' || !item.id.trim() ||
            typeof item.original !== 'string' || !item.original.trim()) {
          throw new Error('회화 기록마다 ID와 영어 원문이 필요합니다.');
        }
        entries.set(item.id, { id: item.id, ...fields(item), reviewExpressions: strings(item.reviewExpressions) });
      }
      const diary = day.diary;
      if (diary != null && (typeof diary !== 'object' || Array.isArray(diary))) throw new Error('일기 형식을 확인하세요.');
      if (diary && diary.status !== 'draft' && typeof diary.original === 'string' && diary.original.trim()) {
        saved.diary = { ...fields(diary), reviewExpressions: strings(diary.reviewExpressions) };
      }
      saved.conversation = [...entries.values()];
      state.records[day.date] = saved;
    }
    localStorage.setItem(key, JSON.stringify(state));
  }

  function tasks(state, conversations, diaries) {
    const items = [];
    for (const [date, day] of Object.entries(state.records)) {
      for (const item of day.conversation) {
        items.push([date, 'conversation', item.id, item.reviewExpressions, '#/conversation/' + date]);
      }
    }
    for (const item of conversations) {
      items.push([item.date, 'archive', '', item.fixes.map(f => f[1]), '#/conversation/' + item.date]);
    }
    for (const [date, diary] of Object.entries(diaries)) {
      if (diary && !diary.practice && diary.reviewExpressions?.length) {
        items.push([date, 'diary', '', diary.reviewExpressions, '#/journey/diary/' + date]);
      }
    }
    return items.filter(([, , , expressions]) => expressions.length)
      .flatMap(([date, kind, id, expressions, href]) => intervals.map(interval => {
        const key = JSON.stringify([date, kind, id, interval]);
        return { key, interval, date, due: addDays(date, interval), kind, expressions, href, done: !!state.done[key] };
      })).sort((a, b) => a.due.localeCompare(b.due));
  }

  function mark(keyId, checked) {
    const state = read();
    if (checked) state.done[keyId] = true;
    else delete state.done[keyId];
    localStorage.setItem(key, JSON.stringify(state));
  }

  return { today, validDate, addDays, read, importRecords, tasks, mark };
})();
