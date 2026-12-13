import type { Cefr } from './levels';

export interface PlacementItem { id: string; level: Cefr; topicId: string; prompt: string; options?: string[]; answers: string[] }

// nivel|tema|consigna|correcta|distractores… (elegir)  ·  nivel|tema|frase en español|=respuesta/otra (traducir)
const RAW = `
A1|u1|She ___ in a bank.|works|work|working|is work
A1|v-timeprep|The class starts ___ nine o'clock.|at|in|on|to
A1|v-plurals|There are three ___ in the room.|women|womans|womens|woman
A1|v-possessive|This is ___ car.|my brother's|the car of my brother|my brother|brothers
A1|u1|Vivo en Rosario.|=I live in Rosario.
A1|v-food|Hay un huevo en la mesa.|=There is an egg on the table./There's an egg on the table.
A1|u1|¿Hablás inglés?|=Do you speak English?
A1|v-feelings|Tengo hambre.|=I am hungry./I'm hungry.
A2|u2|I ___ TV when you called.|was watching|watched|am watching|have watched
A2|u5|This house is ___ than mine.|bigger|more big|biggest|more bigger
A2|u7|You ___ smoke here. It is forbidden.|mustn't|don't have to|needn't|haven't to
A2|v-cause|We stayed at home ___ the rain.|because of|because|so|although
A2|u2|Ayer fui al cine con mi hermana.|=Yesterday I went to the cinema with my sister./I went to the cinema with my sister yesterday.
A2|u6|Creo que mañana va a llover.|=I think it will rain tomorrow./I think it's going to rain tomorrow./I think it is going to rain tomorrow.
A2|u7|Disfruto cocinar para mis amigos.|=I enjoy cooking for my friends.
A2|u5|Él es el más alto de la clase.|=He is the tallest in the class./He's the tallest in the class./He is the tallest in his class.
B1|g9b|I ___ here since 2019.|have lived|live|am living|lived
B1|u8|If it rains, we ___ at home.|will stay|stay will|would stay|stayed
B1|g9a|If I ___ rich, I would travel more.|were|am|will be|would be
B1|u3|That is the man ___ dog bit me.|whose|who|which|that
B1|u4|Todavía no terminé el informe.|=I haven't finished the report yet./I have not finished the report yet.
B1|g9b|Trabajo acá hace cinco años.|=I have worked here for five years./I've worked here for five years./I have been working here for five years./I've been working here for five years.
B1|g11b|Puede que lleguemos tarde.|=We might be late./We may be late./We might arrive late./We may arrive late.
B1|u8|Si no estudiás, no vas a aprobar.|=If you don't study, you won't pass./If you do not study, you will not pass./Unless you study, you won't pass.
B2|g12a|By the time we arrived, the film ___.|had started|has started|was starting|started already
B2|g12b|She asked me where ___.|I lived|did I live|do I live|I do live
B2|g10c|The bridge ___ in 1900.|was built|built|has built|was building
B2|g10b|I can't hear you. Please turn the music ___.|down|off it|up it|out
B2|g10c|Me robaron la bicicleta.|=My bike was stolen./My bicycle was stolen./I had my bike stolen./I had my bicycle stolen.
B2|g12b|Me dijo que volvería al día siguiente.|=He told me he would come back the next day./He told me that he would come back the next day./She told me she would come back the next day./She told me that she would come back the next day./He said he would come back the next day./She said she would come back the next day.
B2|g11a|Antes fumaba, pero ya no.|=I used to smoke, but I don't any more./I used to smoke, but I don't anymore./I used to smoke, but not anymore./I used to smoke but not any more.
B2|g12a|Cuando llegué, ya se habían ido.|=When I arrived, they had already left./They had already left when I arrived./When I got there, they had already left.
B2|g12b|He suggested ___ a taxi.|taking|to take|take|that we to take
B2|g10c|The car needs ___.|repairing|to repair|repair|repaired it
B2|g11b|You ___ have told me! I waited for an hour.|should|must|can|will
B2|g9a|Ojalá tuviera más tiempo.|=I wish I had more time.
A1|v-jobs|My father is ___ engineer.|an|a|the|some
A1|u1|¿Dónde trabajás?|=Where do you work?
`;

export const PLACEMENT_ITEMS: PlacementItem[] = RAW.trim().split('\n').map((line, i) => {
  const [level, topicId, prompt, first, ...rest] = line.split('|');
  const base = { id: 'p' + i, level: level as Cefr, topicId, prompt };
  return first.startsWith('=') ? { ...base, answers: first.slice(1).split('/') } : { ...base, options: [first, ...rest], answers: [first] };
});
