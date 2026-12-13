import { describe, expect, it } from 'vitest';
import { FALSE_FRIENDS } from '../src/content/meaning';
import { ENTRIES } from '../src/content/pronunciation-lab';
import { correct } from '../src/domain/correct';
import { isRight, pickDrill } from '../src/domain/drill';
import { ipaOf } from '../src/content/ipa';
import { SAME_PAIRS } from '../src/content/same-sound';
import { CATEGORIES, contextFor, contextsOf, findForm, formPattern, FRIENDS, friendItems, friendQuestion, slugOf, trapSentenceOf } from '../src/domain/false-friends';
import { evaluate, tasksFor } from '../src/domain/lab/tasks';
import { PRON_ITEMS, pronQuestion } from '../src/domain/pron-lab';
import { seeded } from '../src/domain/rng';
import { edSound, newVerbs, VERBS, verbItems, verbQuestion, verbRule } from '../src/domain/verbs';
import { contextsUsed, labStats, markHard, noteFriends, recordDrill, setSaved, undoDrill } from '../src/services/labs';
import { initialState, parseBackup, type State } from '../src/services/storage';

const NOW = 1_800_000_000_000;
const DAY = 86_400_000;
const apply = (state: State, change: Partial<State>): State => ({ ...state, ...change });
const entry = (id: string) => ENTRIES.find((e) => e.id === id)!;

describe('banco de falsos amigos', () => {
  it('trae 196 fichas completas, sin identificadores repetidos', () => {
    expect(FRIENDS).toHaveLength(196);
    expect(new Set(FRIENDS.map(slugOf)).size).toBe(196);
    const categories = new Set(CATEGORIES.map((c) => c.num));
    for (const friend of FRIENDS) {
      for (const value of [friend.english, friend.meaning_es, friend.confusion_es, friend.alternative_en, friend.example_en, friend.example_es]) expect(value.trim(), friend.id).not.toBe('');
      expect(['estricto', 'parcial', 'contraste'], friend.id).toContain(friend.kind);
      expect(categories.has(friend.category), friend.id).toBe(true);
      expect(/^[a-z0-9-]{1,60}$/.test(slugOf(friend)), friend.id).toBe(true);
    }
  });

  it('cada ejemplo usa la palabra de su ficha', () => {
    expect(FRIENDS.filter((friend) => !findForm(friend.example_en, friend.english)).map((f) => f.english)).toEqual([]);
  });

  it('cada ficha suma dos situaciones nuevas, distintas entre sí, con la palabra', () => {
    for (const friend of FRIENDS) {
      const contexts = contextsOf(friend);
      expect(contexts, friend.id).toHaveLength(3);
      expect(new Set(contexts.map((c) => c.en)).size, friend.id).toBe(3);
      for (const context of contexts) {
        expect(findForm(context.en, friend.english), context.en).toBeTruthy();
        expect(context.es, context.en).not.toMatch(/[\[\]|]/);
        expect(context.es.trim(), context.en).not.toBe('');
        if (context.calque) expect(context.calque, context.en).not.toBe(context.es);
      }
    }
  });

  it('cada frase trampa usa mal la palabra y la corregida ya no', () => {
    const without = FRIENDS.filter((friend) => !trapSentenceOf(friend)).map((friend) => friend.english);
    expect(without.length, without.join()).toBeLessThan(20);
    for (const friend of FRIENDS) {
      const trap = trapSentenceOf(friend);
      if (!trap) continue;
      expect(formPattern(friend.english).test(trap.wrongPart), trap.wrong).toBe(true);
      expect(trap.right, trap.wrong).not.toBe(trap.wrong);
      expect(trap.es, trap.wrong).not.toMatch(/[\[\]]/);
      const fix = friendQuestion({ key: `ff:${slugOf(friend)}:fix`, skill: 'fix', friend }, seeded(1));
      expect(isRight(fix, trap.right), trap.right).toBe(true);
      expect(isRight(fix, trap.wrong), trap.wrong).toBe(false);
    }
  });

  it('cada pregunta acepta su propia respuesta y no repite opciones', () => {
    const rng = seeded(3);
    for (const friend of FRIENDS) {
      for (const item of friendItems({}, new Set(), [friend]).concat((['translate', 'cloze', 'detect', 'produce'] as const)
        .flatMap((only) => friendItems({}, new Set(), [friend], { only })))) {
        for (let reps = 0; reps < 3; reps++) {
          const q = friendQuestion(item, rng, { ease: 2.5, interval: 1, reps, due: NOW });
          expect(isRight(q, item.skill === 'produce' ? q.model! : q.answer), item.key).toBe(true);
          if (q.options) {
            expect(q.options, item.key).toContain(q.answer);
            expect(new Set(q.options).size, item.key).toBe(q.options.length);
          }
          if (item.skill === 'cloze') expect(q.english, item.key).toContain('_____');
        }
      }
    }
  });

  it('cada etapa usa otra frase y rota al repasar', () => {
    const friend = FRIENDS.find((f) => f.english === 'actually')!;
    const at = (skill: 'meaning' | 'cloze' | 'produce', reps = 0) => contextFor(friend, skill, reps);
    expect([at('meaning'), at('cloze'), at('produce')]).toEqual([0, 1, 2]);
    expect(at('produce', 1)).not.toBe(at('produce'));
    expect([1, 2]).toContain(contextFor(friend, 'translate', 0));
  });

  it('empieza entendiendo y recién después pide producir', () => {
    const friend = FRIENDS.find((f) => f.english === 'actually')!;
    const skills = (cards: State['labCards']) => friendItems(cards, new Set(), [friend]).map((i) => i.skill);
    const card = { ease: 2.5, interval: 1, reps: 1, due: NOW };
    expect(skills({})).toEqual(['meaning', 'listen']);
    expect(skills({ 'ff:actually:meaning': card })).toEqual(['meaning', 'listen', 'translate', 'cloze', 'detect']);
    expect(skills({ 'ff:actually:meaning': card, 'ff:actually:cloze': card })).toEqual(expect.arrayContaining(['produce', 'fix']));
    expect(friendItems({}, new Set(), [friend], { hard: true }).map((i) => i.skill)).toEqual(['produce', 'fix']);
    expect(friendItems({}, new Set(), [friend], { audio: false }).map((i) => i.skill)).toEqual(['meaning']);
  });

  it('afianzada recién con dos situaciones escritas y repasos separados', () => {
    let state = initialState();
    const answer = (day: number, context: number, key = 'ff:actually:cloze') => {
      state = apply(state, recordDrill(state, key, 'right', NOW + day * DAY, context));
    };
    for (const day of [0, 10, 40]) answer(day, 1);
    expect(labStats(state, 'ff', NOW).mastered).toBe(0);
    answer(200, 2);
    expect(contextsUsed(state, 'ff:actually')).toBe(2);
    expect(labStats(state, 'ff', NOW).mastered).toBe(1);
    // Reconocerla muchas veces no alcanza.
    let seen = initialState();
    for (const day of [0, 10, 40, 100]) seen = apply(seen, recordDrill(seen, 'ff:actually:meaning', 'right', NOW + day * DAY));
    expect(labStats(seen, 'ff', NOW).mastered).toBe(0);
    expect(parseBackup(JSON.parse(JSON.stringify(state))).labMarks).toEqual(state.labMarks);
  });
});

