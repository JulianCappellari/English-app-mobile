// Ejercicios con el formato de Use of English (B2 First, partes 1 a 4) sobre los temas del curso.
// Material propio de práctica: no son preguntas de exámenes de Cambridge.

/** tema|oración con ___|correcta|distractor|distractor|distractor|por qué */
export const CHOICE = `
v-pairs1|She ___ a lot of money working as a designer.|earns|wins|gains|takes|earn = ganar plata trabajando; win = ganar un premio o un juego.
v-pairs1|I first ___ my husband at a friend's wedding, and we started talking.|met|knew|introduced|presented|meet = conocer a alguien por primera vez; know = ya conocerlo.
v-pairs1|We've been ___ for the bus for half an hour.|waiting|hoping|expecting|attending|wait for = esperar; hope for = tener la esperanza.
v-pairs1|He was ___ a blue suit and a very old tie.|wearing|carrying|dressing|using|wear = llevar puesto; carry = llevar en la mano o encima.
v-pairs1|Your sister ___ really tired today.|looks|looks like|watches|sees|look + adjetivo; look like + sustantivo.
v-pairs2|If we don't run, we'll ___ the train.|miss|lose|let|drop|miss = perder un transporte; lose = perder una cosa o un partido.
v-pairs2|Could you ___ me your charger for a minute?|lend|borrow|ask|owe|lend = prestar; borrow = pedir prestado.
v-pairs2|Don't forget to ___ your swimsuit when you come to our house.|bring|take|carry|fetch|bring = traer hacia donde está quien habla.
v-pairs2|He ___ me that he had already paid.|told|said|spoke|explained|tell + persona; say no lleva persona sin "to".
v-pairs2|I was ___ to the radio when I heard the news.|listening|hearing|attending|watching|listen to = prestar atención; hear = oír.
v-shop|These shoes are the right size, but they don't ___ me.|suit|fit|match|stay|suit = quedar bien de estilo; fit = entrar de talle.
v-shop|Keep the ___ in case you want to change it.|receipt|recipe|reception|offer|receipt = comprobante; recipe = receta de cocina.
v-shop|You can ___ the jeans in the changing rooms.|try on|try out|put off|wear out|try on = probarse ropa.
v-house|Whose turn is it to ___ the bed?|make|do|set|put|Se dice make the bed, nunca do the bed.
v-house|Can you ___ the table? Dinner is nearly ready.|lay|make|do|load|lay the table = poner la mesa.
v-phrasal|We've ___ of coffee, so I'll buy some.|run out|run off|gone off|given up|run out of = quedarse sin algo.
v-phrasal|My alarm didn't ___ this morning.|go off|go out|set off|turn off|go off = sonar una alarma.
v-phrasal|I'll ___ you up at the airport.|pick|take|get|bring|pick someone up = pasar a buscar.
v-phrasal|She decided to ___ eating meat.|give up|give in|put out|break up|give up + -ing = dejar de hacer algo.
v-phrasal|Can you ___ this form, please?|fill in|fill up|find out|work out|fill in a form = completar un formulario.
g10a|The ball rolled ___ the road and stopped on the other side.|across|through|among|inside|across = de un lado al otro de una superficie.
g10a|We drove ___ a long dark tunnel.|through|across|among|on|through = por dentro de algo.
v-life|My uncle is going to ___ when he is sixty-five.|retire|resign|retreat|remove|retire = jubilarse.
v-life|She got ___ to a man she met at university.|married|marry|wedding|marriage|get married to someone.
v-school|He's very good ___ solving problems.|at|in|on|with|good at + sustantivo o -ing.
u2|___ it was raining, we went for a walk.|Although|However|Despite|So|Although une dos ideas; despite no va seguido de sujeto y verbo.
u7|You ___ pay: the museum is free on Sundays.|don't have to|mustn't|can't|shouldn't|don't have to = no hace falta; mustn't = está prohibido.
u7|I really enjoy ___ in the sea.|swimming|to swim|swim|swam|enjoy + -ing.
u4|There isn't ___ bread left.|any|some|no|none|any en negativas.
g9c|Shakespeare ___ many plays.|wrote|has written|has been writing|was written|Murió: va Past Simple.
g12b|She asked me if I ___ help her.|could|must to|can to|did|En estilo indirecto can pasa a could.
u5|This test is ___ harder than the last one.|much|very|more|too|Un comparativo se refuerza con much o far.
`;

