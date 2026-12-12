import { useEffect, useRef, useState, type ClipboardEvent } from 'react';
import { analyzeImport, splitSolved, type Candidate } from '../../domain/lab/importer';
import { addFindings, KIND_LABELS, normalizeKey, vocabKey } from '../../domain/lab/model';
import { needsMeaning } from '../../domain/lab/tasks';
import { explainError, readScreenshot } from '../../services/ai';
import { readDocx, textFromHtml } from '../../services/docx';
import { newAttemptId } from '../../services/progress';
import { loadAi } from '../../services/storage';
import { useStore } from '../store';
import { Icon } from '../icons';
import { useBack } from '../back';

const FIELDS = [
  ['mine', 'Tu traducción al inglés', 'Lo que escribiste. Poné **así** lo que buscaste.'],
  ['model', 'Corrección (si la tenés)', 'La versión corregida. Sin esto sólo se detectan errores muy claros.'],
  ['spanish', 'Texto original en español (opcional)', 'Sirve para practicar con el significado.'],
] as const;
type Field = (typeof FIELDS)[number][0];

const base64 = (file: Blob) => new Promise<string>((resolve, reject) => {
  const reader = new FileReader();
  reader.onload = () => resolve(String(reader.result).split(',')[1] ?? '');
  reader.onerror = () => reject(new Error('No se pudo leer la imagen.'));
  reader.readAsDataURL(file);
});

