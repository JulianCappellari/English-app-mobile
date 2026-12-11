import { TOPICS, topicById } from '../content/topics';
import { WORDS, type Word } from '../content/words';
import type { PersonalBank } from './personal-bank';
import type { Topic } from './types';

export function catalogTopics(bank: PersonalBank): Topic[] {
  return [...TOPICS, ...bank.topics.map(({ id, title, rules }): Topic => ({ id, title, rules, group: 'Mis temas' }))];
}

export function catalogTopic(bank: PersonalBank, id: string): Topic | undefined {
  const topic = bank.topics.find((item) => item.id === id);
  return topic ? { ...topic, group: 'Mis temas' } : topicById(id);
}

export function catalogWords(bank: PersonalBank): Word[] {
  return [...WORDS, ...bank.words.map((entry) => ({
    id: entry.id, topicId: entry.topicId, en: entry.en[0], es: entry.es[0], personal: entry,
  }))];
}
