import { Icon, type IconName } from './icons';

/** El tinte dice a qué grupo pertenece la práctica, nada más. */
export type Tone = 'write' | 'vocab' | 'listen' | 'study';

export function Tile({ tone, icon, title, detail, due, onClick }: {
  tone: Tone; icon: IconName; title: string; detail: string; due?: number; onClick: () => void;
}) {
  return <button type="button" className="tile" onClick={onClick}>
    <i className={`chip-icon ${tone}`}><Icon name={icon} size={24} /></i>
    <b>{title}</b>
    <small>{detail}</small>
    {!!due && <span className="badge" aria-label={`${due} para repasar`}>{due}</span>}
  </button>;
}