describe('falsos amigos al traducir', () => {
  const friendsIn = (answer: string, accepted: string[]) => correct(answer, accepted, 'en').friends ?? [];

  it('marca la confusión solo cuando la referencia pide la otra palabra', () => {
    expect(friendsIn('Actually I am studying', ['I am currently studying', 'I am studying at the moment'])).toContain('actually');
    expect(friendsIn('Actually I work from home', ['Actually, I work from home.'])).toEqual([]);
    expect(friendsIn('I am studying at the moment', ['I am currently studying', 'I am studying at the moment'])).toEqual([]);
    expect(friendsIn('I use the React library', ['I use the React library'])).toEqual([]);
    expect(friendsIn('I support my family', ['I support my family'])).toEqual([]);
    expect(friendsIn('I attended the meeting', ['I attended the meeting'])).toEqual([]);
    expect(friendsIn("I can't support the noise", ["I can't stand the noise", "I can't put up with the noise"])).toContain('support');
  });

  it('cada regla con ficha apunta a una que existe', () => {
    const slugs = new Set(FRIENDS.map(slugOf));
    const tagged = FALSE_FRIENDS.filter((rule) => rule.id);
    expect(tagged.length).toBeGreaterThan(50);
    expect(tagged.filter((rule) => !slugs.has(rule.id!)).map((r) => r.id)).toEqual([]);
  });
});

