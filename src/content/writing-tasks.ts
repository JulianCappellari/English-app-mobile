// Consignas propias con formato de Writing B2: 80 a 140 palabras y tres puntos que hay que incluir.
export interface WritingTask { id: string; title: string; prompt: string; points: { label: string; detect: RegExp }[] }

export const WRITING_TASKS: WritingTask[] = [
  { id: 'email-weekend', title: 'Correo a un amigo', prompt: 'Your friend Sam is visiting your city next weekend. Write an email with a plan.', points: [
    { label: 'Saludar y despedirte', detect: /\b(hi|hello|dear)\b[\s\S]*\b(love|best|see you|cheers|take care|regards)\b/i },
    { label: 'Proponer algo (we could, why don’t we, how about)', detect: /\b(we could|why don'?t we|how about|let'?s|shall we)\b/i },
    { label: 'Preguntarle algo', detect: /\?/ },
  ] },
  { id: 'review-place', title: 'Reseña de un lugar', prompt: 'Write a review of a café or restaurant you know.', points: [
    { label: 'Decir qué lugar es y dónde está', detect: /\b(in|on|near|next to)\b/i },
    { label: 'Dar tu opinión (I think, in my opinion, I loved)', detect: /\b(i think|in my opinion|i loved|i liked|personally)\b/i },
    { label: 'Recomendar o no', detect: /\b(recommend|worth|should (try|go)|would go back)\b/i },
  ] },
  { id: 'opinion-remote', title: 'Opinión: trabajo remoto', prompt: 'Some people think everyone should work from home. What do you think?', points: [
    { label: 'Dar tu postura', detect: /\b(i think|i believe|in my (opinion|view)|i agree|i disagree)\b/i },
    { label: 'Un argumento a favor y otro en contra (however, on the other hand)', detect: /\b(however|on the other hand|although|but)\b/i },
    { label: 'Cerrar con una conclusión', detect: /\b(to sum up|in conclusion|all in all|overall)\b/i },
  ] },
  { id: 'story-trip', title: 'Un relato', prompt: 'Write about a journey that did not go as planned.', points: [
    { label: 'Contar en pasado', detect: /\b(was|were|had|went|got|did|\w+ed)\b/i },
    { label: 'Ordenar los hechos (first, then, after that, finally)', detect: /\b(first|then|after that|later|finally|suddenly|meanwhile)\b/i },
    { label: 'Decir cómo terminó o qué sentiste', detect: /\b(in the end|finally|felt|luckily|unfortunately)\b/i },
  ] },
  { id: 'email-job', title: 'Correo formal', prompt: 'You saw an advert for a part-time job. Write an email asking for information.', points: [
    { label: 'Saludo y cierre formales', detect: /\bdear\b[\s\S]*\b(sincerely|faithfully|regards)\b/i },
    { label: 'Pedir información con cortesía (could you, I would like to know)', detect: /\b(could you|would you|i would like to know|i was wondering)\b/i },
    { label: 'Contar tu experiencia', detect: /\b(have (worked|been)|experience)\b/i },
  ] },
];