/** tema|oración con ___|respuesta/otra|por qué */
export const CLOZE = `
g9b|I have known him ___ we were children.|since|since + comienzo.
g9b|They have been married ___ more than twenty years.|for|for + período.
g12c|___ wrote this song?|Who|Pregunta por el sujeto: sin auxiliar.
u3|That's the woman ___ son plays in my team.|whose|whose = posesión.
u3|This is the café ___ we first met.|where|where = lugar.
u5|My room isn't as big ___ yours.|as|not as … as.
u5|She is not old ___ to drive.|enough|enough va después del adjetivo.
u5|There is too ___ noise in here.|much|too much + incontable.
u7|You should leave early to avoid ___ stuck in traffic.|getting/being|avoid + -ing.
u7|He is interested ___ learning Italian.|in|interested in + -ing.
u8|I won't go ___ you come with me.|unless/until|unless = si no; until = hasta que.
u8|If it ___ tomorrow, we will stay at home.|rains|Después de if va presente, no will.
g9a|If I ___ you, I would accept the job.|were|If I were you: consejo.
g10c|The telephone ___ invented in the nineteenth century.|was|Pasiva: was + participio.
g10c|This film was directed ___ a woman from Mexico.|by|by + agente.
g11a|I didn't ___ to like vegetables, but now I love them.|use|Después de didn't va use, sin d.
g11c|"I've never been to Rome." "Neither ___ I."|have|Neither + el auxiliar de la frase.
g11c|"She loves jazz." "So ___ I."|do|So + do cuando la frase está en presente simple.
g12a|By the time we arrived, the film ___ already started.|had|Past Perfect: antes de otro hecho pasado.
u4|Have you finished your homework ___?|yet|yet en preguntas y negativas, al final.
u4|I have ___ finished it. I did it a minute ago.|just/already|Just destaca que lo terminó recién. Already también puede indicar que ya lo terminó.
u2|I was tired, ___ I went to bed early.|so|so = consecuencia.
u1|Who ___ this bag belong to?|does|belong es verbo de estado: presente simple.
v-phrasal|I'm looking forward ___ seeing you.|to|look forward to + -ing.
v-phrasal|Do you get on well ___ your neighbours?|with|get on with = llevarse con.
v-phrasal|We ran out ___ time.|of|run out of.
v-life|I ___ born in a small village.|was|be born va en pasivo.
u6|___ I open the window for you?|Shall|Shall I…? para ofrecer.
g10b|The music is too loud. Please turn ___ down.|it|Con pronombre va en el medio.
v-pairs1|He looks ___ his father.|like|look like + sustantivo.
u7|I went to the shop ___ buy some bread.|to|Propósito: to + verbo.
g12b|She ___ me that she was leaving.|told|tell + persona.
`;

/** tema|oración con ___|PALABRA BASE|respuesta|por qué */
export const FORMATION = `
v-life|Their ___ lasted over fifty years.|MARRY|marriage|marry (verbo) → marriage (sustantivo).
v-life|My grandfather enjoyed his ___.|RETIRE|retirement|-ment forma sustantivos.
v-life|The number of ___ has fallen this year.|BORN|births|born → birth, en plural.
v-life|He had a very happy ___.|CHILD|childhood|-hood: etapa de la vida.
v-school|She is a brilliant ___.|SCIENCE|scientist|science → scientist.
v-school|He wants to study ___.|CHEMIST|chemistry|chemist (persona) → chemistry (materia).
v-school|The dictionary is very ___ for my homework.|USE|useful|-ful = que sirve.
v-school|The lesson was so ___ that I almost fell asleep.|BORE|boring|-ing describe lo que causa la sensación.
v-school|I'm ___ in history.|INTEREST|interested|-ed describe lo que uno siente.
v-shop|Ask the shop ___ for another size.|ASSIST|assistant|-ant: la persona que hace algo.
v-shop|This sofa is really ___.|COMFORT|comfortable|-able forma adjetivos.
v-shop|We had to make a difficult ___.|CHOOSE|choice|choose → choice.
v-shop|Can I make a ___ by card?|PAY|payment|pay → payment.
v-city|The ___ of the cathedral took a hundred years.|BUILD|building|Building viene de build y puede referirse al proceso de construir.
v-city|The city is famous for its ___.|BEAUTIFUL|beauty|beautiful → beauty.
v-city|Thousands of ___ come every summer.|VISIT|visitors|visit → visitor, en plural.
v-city|The old town is ___ at night.|DANGER|dangerous|danger → dangerous.
v-animals|Some spiders are completely ___.|HARM|harmless|-less = sin.
v-animals|Many species are in danger of ___.|EXTINCT|extinction|extinct → extinction.
u5|What is the ___ of this bridge?|LONG|length|long → length.
u5|What is the ___ of that mountain?|HIGH|height|high → height.
u7|You need ___ to learn a language.|PATIENT|patience|patient → patience.
u8|Can you give me some ___?|ADVISE|advice|advise (verbo, con s) → advice (sustantivo, con c).
g9b|Our ___ started at school.|FRIEND|friendship|-ship: relación.
g11b|There is a ___ that it will snow.|POSSIBLE|possibility|possible → possibility.
g10c|The ___ of the telephone changed the world.|INVENT|invention|invent → invention.
u2|___, I missed the last bus.|FORTUNATE|Unfortunately|Hace falta negativo y adverbio: un- + -ly.
`;

