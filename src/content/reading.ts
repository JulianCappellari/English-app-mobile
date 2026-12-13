// Textos cortos propios con preguntas. Sin revisión de hablante nativo.
export interface ReadingQuestion { q: string; options: string[]; why: string }
export interface Passage { id: string; level: 'A2' | 'B1' | 'B2'; title: string; text: string; questions: ReadingQuestion[] }

// Pregunta|correcta|distractor|distractor|por qué
const passage = (id: string, level: Passage['level'], title: string, text: string, questions: string[]): Passage => ({
  id, level, title, text,
  questions: questions.map((line) => {
    const [q, ...rest] = line.split('|');
    return { q, options: rest.slice(0, 3), why: rest[3] };
  }),
});

export const PASSAGES: Passage[] = [
  passage('flat', 'A2', 'A new flat', 'Last month Lucía moved into a small flat near the university. It has one bedroom, a tiny kitchen and a balcony with plants. The rent is cheap, but the lift is broken, so she has to walk up four floors every day. She says it is good exercise.', [
    'Where is the flat?|Near the university.|In the city centre.|Next to her parents’ house.|El texto dice «near the university».',
    'What is the problem?|The lift does not work.|The rent is very high.|There is no kitchen.|«the lift is broken».',
    'How does Lucía feel about the stairs?|She sees something positive in them.|She wants to move out.|She never uses them.|«She says it is good exercise».',
  ]),
  passage('delay', 'A2', 'At the airport', 'Our flight to Madrid was delayed by three hours because of fog. We had a coffee, read for a while and finally fell asleep on the seats. When they called our flight, my brother did not wake up, and I had to shake him. We were the last people to board.', [
    'Why was the flight late?|Because of the fog.|Because of a strike.|Because they arrived late.|«delayed … because of fog».',
    'Who fell asleep and did not wake up?|The brother.|The writer.|The pilot.|«my brother did not wake up».',
    'What happened in the end?|They got on the plane last.|They missed the flight.|They went back home.|«We were the last people to board».',
  ]),
  passage('gym', 'B1', 'Joining a gym', 'I joined a gym in January, like everybody else. For the first two weeks I went every day and I could hardly move. In February I almost gave up, but a woman from my class invited me to train with her on Tuesdays and Thursdays. Since then I have not missed a single week.', [
    'What nearly happened in February?|The writer nearly stopped going.|The gym nearly closed.|The writer got badly injured.|«I almost gave up».',
    'What made the difference?|Having someone to train with.|A cheaper price.|Going every day.|Una compañera lo invitó a entrenar juntos.',
    'What is true now?|The writer still trains every week.|The writer trains every day.|The writer stopped in March.|«I have not missed a single week».',
  ]),
  passage('library', 'B1', 'The library of things', 'Our town has a library where you do not borrow books but things: drills, tents, sewing machines. You pay a small fee per year and can keep each item for a week. The idea is that most people use a drill only a few minutes in their whole life, so it makes little sense for every house to own one.', [
    'What can you borrow there?|Tools and equipment.|Only books.|Cars.|«not … books but things».',
    'How long can you keep an item?|For seven days.|For a year.|As long as you like.|«keep each item for a week».',
    'Why was it created?|Many things are rarely used.|Books are too expensive.|To sell second-hand items.|El ejemplo del taladro que se usa pocos minutos.',
  ]),
  passage('remote', 'B1', 'Working from the kitchen', 'When I started working from home, I thought I would save two hours a day. I did save them, but I also started answering emails at ten at night. Now I have a rule: the laptop stays closed after seven, even if something seems urgent. Very little really is.', [
    'What did the writer expect?|To gain time.|To earn more money.|To work less hours per contract.|«I would save two hours a day».',
    'What went wrong?|Work spread into the evenings.|The internet failed.|The commute got longer.|Contestaba correos a las diez de la noche.',
    'What does «Very little really is» mean?|Few things are truly urgent.|The laptop is very small.|The rule rarely works.|Se refiere a «urgent».',
  ]),
  passage('recycling', 'B2', 'The bins that changed nothing', 'When the council introduced colour-coded bins, officials expected recycling rates to double. They barely moved. A later study suggested that residents were not unwilling; they were simply unsure where things belonged and, rather than risk getting it wrong, threw everything into the general bin. Once clear pictures were added to each lid, the rate rose sharply.', [
    'What happened at first?|Recycling hardly increased.|Recycling doubled.|The council removed the bins.|«They barely moved».',
    'Why did people use the general bin?|They were not sure what went where.|They did not care.|The other bins were full.|«they were simply unsure where things belonged».',
    'What solved it?|Pictures on the lids.|Fines.|More bins.|«clear pictures were added».',
  ]),
  passage('memory', 'B2', 'Remembering less, learning more', 'Students often reread their notes until the page looks familiar and take that feeling as proof that they know it. Testing yourself feels far worse, because you keep discovering gaps. Yet it is precisely the effort of pulling an answer out of memory that makes it stick, which explains why an uncomfortable study session may be the more productive one.', [
    'Why is rereading misleading?|Familiarity feels like knowledge.|It takes too long.|Notes are often wrong.|«take that feeling as proof».',
    'What makes information stick?|The effort of recalling it.|Seeing it many times.|Studying comfortably.|«the effort of pulling an answer out of memory».',
    'What is the writer’s conclusion?|A harder session can be better.|Testing should be avoided.|Comfort helps memory.|«the more productive one».',
  ]),
  passage('neighbour', 'B2', 'The neighbour’s key', 'I had been meaning to give a spare key to my neighbour for over a year, but it never seemed urgent. The evening I finally locked myself out, she was away, of course. I spent two hours on the stairs rehearsing what I would say to the locksmith, who, as it turned out, opened the door in forty seconds and charged me for an hour.', [
    'What had the writer put off?|Leaving a spare key with the neighbour.|Calling a locksmith.|Changing the lock.|«had been meaning to give a spare key».',
    'Why could the neighbour not help?|She was not at home.|She had lost the key.|She refused.|«she was away».',
    'What is the tone about the locksmith?|Ironic: he was quick but expensive.|Grateful: he did it for free.|Angry: he broke the door.|Abrió en 40 segundos y cobró una hora.',
  ]),
];