describe('catálogo de pronunciación', () => {
  const words = new Set(ENTRIES.flatMap((e) => e.parts.map((p) => p.word.toLowerCase())));

  it('cubre el inventario pedido', () => {
    const required = `would could should enough although through though thought tough rough bought brought heard heart height weight foreign island
      receipt answer work walk world word ship sheep sit seat live leave fill feel chip cheap beach bitch sheet shit full fool bed bad luck look cup cap
      think thing three thirty thank thousand something anything everything nothing both mouth teeth truth health wealth birthday breath
      the this that these those they them there then than other another together mother father brother weather whether breathe
      sink tree thin tin thick tick day den berry very best vest boat vote ban van bat vat bowel vowel have give love never ever every visit voice
      avoid available involved improve move travel university develop know knee knife write wrong wrist hour honest honor heir psychology pneumonia
      talk half calm listen castle debt doubt climb comb thumb autumn wednesday muscle speak study school student stop start street strong sport spain
      spanish special smile small sleep slow stay station skill screen stress spring software comfortable vegetable interesting different chocolate
      business development important necessary probably especially actually opportunity restaurant about again because teacher doctor computer family
      read close wind lead tear use house record present object produce increase permit refuse project worked walked watched looked helped cooked washed
      stopped finished missed played lived loved called cleaned opened moved learned arrived closed wanted needed started ended decided waited visited
      accepted added rested books stops works likes laughs cats dogs plays lives calls runs bags keys watches washes misses changes boxes buses knows
      goes grandfather's i'm i've i'll i'd you're you've you'll you'd he's she'll she's he'll he'd we're we've we'll they're they've they'll can't
      couldn't wouldn't shouldn't won't haven't hadn't should've could've would've must've and to`.split(/\s+/);
    expect(required.filter((word) => word && !words.has(word))).toEqual([]);
    for (const phrase of ['going to', 'want to', 'got to', 'kind of', "don't know", 'let me', 'give me', 'did you', 'would you']) expect(words.has(phrase), phrase).toBe(true);
  });

  it('no repite fichas y distingue homófonos, homógrafos y terminaciones', () => {
    expect(new Set(ENTRIES.map((e) => e.id)).size).toBe(ENTRIES.length);
    expect(ENTRIES.every((e) => /^[a-z0-9-]{1,60}$/.test(e.id))).toBe(true);
    expect(entry('weather-whether').discriminable).toBe(false);
    expect(PRON_ITEMS.some((i) => i.key === 'pr:weather-whether:listen')).toBe(false);
    expect(entry('het-read').parts.map((p) => p.cue)).toEqual(['riid', 'red']);
    expect([entry('worked').ending, entry('played').ending, entry('wanted').ending]).toEqual(['T', 'D', 'ID']);
    expect([entry('books').ending, entry('dogs').ending, entry('boxes').ending]).toEqual(['S', 'Z', 'IZ']);
    expect(entry('walk').groups).toEqual(expect.arrayContaining(['spelling', 'silent']));
  });

  it('cada ejercicio tiene respuesta válida, opciones distintas y clave única', () => {
    expect(new Set(PRON_ITEMS.map((i) => i.key)).size).toBe(PRON_ITEMS.length);
    for (const accent of ['en-US', 'en-GB'] as const) {
      const rng = seeded(5);
      for (const item of PRON_ITEMS) {
        const q = pronQuestion(item, rng, accent);
        expect(isRight(q, q.answer), item.key).toBe(true);
        expect(JSON.stringify(q), item.key).not.toContain('undefined');
        expect(/^pr:[a-z0-9-]{1,60}:[a-z]{1,10}$/.test(item.key), item.key).toBe(true);
        if (q.options) {
          expect(q.options, item.key).toContain(q.answer);
          expect(new Set(q.options).size, item.key).toBe(q.options.length);
        }
      }
    }
  });

  it('todas las palabras tienen símbolos en los dos acentos', () => {
    const missing = [...ENTRIES.flatMap((e) => e.parts), ...SAME_PAIRS.flat().map((word) => ({ word, cue: undefined }))]
      .filter(({ word, cue }) => !ipaOf(word, 'en-US', cue) || !ipaOf(word, 'en-GB', cue)).map((part) => part.word);
    expect(missing).toEqual([]);
    for (const [a, b] of ENTRIES.filter((e) => e.discriminable).map((e) => e.parts.map((p) => p.word))) {
      expect(ipaOf(a, 'en-US'), a + b).not.toBe(ipaOf(b, 'en-US'));
    }
  });

  it('«¿suenan igual?» responde según el acento', () => {
    const answer = (words: string, accent: 'en-US' | 'en-GB') =>
      pronQuestion(PRON_ITEMS.find((i) => i.key === `pr:same-${words}:same`)!, seeded(1), accent).answer;
    expect(answer('their-there', 'en-US')).toBe('Suenan igual');
    expect(answer('desert-dessert', 'en-US')).toBe('Suenan distinto');
    expect([answer('saw-sore', 'en-US'), answer('saw-sore', 'en-GB')]).toEqual(['Suenan distinto', 'Suenan igual']);
    const equal = PRON_ITEMS.filter((i) => i.skill === 'same').filter((i) => pronQuestion(i, seeded(1)).answer === 'Suenan igual').length;
    expect(equal).toBeGreaterThan(30);
    expect(PRON_ITEMS.filter((i) => i.skill === 'same').length - equal).toBeGreaterThan(20);
  });
});