/** tema|oración original|PALABRA CLAVE|antes|primera mitad|segunda mitad|después. Alternativas con "/". */
export const TRANSFORM = `
g10c|Someone stole my bike last night.|WAS|My bike|was|stolen|last night.
g10c|Shakespeare wrote this play.|BY|This play was|written|by Shakespeare|.
g10c|They are building a new stadium.|BEING|A new stadium|is being|built|.
g9b|I started living here five years ago.|FOR|I|have lived here/have been living here|for|five years.
g9b|The last time I saw Ana was in May.|SINCE|I|have not seen Ana|since|May.
g9c|This is my first visit to Japan.|NEVER|I|have never|been to Japan/visited Japan|before.
u7|It isn't necessary for you to wash the car.|HAVE|You|do not have|to wash|the car.
u7|It's forbidden to smoke here.|MUST|You|must not|smoke|here.
u7|Learning to drive was difficult for me.|FOUND|I|found it|difficult to learn|to drive.
u5|This house is cheaper than that one.|AS|This house|is not as/is not so|expensive as|that one.
u5|I'm too young to vote.|ENOUGH|I'm|not old|enough|to vote.
u5|No other film I've seen is as good as this one.|BEST|This is the|best film|I have ever|seen.
g12b|"I'll call you tomorrow," Ana said to me.|TOLD|Ana|told me|she would call|me the next day.
g12b|"I can't come to the party," he said.|COULD|He said that he|could not|come|to the party.
g12b|"I have lost my keys," she said.|HAD|She said that she|had lost|her|keys.
g9a|I don't have a car, so I can't take you.|WOULD|If I had a car,|I would|take|you.
g9a|My advice is to see a dentist.|WERE|If I|were you,|I would|see a dentist.
u8|If you don't hurry, you'll be late.|UNLESS|You'll be late|unless|you hurry|.
u8|It's a good idea for you to rest.|SHOULD|I think|you should|rest/have a rest|.
g11a|I played tennis a lot as a child, but not now.|USED|I|used to|play|a lot of tennis as a child.
g11b|Perhaps we will go to the beach.|MIGHT|We|might|go|to the beach.
g11c|A: "I don't like horror films." B: "I don't like them either."|NEITHER|B:|neither|do I|.
g12a|The train left before we got to the station.|HAD|When we got to the station, the train|had|already left/left|.
u4|There isn't any milk in the fridge.|NO|There|is no|milk|in the fridge.
u4|I finished the report a moment ago.|JUST|I|have just|finished|the report.
u3|I've arranged to see the doctor on Friday.|AM|I|am seeing/am meeting|the doctor|on Friday.
u3|I met a man. His daughter is a pilot.|WHOSE|I met a man|whose daughter|is|a pilot.
u2|It was cold, but we went swimming.|ALTHOUGH|We went swimming|although|it was|cold.
g10b|Please switch the lights off.|THEM|The lights are on. Please|switch them|off|.
v-phrasal|He stopped smoking last year.|UP|He|gave up|smoking|last year.
v-phrasal|There's no more petrol in the car.|RUN|We have|run out|of petrol|.
v-pairs2|Can I borrow your pen?|LEND|Can you|lend me|your pen|?
`;
