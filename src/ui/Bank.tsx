import { useEffect, useRef, useState } from 'react';
import { BANK_EXAMPLE } from '../content/bank-example';
import { catalogWords, wordsFor } from '../domain/catalog';
import type { Exercise } from '../domain/types';
import { BANK_FILE_LIMIT, BANK_LABELS, BANK_SECTIONS, readBank, type PersonalBank } from '../domain/personal-bank';
import { mergeBank, type BankChange } from '../services/bank-import';
import { BilingualExamples } from './BankNotes';
import { FavHead } from './Fav';
import { Icon } from './icons';
import { useStore } from './store';

const PAGE = 20;
const LABEL = { new: 'Nuevo', updated: 'Actualización', duplicate: 'Duplicado' };

function download(bank: PersonalBank, name: string) {
  const formatted = JSON.stringify(bank, null, 2);
  const data = new TextEncoder().encode(formatted).length <= BANK_FILE_LIMIT ? formatted : JSON.stringify(bank);
  const url = URL.createObjectURL(new Blob([data], { type: 'application/json' }));
  const link = document.createElement('a');
  Object.assign(link, { href: url, download: name });
  link.click();
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}

function previewFor(incoming: PersonalBank, current: PersonalBank, fileName: string, errors: string[]) {
  const plan = mergeBank(current, incoming);
  const ids = new Set(plan.changes.filter((row) => row.status !== 'duplicate').map((row) => row.id));
  const counts = {
    words: catalogWords(plan.bank).filter((word) => word.personal && ids.has(word.personal.id)).length,
    sentences: plan.bank.sentences.filter((row) => ids.has(row.id)).length,
    texts: plan.bank.texts.filter((row) => ids.has(row.id)).length,
    topics: plan.bank.topics.filter((row) => ids.has(row.id)).length,
  };
  return { incoming, current, fileName, parseErrors: errors, changes: plan.changes, counts, errors: [...errors, ...plan.errors] };
}

function EntryDetails({ bank, section, id, title, status, detail }: Omit<BankChange, 'status'> & { bank: PersonalBank; status?: BankChange['status'] }) {
  const item = bank[section].find((entry) => entry.id === id);
  if (!item) return null;
  const lang = 'en' in item ? 'en' : undefined;
  return <details className="bank-entry">
    <summary>
      <span className="bank-entry-heading">
        <span className="bank-entry-title" lang={lang}>{title}</span>
        {status && <small className="muted">{BANK_LABELS[section]} · {LABEL[status]}</small>}
      </span>
    </summary>
    <div className="stack">
      {detail && <p className="muted small">{detail}</p>}
      {'description' in item ? <>
        <p>{item.description}</p>
        <ul className="notes">{item.rules.map((rule) => <li key={rule}>{rule}</li>)}</ul>
      </> : <>
        <FavHead en={item.en[0]} es={item.es[0]} from="Mi banco" named><p>{item.es.join(' · ')}</p></FavHead>
        {item.en.length > 1 && <p className="muted small" lang="en">{item.en.slice(1).join(' · ')}</p>}
        <p><b>Cómo suena</b> · {item.pronunciation}</p>
        {item.usage && <p>{item.usage}</p>}
        {!!item.corrections.length && <ul className="notes" aria-label="Correcciones">
          {item.corrections.map(({ direction, wrong, correct, explanation }) => <li key={direction + wrong}>
            <p lang={direction === 'en-es' ? 'es' : 'en'}><s>{wrong}</s> → <b>{correct}</b></p>
            <p>{explanation}</p>
          </li>)}
        </ul>}
      </>}
      <BilingualExamples examples={item.examples} />
    </div>
  </details>;
}