describe('«Me cuesta» en Mis dificultades', () => {
  const marked = (id: string, state = initialState()) => apply(state, markHard(state, entry(id), true, 'a', NOW));

  it('entra como dificultad de pronunciación y se practica de oído', () => {
    const state = marked('ship-sheep');
    const [item] = state.lab.items;
    expect(item).toMatchObject({ category: 'pronunciation', title: 'ship / sheep', nature: 'confirmed' });
    const tasks = tasksFor(item);
    expect(tasks.map((task) => task.say)).toEqual(['ship', 'sheep']);
    expect(evaluate({ ...tasks[0], itemId: item.id }, 'Ship').outcome).toBe('right');
    expect(evaluate({ ...tasks[0], itemId: item.id }, 'sheep').outcome).toBe('wrong');
    expect(tasksFor(marked('weather-whether').lab.items[0])[0].accepted).toEqual(['weather', 'whether']);
    expect(tasksFor(marked('het-read').lab.items[0]).map((task) => task.say)).toEqual(['I read every day.', 'I read it yesterday.']);
    expect(parseBackup(JSON.parse(JSON.stringify(state))).lab.items).toEqual(state.lab.items);
  });

  it('no se duplica y, sin repasos, desmarcar la saca', () => {
    let state = marked('ship-sheep', marked('ship-sheep'));
    expect(state.lab.items).toHaveLength(1);
    state = apply(state, markHard(state, entry('ship-sheep'), false, 'b', NOW + 1));
    expect(state.lab.items).toHaveLength(0);
    expect(state.labMarks['pr:ship-sheep'].saved).toBe(false);
  });

  it('el acento elegido se guarda y un respaldo viejo entra con EE. UU.', () => {
    expect(parseBackup(JSON.parse(JSON.stringify({ ...initialState(), accent: 'en-GB' }))).accent).toBe('en-GB');
    const old = JSON.parse(JSON.stringify(initialState()));
    delete old.accent;
    expect(parseBackup(old).accent).toBe('en-US');
  });
});

describe('repasos de los laboratorios', () => {
  const key = 'ff:actually:meaning';

  it('un acierto adelantado o con ayuda no suma dominio', () => {
    let state = apply(initialState(), recordDrill(initialState(), key, 'right', NOW));
    expect(state.labCards[key].reps).toBe(1);
    state = apply(state, recordDrill(state, key, 'right', NOW + 60_000));
    expect(state.labCards[key].reps).toBe(1);
    state = apply(state, recordDrill(state, key, 'close', NOW + 2 * DAY));
    expect(state.labCards[key].reps).toBe(1);
    expect(labStats(state, 'ff', NOW + 2 * DAY)).toMatchObject({ practised: 1, mastered: 0, answered: 3, right: 2 });
    expect(labStats(state, 'pr', NOW).answered).toBe(0);
  });

  it('«también vale» deja todo como estaba', () => {
    const before = initialState();
    const after = apply(before, recordDrill(before, key, 'wrong', NOW));
    const undone = apply(after, undoDrill(after, key, NOW, undefined));
    expect(undone.labCards).toEqual({});
    expect(undone.revlog).toEqual([]);
  });

  it('una confusión al traducir se anota y hace vencer el repaso escrito', () => {
    let state = apply(initialState(), recordDrill(initialState(), 'ff:actually:produce', 'right', NOW));
    state = apply(state, noteFriends(state, ['actually', 'actually'], NOW + 1));
    expect(state.labMarks['ff:actually']).toEqual({ errors: 1, saved: false, at: NOW + 1 });
    expect(state.labCards['ff:actually:produce'].due).toBe(NOW + 1);
  });

  it('lo guardado vuelve igual de un respaldo, y los respaldos viejos siguen entrando', () => {
    let state = apply(initialState(), recordDrill(initialState(), 'pr:ship-sheep:listen', 'wrong', NOW));
    state = apply(state, setSaved(state, 'pr:ship-sheep', true, NOW));
    const back = parseBackup(JSON.parse(JSON.stringify(state)));
    expect(back.labCards).toEqual(state.labCards);
    expect(back.labMarks).toEqual(state.labMarks);
    const old = JSON.parse(JSON.stringify(initialState()));
    delete old.labCards;
    delete old.labMarks;
    expect(parseBackup(old).labCards).toEqual({});
  });

  it('la tanda pone primero lo vencido y no repite conceptos', () => {
    const cards = { 'ff:b:meaning': { ease: 2.5, interval: 1, reps: 1, due: NOW - DAY }, 'ff:c:meaning': { ease: 2.5, interval: 9, reps: 1, due: NOW + DAY } };
    const pool = [{ key: 'ff:a:meaning' }, { key: 'ff:b:meaning' }, { key: 'ff:b:cloze' }, { key: 'ff:c:meaning' }, { key: 'ff:d:meaning', wanted: true }];
    const picked = pickDrill(pool, cards, NOW, seeded(1), 3).map((i) => i.key);
    expect(picked).toEqual(['ff:b:meaning', 'ff:d:meaning', 'ff:a:meaning']);
  });
});

