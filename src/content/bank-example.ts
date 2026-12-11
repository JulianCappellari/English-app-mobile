import type { PersonalBank } from '../domain/personal-bank';

export const BANK_EXAMPLE: PersonalBank = {
  format: 'puli-bank',
  version: 1,
  topics: [{
    id: 'mi-reuniones', title: 'Inglés para reuniones',
    description: 'Frases para introducir temas y acordar los próximos pasos.',
    rules: ['Con bring up y un pronombre, colocá el pronombre en el medio.'],
    examples: [{ en: 'Could you bring it up tomorrow?', es: '¿Podrías sacar el tema mañana?' }],
  }],
  words: [{
    id: 'mi-bring-up', topicId: 'mi-reuniones',
    en: ['bring up', 'to bring up'], es: ['sacar un tema', 'mencionar un tema'],
    pronunciation: 'bring áp', usage: 'Se usa cuando mencionás un tema para que se hable de él.',
    examples: [{ en: 'She brought it up during the meeting.', es: 'Ella sacó el tema durante la reunión.' }],
    corrections: [{
      direction: 'es-en', wrong: 'bring out', correct: 'bring up',
      explanation: 'Para introducir un tema en una conversación se usa bring up.',
    }],
  }],
  sentences: [{
    id: 'mi-traer-el-tema', topicId: 'mi-reuniones',
    en: ['Could we bring it up at the next meeting?'],
    es: ['¿Podríamos sacar el tema en la próxima reunión?', '¿Podríamos mencionarlo en la próxima reunión?'],
    pronunciation: 'kud ui bring‿it áp at de nekst míting',
    usage: 'Could we suaviza la propuesta.',
    examples: [],
    corrections: [{
      direction: 'es-en', wrong: 'Could we bring up it at the next meeting?', correct: 'Could we bring it up at the next meeting?',
      explanation: 'Con el pronombre it, el orden es bring it up.',
    }],
  }],
  texts: [{
    id: 'mi-agenda-reunion', topicId: 'mi-reuniones',
    en: ['We have two items on the agenda. Let’s discuss the budget first, then agree on the next steps.'],
    es: ['Tenemos dos temas en la agenda. Primero hablemos del presupuesto y después acordemos los próximos pasos.'],
    pronunciation: 'ui jav tú áitems on di ashénda. lets diskás de bádyet ferst, den agrí on de nekst steps.',
    usage: 'First y then ayudan a ordenar lo que se va a discutir.',
    examples: [],
    corrections: [],
  }],
};