export function Bank({ onExit, onPractice, onWords }: { onExit: () => void; onPractice: (kind?: Exercise['kind']) => void; onWords: () => void }) {
  const { state, update } = useStore();
  const [preview, setPreview] = useState<ReturnType<typeof previewFor> | null>(null);
  const [message, setMessage] = useState('');
  const [fileError, setFileError] = useState('');
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [limit, setLimit] = useState(PAGE);
  const [libraryLimits, setLibraryLimits] = useState<Record<string, number>>({});
  const fileRequest = useRef(0);
  const heading = useRef<HTMLHeadingElement>(null);
  const previewHeading = useRef<HTMLHeadingElement>(null);
  const filePicker = useRef<HTMLInputElement>(null);
  const { bank } = state;
  const vocabulary = wordsFor(catalogWords(bank), 'personal').length;
  const hasMaterial = BANK_SECTIONS.some((section) => bank[section].length);
  const additions = preview?.changes.filter((row) => row.status === 'new').length ?? 0;
  const updates = preview?.changes.filter((row) => row.status === 'updated').length ?? 0;
  const duplicates = preview?.changes.filter((row) => row.status === 'duplicate').length ?? 0;

  useEffect(() => {
    heading.current?.focus();
    return () => { fileRequest.current += 1; };
  }, []);
  useEffect(() => { if (preview) previewHeading.current?.focus(); }, [preview]);

  async function openFile(file: File) {
    const request = ++fileRequest.current;
    setPreview(null);
    setMessage('');
    setFileError('');
    setLimit(PAGE);
    if (file.size > BANK_FILE_LIMIT) {
      setLoading(false);
      setFileError('El archivo supera 1,5 MB. Dividilo en lotes más chicos.');
      return;
    }
    setLoading(true);
    try {
      const source = await file.text();
      const raw: unknown = JSON.parse(source.replace(/^\uFEFF/, ''));
      const decoded = readBank(raw);
      if (request === fileRequest.current) setPreview(previewFor(decoded.bank, bank, file.name, decoded.errors));
    } catch (error) {
      if (request === fileRequest.current) setFileError(error instanceof SyntaxError
        ? 'El archivo no es un JSON válido. Descargá el ejemplo para consultar el formato.'
        : 'No se pudo leer el archivo.');
    } finally {
      if (request === fileRequest.current) setLoading(false);
    }
  }

  async function importFile() {
    if (!preview || preview.errors.length || additions + updates === 0 || saving) return;
    setSaving(true);
    setMessage('');
    try {
      let refreshed: ReturnType<typeof previewFor> | undefined;
      const saved = await update((latest) => {
        if (JSON.stringify(latest.bank) !== JSON.stringify(preview.current)) {
          refreshed = previewFor(preview.incoming, latest.bank, preview.fileName, preview.parseErrors);
          return {};
        }
        const plan = mergeBank(latest.bank, preview.incoming);
        if (plan.errors.length) throw new Error('El lote no se pudo validar.');
        return { bank: plan.bank };
      }, true);
      if (!saved) setMessage('No se pudo guardar el lote en el dispositivo. Tu banco y tu progreso siguen disponibles.');
      else if (refreshed) {
        setPreview(refreshed);
        setMessage('El banco cambió en otra pestaña. Revisá la vista previa actualizada.');
      } else {
        setPreview(null);
        setMessage(`Importación lista. Nuevos: ${additions}. Actualizados: ${updates}. Duplicados omitidos: ${duplicates}.`);
        heading.current?.focus();
      }
    } catch {
      setMessage('No se pudo guardar el lote. Tu banco y tu progreso siguen disponibles.');
    } finally {
      setSaving(false);
    }
  }

  return <main className="screen bank-screen">
    <header className="bar">
      <button type="button" className="icon" aria-label="Volver" onClick={onExit}><Icon name="close" /></button>
      <h1 ref={heading} tabIndex={-1}>Mi banco</h1>
    </header>
    <section className="card">
      <h2>Importar material</h2>
      <p>Elegí un JSON para revisar sus palabras, frases, textos y temas antes de guardarlos en este dispositivo.</p>
      <input ref={filePicker} hidden type="file" accept=".json,application/json" disabled={saving} onChange={(event) => {
        const file = event.currentTarget.files?.[0];
        event.currentTarget.value = '';
        if (file) void openFile(file);
      }} />
      <button type="button" className={preview ? 'secondary' : 'primary'} disabled={saving}
        onClick={() => filePicker.current?.click()}>Elegir archivo JSON</button>
      <button type="button" className="secondary" onClick={() => download(BANK_EXAMPLE, 'puli-ejemplo-mi-banco.json')}>Descargar JSON de ejemplo</button>
      {loading && <p className="muted small" role="status">Leyendo el archivo…</p>}
      {fileError && <p className="banner" role="alert">{fileError}</p>}
      {message && <p role="status">{message}</p>}
    </section>

    {preview && <section className="card bank-preview">
      <h2 ref={previewHeading} tabIndex={-1}>Vista previa</h2>
      <p className="muted small">{preview.fileName}</p>
      <ul className="figures" aria-label="Resultado de la importación">
        <li><b>{additions}</b><span>nuevos</span></li><li><b>{updates}</b><span>actualizados</span></li>
        <li><b>{duplicates}</b><span>duplicados</span></li><li><b>{preview.errors.length}</b><span>errores</span></li>
      </ul>
      {!preview.errors.length && additions + updates > 0 && <div>
        <h3>Dónde vas a practicar</h3>
        <ul className="notes">
          {!!preview.counts.words && <li>Palabras · {preview.counts.words}</li>}
          {!!preview.counts.sentences && <li>Frases en práctica libre · {preview.counts.sentences}</li>}
          {!!preview.counts.texts && <li>Textos · {preview.counts.texts}</li>}
          {!!preview.counts.topics && <li>Practicar → Temas · {preview.counts.topics}</li>}
        </ul>
        {preview.counts.words + preview.counts.sentences + preview.counts.texts + preview.counts.topics > additions + updates &&
          <p className="muted small">Las frases de una palabra también aparecen en Palabras. Se guarda una sola ficha.</p>}
      </div>}
      {!!preview.errors.length && <div role="alert">
        <p>Corregí estos datos en el JSON para poder importar el lote.</p>
        <ul className="notes">{preview.errors.slice(0, limit).map((error, index) => <li key={index}>{error}</li>)}</ul>
      </div>}
      {additions + updates === 0 && !preview.errors.length &&
        <p className="muted">{duplicates ? 'Este lote ya está disponible.' : 'El archivo no contiene material.'}</p>}
      <button type="button" className="primary" disabled={saving || !!preview.errors.length || additions + updates === 0}
        onClick={() => void importFile()}>{saving ? 'Guardando…' : 'Confirmar importación'}</button>
      {preview.changes.slice(0, limit).map((row) => <EntryDetails key={row.id} bank={preview.incoming} {...row} />)}
      {Math.max(preview.changes.length, preview.errors.length) > limit &&
        <button type="button" className="secondary" onClick={() => setLimit((shown) => shown + PAGE)}>Mostrar más del lote</button>}
      <button type="button" className="secondary" disabled={saving} onClick={() => { setPreview(null); heading.current?.focus(); }}>Cerrar vista previa</button>
    </section>}

    {hasMaterial && <section className="card">
      <h2>Material guardado</h2>
      <p className="muted small">Este material ya está en las secciones de la app. Buscá cada tema en Practicar o practicá solo lo que importaste.</p>
      {!!vocabulary && <button type="button" className="secondary" onClick={onWords}>Practicar mis palabras ({vocabulary})</button>}
      {!!bank.sentences.length && <button type="button" className="secondary" onClick={() => onPractice('sentence')}>Practicar mis frases ({bank.sentences.length})</button>}
      {!!bank.texts.length && <button type="button" className="secondary" onClick={() => onPractice('text')}>Practicar mis textos ({bank.texts.length})</button>}
      {!!bank.sentences.length && !!bank.texts.length && <button type="button" className="secondary" onClick={() => onPractice()}>Mezclar frases y textos</button>}
      {BANK_SECTIONS.map((section) => bank[section].length > 0 && <details key={section} className="group">
        <summary>{BANK_LABELS[section]} <span className="aside">{bank[section].length}</span></summary>
        {bank[section].slice(0, libraryLimits[section] ?? PAGE).map((row) => <EntryDetails bank={bank} key={row.id}
          section={section} id={row.id} title={'title' in row ? row.title : row.en[0]} />)}
        {bank[section].length > (libraryLimits[section] ?? PAGE) && <button type="button" className="secondary"
          onClick={() => setLibraryLimits((current) => ({ ...current, [section]: (current[section] ?? PAGE) + PAGE }))}>Mostrar más</button>}
      </details>)}
      <button type="button" className="secondary" onClick={() => download(bank, 'puli-mi-banco.json')}>Exportar mi banco</button>
    </section>}
  </main>;
}
