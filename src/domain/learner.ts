// Una sola foto de lo que sabés, leída de todas las agendas. No guarda nada propio.
import { CONCEPTS } from '../content/lab-concepts';
import { CONTRASTS } from '../content/contrasts';
import { isDue, type Difficulty, type LearningState } from './lab/model';
import { expectedRecall, retention, type Skill, type WordCard } from './scheduler';

export interface Knowledge {
  id: string;
  kind: 'concept' | 'topic' | 'word' | 'contrast' | 'difficulty';
  title: string;
  /** 0 a 1. */
  mastery: number;
  /** Respuestas que la sostienen; con menos de 3 son pocos datos. */
  evidence: number;
  due: boolean;
  lastAt?: number;
}

export interface LearnerSource {
  structures: Record<string, Skill>;
  skills: Record<string, Skill>;
  contrasts: Record<string, Skill>;
  words: Record<string, WordCard>;
  lab: { items: Difficulty[] };
}

const LAB_MASTERY: Record<LearningState, number> = { detected: 0.2, new: 0.2, learning: 0.4, consolidating: 0.65, mastered: 0.9, relapsed: 0.3 };

export function learnerSnapshot(state: LearnerSource, now: number, topicTitle: (id: string) => string = (id) => id): Knowledge[] {
  const fromSkills = (kind: Knowledge['kind'], map: Record<string, Skill>, title: (id: string) => string | undefined): Knowledge[] =>
    Object.entries(map).flatMap(([id, skill]) => {
      const name = title(id);
      return name ? [{ id, kind, title: name, mastery: retention(skill, now), evidence: skill.seen, due: false, lastAt: skill.lastAt }] : [];
    });
  return [
    ...fromSkills('concept', state.structures, (id) => CONCEPTS.find((c) => c.id === id)?.title),
    ...fromSkills('topic', state.skills, topicTitle),
    ...fromSkills('contrast', state.contrasts, (id) => CONTRASTS.find((c) => c.id === id)?.title),
    ...Object.entries(state.words).map(([id, card]) => ({
      id, kind: 'word' as const, title: id.split(':').at(-2) ?? id, mastery: expectedRecall(card, now), evidence: card.reps, due: card.due <= now, lastAt: card.last,
    })),
    ...state.lab.items.filter((item) => !item.paused).map((item) => ({
      id: item.id, kind: 'difficulty' as const, title: item.title, mastery: LAB_MASTERY[item.srs.state], evidence: item.reviews.length,
      due: isDue(item, now), lastAt: item.srs.lastAt || undefined,
    })),
  ];
}
