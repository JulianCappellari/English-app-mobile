// Lector mínimo de .docx: texto por párrafo conservando la negrita como **marca**.
// Un .docx es un ZIP; el navegador ya sabe descomprimirlo, así que no hace falta una librería.

const MAX_FILE = 5_000_000;
const MAX_XML = 4_000_000;

async function inflate(data: Uint8Array<ArrayBuffer>): Promise<string> {
  const stream = new Blob([data]).stream().pipeThrough(new DecompressionStream('deflate-raw'));
  const reader = stream.getReader();
  const decoder = new TextDecoder();
  let size = 0, text = '';
  for (;;) {
    const { done, value } = await reader.read();
    if (done) return text + decoder.decode();
    size += value.length;
    if (size > MAX_XML) throw new Error('El documento es demasiado grande.');
    text += decoder.decode(value, { stream: true });
  }
}

export async function documentXml(buffer: ArrayBuffer): Promise<string> {
  if (buffer.byteLength > MAX_FILE) throw new Error('El archivo es demasiado grande (máximo 5 MB).');
  const view = new DataView(buffer);
  const bytes = new Uint8Array(buffer);
  let end = buffer.byteLength - 22;
  while (end >= 0 && view.getUint32(end, true) !== 0x06054b50) end--;
  if (end < 0) throw new Error('No parece un archivo .docx.');
  let offset = view.getUint32(end + 16, true);
  for (let i = view.getUint16(end + 10, true); i > 0; i--) {
    if (view.getUint32(offset, true) !== 0x02014b50) break;
    const method = view.getUint16(offset + 10, true);
    const size = view.getUint32(offset + 20, true);
    const nameLength = view.getUint16(offset + 28, true);
    const local = view.getUint32(offset + 42, true);
    const name = new TextDecoder().decode(bytes.subarray(offset + 46, offset + 46 + nameLength));
    if (name === 'word/document.xml') {
      const start = local + 30 + view.getUint16(local + 26, true) + view.getUint16(local + 28, true);
      const data = bytes.slice(start, start + size);
      return method === 0 ? new TextDecoder().decode(data) : inflate(data);
    }
    offset += 46 + nameLength + view.getUint16(offset + 30, true) + view.getUint16(offset + 32, true);
  }
  throw new Error('No parece un archivo .docx.');
}

const ENTITIES: Record<string, string> = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'" };
const decode = (text: string) => text.replace(/&(#x?[0-9a-f]+|\w+);/gi, (whole, code: string) => {
  if (code[0] !== '#') return ENTITIES[code] ?? whole;
  const point = code[1] === 'x' ? parseInt(code.slice(2), 16) : parseInt(code.slice(1), 10);
  return point <= 0x10ffff ? String.fromCodePoint(point) : whole;
});

export interface Run { text: string; bold: boolean }

/** Junta los tramos en negrita contiguos y los envuelve en **…** sin incluir los espacios de los bordes. */
export function markBold(runs: Run[]): string {
  const merged: Run[] = [];
  for (const run of runs) {
    const last = merged.at(-1);
    if (last && (last.bold === run.bold || !run.text.trim())) last.text += run.text;
    else merged.push({ ...run });
  }
  return merged.map((run) => {
    if (!run.bold || !run.text.trim()) return run.text;
    const [, before, body, after] = run.text.match(/^(\s*)([\s\S]*?)(\s*)$/)!;
    return `${before}**${body}**${after}`;
  }).join('');
}

export function paragraphsFromXml(xml: string): string[] {
  return (xml.match(/<w:p[ >][\s\S]*?<\/w:p>/g) ?? []).map((paragraph) => {
    const runs = (paragraph.match(/<w:r[ >][\s\S]*?<\/w:r>/g) ?? []).map((run) => {
      const properties = run.match(/<w:rPr>[\s\S]*?<\/w:rPr>/)?.[0] ?? '';
      const bold = /<w:b(?:\s*\/>|\s+w:val="(?:1|true|on)"\s*\/>|>)/.test(properties);
      const text = (run.match(/<w:t(?: [^>]*)?>[^<]*<\/w:t>|<w:(?:tab|br)\s*\/>/g) ?? [])
        .map((part) => part.startsWith('<w:t>') || part.startsWith('<w:t ') ? decode(part.replace(/<[^>]+>/g, '')) : ' ').join('');
      return { text, bold };
    }).filter((run) => run.text);
    return markBold(runs).trim();
  }).filter(Boolean);
}

export const readDocx = async (file: Blob): Promise<string> => paragraphsFromXml(await documentXml(await file.arrayBuffer())).join('\n');

/** Texto enriquecido pegado (HTML) → texto con **marcas**. No ejecuta nada del contenido. */
export function textFromHtml(html: string): string {
  const parsed = new DOMParser().parseFromString(html, 'text/html');
  const blocks: Run[][] = [[]];
  const walk = (node: Node, bold: boolean) => {
    if (node.nodeType === Node.TEXT_NODE) {
      blocks.at(-1)!.push({ text: (node.textContent ?? '').replace(/\s+/g, ' '), bold });
      return;
    }
    if (!(node instanceof HTMLElement) || node.matches('style, script')) return;
    const weight = node.style.fontWeight;
    const strong = weight ? weight === 'bold' || Number(weight) >= 600 : bold || node.matches('b, strong, h1, h2, h3');
    const block = node.matches('p, div, li, br, h1, h2, h3, tr');
    if (block) blocks.push([]);
    node.childNodes.forEach((child) => walk(child, strong));
    if (block) blocks.push([]);
  };
  walk(parsed.body, false);
  return blocks.map((runs) => markBold(runs).trim()).filter(Boolean).join('\n');
}