export function Import({ onExit }: { onExit: () => void }) {
  const { update } = useStore();
  const [name, setName] = useState('');
  const [text, setText] = useState<Record<Field, string>>({ mine: '', model: '', spanish: '' });
  const [candidates, setCandidates] = useState<Candidate[] | null>(null);
  const [message, setMessage] = useState('');
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState(0);
  const [config] = useState(loadAi);
  const request = useRef<AbortController | null>(null);
  const stamp = useRef(newAttemptId());
  const heading = useRef<HTMLHeadingElement>(null);

  useEffect(() => () => request.current?.abort(), []);
  useEffect(() => heading.current?.focus(), [candidates, done]);

  /** Una traducción resuelta suele traer la corrección debajo: se separa y queda a la vista. */
  function fill(field: Field, value: string) {
    const solved = field === 'mine' ? splitSolved(value) : null;
    setText((previous) => solved && !previous.model.trim() ? { ...previous, mine: solved.mine, model: solved.model } : { ...previous, [field]: value });
    if (solved) setMessage('Detecté tu traducción y la corrección en el mismo texto y las separé. Revisalas.');
  }

  async function load(field: Field, file: File) {
    setMessage('');
    setBusy(true);
    try {
      if (file.type.startsWith('image/')) {
        const type = file.type as 'image/png' | 'image/jpeg' | 'image/webp';
        if (!['image/png', 'image/jpeg', 'image/webp'].includes(type)) throw new Error('Usá una imagen PNG, JPG o WEBP.');
        if (file.size > 3_500_000) throw new Error('La captura es muy pesada (máximo 3,5 MB).');
        request.current = new AbortController();
        const read = await readScreenshot(config, await base64(file), type, request.current.signal);
        setText((previous) => ({ ...previous, [field]: (previous[field] + '\n' + read.transcription).trim() }));
        setMessage(read.uncertain ? 'La captura tiene partes dudosas: revisá el texto y las negritas antes de seguir.' : 'Revisá el texto y las negritas antes de seguir.');
      } else {
        fill(field, await readDocx(file));
        if (!name) setName(file.name.replace(/\.docx$/i, ''));
      }
    } catch (failure) {
      setMessage(file.type.startsWith('image/') ? explainError(failure) : failure instanceof Error ? failure.message : 'No se pudo leer el archivo.');
    } finally {
      setBusy(false);
    }
  }

  function paste(field: Field, event: ClipboardEvent<HTMLTextAreaElement>) {
    const html = event.clipboardData.getData('text/html');
    if (!html || text[field].trim()) return;
    const converted = textFromHtml(html);
    if (!converted.includes('**')) return;
    event.preventDefault();
    fill(field, converted);
  }

  useBack(!!candidates && !done, () => setCandidates(null));

  if (done) {
    return (
      <main className="screen">
        <header className="title"><h1 ref={heading} tabIndex={-1}>Importado</h1></header>
        <p className="card">{done} {done === 1 ? 'detección guardada' : 'detecciones guardadas'} en «Mis dificultades». Podés editarlas o borrarlas desde ahí.</p>
        <button type="button" className="primary" onClick={onExit}>Ver mis dificultades</button>
      </main>
    );
  }

  const chosen = candidates?.filter((candidate) => candidate.selected) ?? [];
  const incomplete = chosen.some(({ finding }) => needsMeaning(finding) || !finding.title.trim());
  const edit = (id: string, change: Partial<Candidate>, title?: string) => setCandidates((list) => list!.map((candidate) => {
    if (candidate.id !== id) return candidate;
    const next = { ...candidate, ...change };
    if (title === undefined) return next;
    // La consulta y el error de una misma expresión siguen juntos al corregirla.
    const key = candidate.finding.key.startsWith('v:') ? vocabKey(title) : candidate.finding.key.replace(/[^:]*$/, normalizeKey(title));
    return { ...next, finding: { ...next.finding, title, key } };
  }));

  return (
    <main className="screen">
      <header className="bar">
        <button type="button" className="icon" aria-label={candidates ? 'Volver al texto' : 'Salir'} onClick={() => candidates ? setCandidates(null) : onExit()}>{candidates ? '←' : <Icon name="close" />}</button>
        <span className="topic">Importar una traducción</span>
      </header>

      {!candidates ? <>
        <h1 ref={heading} tabIndex={-1} className="sr-only">Importar una traducción</h1>
        <label className="field">Nombre<input value={name} maxLength={120} placeholder="La mudanza, parte 4" onChange={(e) => setName(e.target.value)} /></label>
        {FIELDS.map(([field, label, help]) => (
          <section key={field} className="card">
            <label className="field">{label}
              <textarea rows={field === 'mine' ? 8 : 4} value={text[field]} maxLength={12000} lang={field === 'spanish' ? 'es' : 'en'} spellCheck={false}
                onPaste={(e) => paste(field, e)} onChange={(e) => setText({ ...text, [field]: e.target.value })} />
            </label>
            <p className="muted small">{help}</p>
            <label className="file">{config.key ? 'Elegir Word o captura' : 'Elegir archivo Word'}
              <input type="file" disabled={busy} accept={config.key ? '.docx,image/png,image/jpeg,image/webp' : '.docx'}
                onChange={(e) => { const file = e.target.files?.[0]; if (file) void load(field, file); e.target.value = ''; }} />
            </label>
          </section>
        ))}
        {!config.key && <p className="muted small">Leer capturas necesita una clave de Claude (Ajustes). Word y texto funcionan sin conexión.</p>}
        {config.key && <p className="muted small">Una captura se envía a Claude para leerla; el Word y el texto no salen del teléfono.</p>}
        {message && <p className="banner" role="status">{message}</p>}
        <button type="button" className="primary" disabled={busy || !text.mine.trim()} onClick={() => {
          const found = analyzeImport({ ...text, name });
          if (!found.length) return setMessage('No encontré nada seguro para guardar. Sumá la corrección o marcá con ** lo que buscaste.');
          setMessage('');
          setCandidates(found);
        }}>{busy ? 'Leyendo…' : 'Revisar antes de importar'}</button>
      </> : <>
        <header className="title">
          <h1 ref={heading} tabIndex={-1}>Revisá antes de importar</h1>
          <p className="muted">Lo dudoso viene sin marcar. Una diferencia con la corrección no siempre es un error.</p>
        </header>
        <ul className="bank">
          {candidates.map((candidate) => {
            const { finding } = candidate;
            return (
              <li key={candidate.id} className="card">
                <label className="check-field">
                  <input type="checkbox" checked={candidate.selected} onChange={(e) => edit(candidate.id, { selected: e.target.checked })} />
                  <span className={'tag ' + finding.occurrence.kind}>{KIND_LABELS[finding.occurrence.kind]}</span>
                  {finding.occurrence.confidence === 'low' && <span className="tag">Dudoso</span>}
                </label>
                {finding.conceptId ? <b>{finding.title}</b> :
                  <label className="field">Forma correcta<input value={finding.title} maxLength={200} onChange={(e) => edit(candidate.id, {}, e.target.value)} /></label>}
                {finding.type === 'vocabulary' && <label className="field">{needsMeaning(finding) ? 'Significado necesario para repasar' : 'Significado'}
                  <input value={finding.meaning ?? ''} maxLength={400} onChange={(e) => edit(candidate.id, { finding: { ...finding, meaning: e.target.value } })} /></label>}
                <p className="small">Escribiste: «{finding.occurrence.fragment}»</p>
                {finding.occurrence.kind === 'error' && <p className="small">Corrección: {finding.occurrence.correction}</p>}
                <p className="muted small">{finding.occurrence.sentence}</p>
              </li>
            );
          })}
        </ul>
        {incomplete && <p className="muted small">Completá los significados pendientes o desmarcá esas expresiones para importar el resto.</p>}
        <button type="button" className="primary sticky" disabled={!chosen.length || incomplete} onClick={() => {
          const findings = chosen.filter((candidate) => candidate.finding.title.trim()).map((candidate) => ({
            // Lo que confirmás acá deja de estar pendiente.
            ...candidate.finding, nature: 'confirmed' as const,
          }));
          void update((latest) => ({ lab: addFindings(latest.lab, findings, stamp.current, Date.now()) }), true)
            .then((ok) => ok ? setDone(findings.length) : setMessage('No se pudo guardar.'));
        }}>Importar {chosen.length}</button>
        {message && <p className="banner" role="alert">{message}</p>}
      </>}
    </main>
  );
}
