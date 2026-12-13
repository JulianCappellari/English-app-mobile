// Íconos propios de trazo, iguales en todos los teléfonos (antes eran caracteres y emojis).
const PATHS = {
  today: 'M4 11.5 12 4l8 7.5M6.5 10v9.5h11V10M10 19.5V14h4v5.5',
  words: 'M5 4.5h11a3 3 0 0 1 3 3v12H8a3 3 0 0 1-3-3zM5 16.5a3 3 0 0 1 3-3h11M9 8.5h6',
  target: 'M12 3.5a8.5 8.5 0 1 0 8.5 8.5M12 8a4 4 0 1 0 4 4M12 12l7-7M16 4.5V8h3.5',
  chart: 'M5 20v-8M12 20V4M19 20v-11',
  gear: 'M4 7h9M17.5 7H20M15 4.5v5M4 17h3M11.5 17H20M9 14.5v5',
  close: 'M6 6l12 12M18 6 6 18',
  chevron: 'm9 5 7 7-7 7',
  play: 'M8 5.5v13l10.5-6.5z',
  slow: 'M5 17a8 8 0 1 1 14 0M12 14.5 8.5 11M4 20h16',
  keyboard: 'M3.5 6.5h17v11h-17zM7 10h.01M11 10h.01M15 10h.01M17.5 10h.01M8 14h8',
  pen: 'M4.5 19.5l1-4.5L16 4.5l3.5 3.5L9 18.5zM13.5 7l3.5 3.5',
  repeat: 'M5 11a7 7 0 0 1 12-4.5L19 9M19 4v5h-5M19 13a7 7 0 0 1-12 4.5L5 15M5 20v-5h5',
  chat: 'M4 5h16v11H11l-5 4v-4H4zM8 9.5h8M8 12.5h5',
  exam: 'M6 3.5h9l3.5 3.5v13.5H6zM9 12l2 2 4-4.5M9 17.5h6',
  text: 'M5 6h14M5 10.5h14M5 15h14M5 19.5h8',
  headphones: 'M4.5 18v-6a7.5 7.5 0 0 1 15 0v6M4.5 14h3v5.5h-3zM16.5 14h3v5.5h-3z',
  flame: 'M12 3.5c1 3.5 6 5.5 6 10.5a6 6 0 0 1-12 0c0-2 1-3.5 2.5-4.5 0 1.500 1 2.500 2 2.500 0-3-.5-5.500 1.500-8.500z',
  star: 'm12 4 2.4 4.9 5.4.8-3.9 3.8.9 5.4-4.8-2.6-4.8 2.6.9-5.4-3.9-3.8 5.4-.8z',
  search: 'M10.5 4.5a6 6 0 1 0 0 12 6 6 0 0 0 0-12zM15 15l5 5',
  box: 'M4 8 12 4l8 4v8l-8 4-8-4zM4 8l8 4 8-4M12 12v8',
  grid: 'M4.5 4.5h6v6h-6zM13.5 4.5h6v6h-6zM4.5 13.5h6v6h-6zM13.5 13.5h6v6h-6z',
  history: 'M4.5 12a7.5 7.5 0 1 0 2.2-5.3L4.5 9M4.5 4.5V9H9M12 8v4.5l3 2',
  pair: 'M9.5 6.5a5.5 5.5 0 1 0 0 11 5.5 5.5 0 0 0 0-11zM14.5 6.5a5.5 5.5 0 1 0 0 11 5.5 5.5 0 0 0 0-11z',
} as const;

export type IconName = keyof typeof PATHS;

export function Icon({ name, size = 22 }: { name: IconName; size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9"
      strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d={PATHS[name]} />
    </svg>
  );
}