describe('verbos comunes', () => {
  it('cada línea está completa y no repite infinitivo ni significado', () => {
    expect(VERBS.length).toBeGreaterThan(100);
    expect(new Set(VERBS.map((v) => v.base)).size).toBe(VERBS.length);
    expect(new Set(VERBS.map((v) => v.es)).size).toBe(VERBS.length);
    for (const verb of VERBS) {
      for (const value of [verb.base, verb.es, verb.example, verb.translation, ...verb.past]) expect(value?.trim(), verb.base).toBeTruthy();
      expect(/^[a-z]+$/.test(verb.base), verb.base).toBe(true);
    }
  });

  it('el ejemplo usa el pasado y lo regular o irregular está bien marcado', () => {
    for (const verb of VERBS) {
      const forms = verb.base === 'be' ? ['was', 'were'] : verb.past;
      expect(forms.some((form) => new RegExp(`(?<![a-z])${form}(?![a-z])`, 'i').test(verb.example)), verb.base).toBe(true);
      if (!verb.irregular) expect(verb.past[0], verb.base).toMatch(/ed$/);
    }
    const byBase = (base: string) => VERBS.find((v) => v.base === base)!;
    expect([byBase('go').irregular, byBase('work').irregular, byBase('study').irregular]).toEqual([true, false, false]);
    expect([edSound('work'), edSound('play'), edSound('want'), edSound('invite'), edSound('dance')]).toEqual(['t', 'd', 'id', 'id', 't']);
    expect(verbRule(byBase('study'))).toContain('-ied');
    expect(verbRule(byBase('stop'))).toContain('duplica');
    expect(verbRule(byBase('play'))).toContain('se agrega -ed');
  });

  it('acepta las dos formas cuando existen y pregunta el infinitivo sin mostrarlo', () => {
    const question = (base: string, skill: 'past' | 'base') =>
      verbQuestion({ key: `vb:${base}:${skill}`, skill, verb: VERBS.find((v) => v.base === base)! });
    for (const given of ['was', 'were', 'was/were', 'were was']) expect(isRight(question('be', 'past'), given), given).toBe(true);
    expect(isRight(question('learn', 'past'), 'learnt')).toBe(true);
    expect(isRight(question('go', 'past'), 'goed')).toBe(false);
    expect(isRight(question('start', 'base'), 'to begin')).toBe(true);
    const base = question('work', 'base');
    expect([base.english, isRight(base, 'work')]).toEqual([undefined, true]);
  });

  it('los nuevos entran en orden de uso y su avance se guarda', () => {
    const picked = pickDrill(verbItems({}, ['past'], 'all'), {}, NOW, seeded(2)).map((item) => item.verb.base);
    expect([...picked].sort()).toEqual(VERBS.slice(0, 10).map((v) => v.base).sort());
    expect(newVerbs({}, 'past', 'regular')[0].base).toBe('want');
    const state = apply(initialState(), recordDrill(initialState(), 'vb:go:past', 'right', NOW));
    expect(parseBackup(JSON.parse(JSON.stringify(state))).labCards).toEqual(state.labCards);
    expect(labStats(state, 'vb', NOW).practised).toBe(1);
  });
});
