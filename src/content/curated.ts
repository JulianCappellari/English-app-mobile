import { SITUATIONS } from './situations';
import { SYLLABUS_EXTRA } from './syllabus-extra';
// Oraciones escritas a mano para los matices que un generador no cubre.
// Formato: inglés [~ otra forma válida] | español [| otra traducción válida]
export const CURATED: Record<string, string> = {
  u1: `
I don't understand the question. | No entiendo la pregunta.
Who lives in that house? | ¿Quién vive en esa casa?
The train leaves at eight o'clock. | El tren sale a las ocho. | El tren sale a las ocho en punto.
I'm staying with my aunt this month. | Me estoy quedando con mi tía este mes. | Estoy parando en lo de mi tía este mes.
Do you need any help? | ¿Necesitás ayuda? | ¿Necesitás alguna ayuda?
He's always late for class. | Él siempre llega tarde a clase.
What are you looking at? | ¿Qué estás mirando?
Water boils at a hundred degrees. | El agua hierve a cien grados.
Can you tell me what time it is? | ¿Podés decirme qué hora es? | ¿Me decís qué hora es?`,
  u2: `
I was tired, so I went to bed early. | Estaba cansado, así que me acosté temprano.
We didn't go out because it was raining. | No salimos porque estaba lloviendo.
Although it was cold, we swam in the lake. | Aunque hacía frío, nadamos en el lago.
I studied a lot. However, the exam was very difficult. | Estudié mucho. Sin embargo, el examen fue muy difícil.
While I was walking home, I saw an old friend. | Mientras caminaba a casa, vi a un viejo amigo. | Mientras volvía caminando a casa, vi a un viejo amigo.
She called me, but I didn't hear the phone. | Ella me llamó, pero no escuché el teléfono.
What were you doing at ten last night? | ¿Qué estabas haciendo anoche a las diez?`,
  u3: `
Look at those clouds! It's going to rain. | ¡Mirá esas nubes! Va a llover.
I'm meeting the dentist at five on Monday. | Veo al dentista el lunes a las cinco. | Me junto con el dentista el lunes a las cinco.
That's the girl whose brother plays with us. | Esa es la chica cuyo hermano juega con nosotros.
The film we saw last night was great. | La película que vimos anoche fue genial. | La película que vimos anoche estuvo buenísima.
He's the kind of person who never gives up. | Él es el tipo de persona que nunca se rinde.
Where are you going to stay in Madrid? | ¿Dónde vas a quedarte en Madrid? | ¿Dónde te vas a quedar en Madrid?`,
  u4: `
She has gone to the supermarket. | Ella se fue al supermercado. | Ella ha ido al supermercado.
I've been to the supermarket, so the fridge is full. | Fui al supermercado, así que la heladera está llena.
Is there any milk in the fridge? | ¿Hay leche en la heladera? | ¿Hay algo de leche en la heladera?
Would you like some coffee? | ¿Querés un poco de café? | ¿Querés café? | ¿Te gustaría un café?
I have no money. ~ I don't have any money. | No tengo plata. | No tengo nada de plata.
Nobody has called yet. | Todavía no llamó nadie. | Nadie ha llamado todavía.
Have you seen my keys anywhere? | ¿Viste mis llaves en algún lado?
I've just had something to eat. | Acabo de comer algo. | Recién comí algo.`,
  u5: `
My new job is much better than the old one. | Mi trabajo nuevo es mucho mejor que el anterior. | Mi nuevo trabajo es mucho mejor que el viejo.
This is the worst film I have ever seen. | Esta es la peor película que vi en mi vida. | Esta es la peor película que he visto.
Today is hotter than yesterday. | Hoy hace más calor que ayer.
There isn't enough time. | No hay suficiente tiempo. | No hay tiempo suficiente.
You're not old enough to drive. | No tenés edad suficiente para manejar. | No sos lo suficientemente grande para manejar.
The station is further than I thought. | La estación está más lejos de lo que pensaba.`,
  u6: `
Wait, I'll help you with those bags. | Esperá, te ayudo con esas bolsas. | Esperá, te voy a ayudar con esas bolsas.
Don't worry, I won't tell anyone. | No te preocupes, no se lo voy a contar a nadie. | No te preocupes, no le diré a nadie.
I think our team will win. | Creo que nuestro equipo va a ganar. | Creo que nuestro equipo ganará.
Shall we order a pizza? | ¿Pedimos una pizza?
The phone is ringing. I'll answer it. | Está sonando el teléfono. Atiendo yo. | El teléfono está sonando. Yo atiendo.
I'll pay you back on Friday, I promise. | Te devuelvo la plata el viernes, te lo prometo.`,
  u7: `
I went out to buy some bread. | Salí a comprar pan. | Salí para comprar pan.
He is very good at swimming. | Él es muy bueno nadando.
She left without saying goodbye. | Ella se fue sin despedirse. | Ella se fue sin decir chau.
Would you like to dance? | ¿Querés bailar? | ¿Te gustaría bailar?
Do you mind opening the window? | ¿Te molesta abrir la ventana?
You mustn't use your phone during the exam. | No podés usar el celular durante el examen. | No debés usar el celular durante el examen.
You don't have to come if you don't want to. | No hace falta que vengas si no querés. | No tenés que venir si no querés.`,
  u8: `
I don't think you should buy that car. | No creo que debas comprar ese auto.
If you don't hurry, you'll miss the bus. | Si no te apurás, vas a perder el colectivo. | Si no te apurás, perderás el colectivo.
She won't pass unless she studies. | Ella no va a aprobar a menos que estudie. | No aprobará a menos que estudie.
That umbrella isn't yours, it's mine. | Ese paraguas no es tuyo, es mío.
Our house is smaller than theirs. | Nuestra casa es más chica que la de ellos.
The dog hurt its leg. | El perro se lastimó la pata.`,
  g9a: `
If I were you, I wouldn't say anything. | Yo que vos, no diría nada. | Si yo fuera vos, no diría nada.
What would you do if you won the lottery? | ¿Qué harías si ganaras la lotería?
If I didn't have to work, I'd help you. | Si no tuviera que trabajar, te ayudaría.
If we had a bigger house, we could have a dog. | Si tuviéramos una casa más grande, podríamos tener un perro.`,
  g9b: `
How long have you been married? | ¿Cuánto hace que estás casado? | ¿Hace cuánto que estás casado?
I haven't seen him since I was a child. | No lo veo desde que era chico. | No lo he visto desde que era chico.
We've been friends for ages. | Somos amigos desde hace muchísimo. | Hace muchísimo que somos amigos.`,
  g9c: `
My grandfather worked on a farm all his life. | Mi abuelo trabajó en una granja toda su vida.
They have been married since 1983. | Están casados desde 1983.
I lived in London for a year, but then I came back. | Viví en Londres un año, pero después volví.
Have you ever met a famous person? | ¿Conociste alguna vez a una persona famosa? | ¿Alguna vez conociste a alguien famoso?`,
  g10a: `
Come in and sit down. | Pasá y sentate. | Entrá y sentate.
Can you give me that book back? | ¿Me podés devolver ese libro?
The cat jumped over the wall and ran away. | El gato saltó la pared y se escapó. | El gato saltó por encima del muro y salió corriendo.
Go out of the building and turn left. | Salí del edificio y doblá a la izquierda.`,
  g10b: `
I'm looking for my glasses. I can't find them. | Estoy buscando mis anteojos. No los encuentro.
Who looks after your dog? | ¿Quién cuida a tu perro?
I get on very well with my boss. | Me llevo muy bien con mi jefe.
I woke up at six, but I didn't get up until seven. | Me desperté a las seis, pero no me levanté hasta las siete.`,
  g10c: `
My car was stolen last night. | Anoche me robaron el auto. | Mi auto fue robado anoche.
When was the telephone invented? | ¿Cuándo se inventó el teléfono? | ¿Cuándo fue inventado el teléfono?
This novel was written by a woman. | Esta novela fue escrita por una mujer. | Esta novela la escribió una mujer.
English is spoken all over the world. | El inglés se habla en todo el mundo.
Stamps weren't invented until 1840. | Las estampillas no se inventaron hasta 1840.`,
  g11a: `
I didn't use to like vegetables. | Antes no me gustaban las verduras.
Did you use to have long hair? | ¿Antes tenías el pelo largo?
I usually cook at night. | Normalmente cocino de noche. | Suelo cocinar de noche.
There used to be a cinema here. | Antes había un cine acá.`,
  g11b: `
It might snow tonight. | Quizás nieve esta noche. | Puede que nieve esta noche.
I'm not sure. I may go with them. | No estoy seguro. Puede que vaya con ellos.
We might not have enough money. | Quizás no tengamos suficiente plata.`,
  g11c: `
My sister can speak French. So can I. | Mi hermana sabe hablar francés. Yo también.
I'm not hungry. Neither am I. ~ I'm not hungry. Nor am I. | No tengo hambre. Yo tampoco.`,
  g12a: `
When I woke up, the garden was white. It had snowed during the night. | Cuando me desperté, el jardín estaba blanco. Había nevado durante la noche.
I couldn't get in because I'd lost my keys. | No pude entrar porque había perdido las llaves.
The film had already started when we arrived. | La película ya había empezado cuando llegamos.
I'd never seen the sea before that summer. | Nunca había visto el mar antes de ese verano.`,
  g12b: `
He said he had forgotten my birthday. | Él dijo que se había olvidado de mi cumpleaños.
She told me she couldn't come to the party. | Ella me dijo que no podía venir a la fiesta.
They said they would call us later. | Dijeron que nos llamarían más tarde.
I told him that I didn't like his idea. | Le dije que no me gustaba su idea.`,
  g12c: `
What music do you like? | ¿Qué música te gusta?
What happened last night? | ¿Qué pasó anoche?
How many people came to the party? | ¿Cuántas personas vinieron a la fiesta?
Which team won the final? | ¿Qué equipo ganó la final?
Who did you talk to? | ¿Con quién hablaste?`,
  'v-house': `
It's your turn to take out the rubbish. | Te toca sacar la basura.
Can you load the dishwasher after dinner? | ¿Podés cargar el lavavajillas después de cenar?
I hate doing the ironing. | Odio planchar.
Don't forget to make your bed. | No te olvides de hacer la cama. | No te olvides de tender la cama.
He dusts the furniture once a week. | Él le saca el polvo a los muebles una vez por semana.
Let's unload the dishwasher together. | Descarguemos juntos el lavavajillas. | Vaciemos juntos el lavavajillas.
Who is going to clear the table? | ¿Quién va a levantar la mesa?`,
  'v-shop': `
Where are the changing rooms? | ¿Dónde están los probadores?
Can I try these trousers on? | ¿Puedo probarme estos pantalones?
That colour really suits you. | Ese color te queda muy bien.
These shoes don't fit me. | Estos zapatos no me entran. | Estos zapatos no me quedan.
Keep the receipt in case you want a refund. | Guardá el ticket por si querés un reembolso. | Guardá el ticket por si querés que te devuelvan la plata.
There was a long queue at the checkout. | Había una cola larga en la caja. | Había mucha fila en la caja.
I got a real bargain in the sales. | Conseguí una verdadera ganga en las rebajas.
The shop assistant put it back on the shelf. | El vendedor lo volvió a poner en el estante.
Do you need a basket or a trolley? | ¿Necesitás una canasta o un carrito?`,
  'v-city': `
The cathedral is opposite the town hall. | La catedral está enfrente de la municipalidad.
We walked around the old city walls. | Caminamos alrededor de las murallas de la ciudad vieja. | Recorrimos las antiguas murallas.
There is a statue in the middle of the square. | Hay una estatua en el medio de la plaza.
I borrowed this book from the library. | Saqué este libro de la biblioteca.
The castle is on top of the hill. | El castillo está en la cima de la colina.
You can take a boat along the canal. | Podés tomar un bote por el canal.
The ruins are near the harbour. | Las ruinas están cerca del puerto.`,
  'v-pairs1': `
She's wearing a red dress. | Ella tiene puesto un vestido rojo. | Ella lleva un vestido rojo.
He's carrying a heavy suitcase. | Él está llevando una valija pesada. | Él lleva una valija pesada.
How much do you earn a month? | ¿Cuánto ganás por mes?
I hope you win the match. | Espero que ganes el partido.
I met my wife at university. | Conocí a mi esposa en la universidad. | Conocí a mi mujer en la facultad.
I've known him for years. | Lo conozco desde hace años. | Hace años que lo conozco.
We're waiting for the bus. | Estamos esperando el colectivo.
You look tired today. | Hoy parecés cansado. | Hoy se te ve cansado.
She looks like her mother. | Ella se parece a su madre. | Ella se parece a la madre.
Look at this photo. | Mirá esta foto.`,
  'v-pairs2': `
I missed the last train. | Perdí el último tren.
I've lost my wallet. | Perdí mi billetera.
I really miss my family. | Extraño mucho a mi familia.
Can you lend me your pen? | ¿Me prestás tu lapicera?
Can I borrow your car this weekend? | ¿Me prestás tu auto este fin de semana?
Bring your swimsuit when you come. | Traé tu malla cuando vengas.
Take an umbrella with you. | Llevate un paraguas.
I couldn't hear you because of the noise. | No te podía escuchar por el ruido. | No pude oírte por el ruido.
He told me a very funny story. | Él me contó una historia muy graciosa.
I looked for it everywhere, but I couldn't find it. | Lo busqué por todos lados, pero no lo encontré.`,
  'v-phrasal': `
My alarm didn't go off this morning. | Mi alarma no sonó esta mañana. | Esta mañana no me sonó el despertador.
We set off very early to avoid the traffic. | Salimos muy temprano para evitar el tráfico.
You should give up smoking. | Deberías dejar de fumar.
I'm looking forward to seeing you. | Tengo muchas ganas de verte.
We've run out of milk. | Nos quedamos sin leche.
I need to find out what time it opens. | Necesito averiguar a qué hora abre.
Can you pick me up from the station? | ¿Me podés pasar a buscar por la estación? | ¿Podés buscarme en la estación?
She broke up with her boyfriend. | Ella cortó con su novio.
I'll drop you off at school. | Te dejo en el colegio.
The match is over. | El partido terminó.
Don't worry, it will all work out. | No te preocupes, todo va a salir bien.
Get off the bus at the next stop. | Bajate del colectivo en la próxima parada.`,
  'v-animals': `
A spider isn't an insect. | Una araña no es un insecto.
I was stung by a wasp. | Me picó una avispa.
The dog tried to bite the postman. | El perro intentó morder al cartero.
There are three mice in the kitchen. | Hay tres ratones en la cocina.
We saw some sheep and two deer. | Vimos unas ovejas y dos ciervos.
Sharks are more dangerous than dolphins. | Los tiburones son más peligrosos que los delfines.
A jellyfish stung me at the beach. | Una medusa me picó en la playa.
Bats sleep during the day. | Los murciélagos duermen durante el día.
The bees are flying around the flowers. | Las abejas están volando alrededor de las flores.`,
  'v-school': `
Maths is my favourite subject. | Matemática es mi materia preferida. | Matemática es mi materia favorita.
Chemistry was very hard for me. | Química fue muy difícil para mí. | Química me costó mucho.
We have PE on Wednesdays. | Tenemos educación física los miércoles.
I'm quite good at drawing. | Soy bastante bueno dibujando.
Did you do biology at school? | ¿Estudiaste biología en el colegio?`,
  'v-life': `
I was born in a small town. | Nací en un pueblo chico. | Nací en un pueblo pequeño.
They fell in love at university. | Se enamoraron en la universidad. | Se enamoraron en la facultad.
My cousin is married to a doctor. | Mi primo está casado con una médica. | Mi prima está casada con un médico.
He married his best friend. | Él se casó con su mejor amiga. | Él se casó con su mejor amigo.
My father is going to retire next year. | Mi papá se va a jubilar el año que viene.
When did you leave school? | ¿Cuándo terminaste el colegio? | ¿Cuándo dejaste la escuela?
Her parents got divorced when she was ten. | Sus padres se divorciaron cuando ella tenía diez.
She got a job when she finished university. | Ella consiguió trabajo cuando terminó la universidad.`,
};

for (const [topic, lines] of Object.entries(SYLLABUS_EXTRA)) CURATED[topic] = `${CURATED[topic] ?? ''}
${lines.trim()}`;

// Textos cortos para practicar juntas varias estructuras. Tema, inglés, español y variantes opcionales.
export const TEXTS: [string, string, string, ...string[]][] = [
  ['u1', "My name is Sara and I live near the harbour. I usually walk to work, but this week I'm taking the bus because my foot hurts.", 'Me llamo Sara y vivo cerca del puerto. Normalmente voy caminando al trabajo, pero esta semana estoy tomando el colectivo porque me duele el pie.'],
  ['u2', 'Last night I was making dinner when the lights went out. I couldn\'t see anything, so I called my neighbour. She came with a torch and we ate together.', 'Anoche estaba preparando la cena cuando se cortó la luz. No podía ver nada, así que llamé a mi vecina. Ella vino con una linterna y comimos juntos.'],
  ['u3', "On Saturday we're having a party for my brother, who is going to live in Spain. He doesn't know anything about it. It's going to be a big surprise.", 'El sábado hacemos una fiesta para mi hermano, que se va a vivir a España. Él no sabe nada. Va a ser una gran sorpresa.'],
  ['u4', "I've never been to Japan, but my sister has just come back. She has brought some presents and she has already shown me all her photos.", 'Nunca estuve en Japón, pero mi hermana acaba de volver. Trajo algunos regalos y ya me mostró todas sus fotos.'],
  ['u7', "I want to improve my English, so I've decided to practise every day. I don't have to study for hours, but I mustn't give up.", 'Quiero mejorar mi inglés, así que decidí practicar todos los días. No hace falta que estudie durante horas, pero no debo rendirme.'],
  ['g9a', 'If I had a free year, I would travel around the world. I would visit old cities and learn to cook new dishes. I might not come back!', 'Si tuviera un año libre, viajaría por el mundo. Visitaría ciudades antiguas y aprendería a cocinar platos nuevos. ¡Quizás no volvería!'],
  ['g10c', 'Our town hall was built in 1890. It was damaged by a fire, but it was repaired a few years later. Today it is visited by thousands of people.', 'Nuestra municipalidad se construyó en 1890. Un incendio la dañó, pero la repararon unos años después. Hoy la visitan miles de personas.'],
  ['g11a', "When I was a child, I used to spend the summer on my uncle's farm. I used to feed the chickens and ride an old horse. I didn't use to miss the city.", 'Cuando era chico, solía pasar el verano en la granja de mi tío. Les daba de comer a las gallinas y andaba en un caballo viejo. No extrañaba la ciudad.'],
  ['g12a', 'When we got to the cinema, the film had already started. We had spent too much time looking for a place to park.', 'Cuando llegamos al cine, la película ya había empezado. Habíamos perdido demasiado tiempo buscando dónde estacionar.'],
  ['v-shop', "I went to the sales to look for a jacket. I tried on three, but none of them fitted me. In the end I bought a bag. It was a bargain.", 'Fui a las rebajas a buscar una campera. Me probé tres, pero ninguna me entraba. Al final compré un bolso. Fue una ganga.'],
  ['v-house', "In my house everybody helps. My father does the washing-up, my mother does the ironing and I take out the rubbish. Nobody likes making the beds.", 'En mi casa todos ayudan. Mi papá lava los platos, mi mamá plancha y yo saco la basura. A nadie le gusta hacer las camas.'],
  ['v-life', 'My grandmother was born in 1945. She left school at fifteen and got a job in a shop. She met my grandfather there, and they got married two years later.', 'Mi abuela nació en 1945. Dejó la escuela a los quince y consiguió trabajo en una tienda. Ahí conoció a mi abuelo y se casaron dos años después.'],
  ['u5', 'This room is bigger than the kitchen, but it is not warm enough. There are too many chairs, so let us take two out.', 'Esta habitación es más grande que la cocina, pero no está lo bastante calentita. Hay demasiadas sillas, así que saquemos dos.', 'Esta habitación es más grande que la cocina, pero no está lo suficientemente cálida. Hay demasiadas sillas, así que saquemos dos.'],
  ['u6', "The phone is ringing. I'll answer it. Shall we go to the cinema later? I think Tom will come with us.", 'Está sonando el teléfono. Atiendo yo. ¿Vamos al cine más tarde? Creo que Tom va a venir con nosotros.'],
  ['u8', "You should take an umbrella. If it rains, you'll need it. You can borrow mine, but don't forget to bring it back.", 'Deberías llevarte un paraguas. Si llueve, lo vas a necesitar. Te presto el mío, pero no te olvides de devolverlo.'],
  ['g9b', "We've lived here for three years. We've known our neighbours since the day we moved. They helped us carry the boxes.", 'Vivimos acá desde hace tres años. Conocemos a nuestros vecinos desde el día que nos mudamos. Nos ayudaron a llevar las cajas.', 'Hace tres años que vivimos acá. Conocemos a nuestros vecinos desde el día que nos mudamos. Nos ayudaron a llevar las cajas.'],
  ['g9c', "Have you ever been to Spain? I went there last summer. I stayed in Madrid for a week, but I've never been to the coast.", '¿Alguna vez fuiste a España? Fui el verano pasado. Me quedé una semana en Madrid, pero nunca fui a la costa.'],
  ['g10a', 'Walk past the library and go across the square. Then turn left and walk towards the bridge. The market is just beyond the bridge.', 'Pasá por delante de la biblioteca y cruzá la plaza. Después doblá a la izquierda y caminá hacia el puente. El mercado está justo después del puente.'],
  ['g10b', 'Please turn down the music. Your brother is studying. When you leave the room, turn it off and close the door.', 'Por favor, bajá la música. Tu hermano está estudiando. Cuando salgas de la habitación, apagala y cerrá la puerta.'],
  ['g11b', 'It might rain this afternoon. We may stay at home, but Tom might go to the gym. He will tell us after lunch.', 'Quizás llueva esta tarde. Puede que nos quedemos en casa, pero Tom quizás vaya al gimnasio. Nos va a avisar después de almorzar.'],
  ['g11c', 'I can swim. So can I, said Ana. I cannot play tennis. Neither can I, said Tom.', 'Sé nadar. Yo también, dijo Ana. No sé jugar al tenis. Yo tampoco, dijo Tom.'],
  ['g12b', 'Ana told me that she was tired. She said that she had worked all day and that she would call me the next morning.', 'Ana me dijo que estaba cansada. Dijo que había trabajado todo el día y que me llamaría a la mañana siguiente.'],
  ['g12c', 'Who found my keys? Ana found them under the table. Where did she put them? She left them next to the door.', '¿Quién encontró mis llaves? Ana las encontró debajo de la mesa. ¿Dónde las puso? Las dejó al lado de la puerta.'],
  ['v-city', 'The town hall is opposite the library. If you walk towards the canal, you will pass a small market. The harbour is close to the market.', 'La municipalidad está enfrente de la biblioteca. Si caminás hacia el canal, vas a pasar por un mercado chico. El puerto queda cerca del mercado.'],
  ['v-pairs1', 'I was waiting for the bus when I saw Tom. He was wearing a blue jacket and carrying a bag. He looked tired.', 'Estaba esperando el colectivo cuando vi a Tom. Tenía puesta una campera azul y llevaba un bolso. Parecía cansado.'],
  ['v-pairs2', 'I lost my wallet and missed the bus. Ana lent me some money for the train. I paid her back the next day.', 'Perdí la billetera y perdí el colectivo. Ana me prestó un poco de plata para el tren. Se la devolví al día siguiente.', 'Perdí mi billetera y no alcancé el colectivo. Ana me prestó algo de plata para el tren. Se la devolví al día siguiente.'],
  ['v-phrasal', 'We ran out of milk this morning. I went to the shop. When I got back, Tom was looking after our little brother.', 'Nos quedamos sin leche esta mañana. Fui al negocio. Cuando volví, Tom estaba cuidando a nuestro hermano menor.'],
  ['v-animals', 'We saw sheep and deer near the lake. On our way home, a fox crossed the road. We stopped and waited for it to pass.', 'Vimos ovejas y ciervos cerca del lago. De camino a casa, un zorro cruzó la calle. Paramos y esperamos a que pasara.'],
  ['v-school', 'I enjoy maths and physics, but I find chemistry difficult. My sister is good at languages, so she helps me with English.', 'Me gustan matemática y física, pero química me cuesta. Mi hermana es buena para los idiomas, así que me ayuda con inglés.'],
  ['g10c', 'The letters were sent on Monday. The tickets are sold at the museum. The office is closed on Sundays.', 'Las cartas se enviaron el lunes. Las entradas se venden en el museo. La oficina está cerrada los domingos.'],
  ['g10b', 'Put your coat on before you go out. When you get home, take it off and put it away.', 'Ponete el abrigo antes de salir. Cuando llegues a casa, sacátelo y guardalo.'],
  ['g12c', 'Who sent this letter? I did, said Lucy. What did you write? I asked for some help with the project.', '¿Quién mandó esta carta? Yo, dijo Lucy. ¿Qué escribiste? Pedí un poco de ayuda con el proyecto.'],
  ['v-add', 'My new flat is both big and cheap. In addition, it is near the park. I don\'t have a car, and I don\'t need one either.', 'Mi departamento nuevo es tanto grande como barato. Además, está cerca de la plaza. No tengo auto y tampoco lo necesito.'],
  ['v-contrast', 'Although it was raining, we went for a walk. Tom wanted to go home. However, we found a nice café, so we stayed.', 'Aunque estaba lloviendo, salimos a caminar. Tom quería irse a casa. Sin embargo, encontramos un lindo café, así que nos quedamos.'],
  ['v-cause', 'I arrived late because of the traffic. As my phone was broken, I couldn\'t call anyone. The reason is that I dropped it yesterday.', 'Llegué tarde por el tráfico. Como mi teléfono estaba roto, no pude llamar a nadie. La razón es que ayer se me cayó.'],
  ['v-result', 'The film was so boring that we left the cinema. It was early, so we had dinner. That\'s why we got home late.', 'La película era tan aburrida que nos fuimos del cine. Era temprano, así que cenamos. Por eso llegamos tarde a casa.'],
  ['v-story', 'First, we got to the station. Then we bought the tickets. Suddenly, I saw my old teacher. Unfortunately, our train had already left.', 'Primero, llegamos a la estación. Luego compramos los pasajes. De repente, vi a mi viejo profesor. Lamentablemente, nuestro tren ya había salido.'],
  ['v-time', 'While I was cooking, the phone rang. I talked until the soup was cold. Meanwhile, my brother ate all the bread.', 'Mientras cocinaba, sonó el teléfono. Hablé hasta que la sopa se enfrió. Mientras tanto, mi hermano se comió todo el pan.'],
  ['v-purpose', 'I\'m saving money in order to travel. I want to visit some cities, such as London and Paris. I study English so that I can talk to people.', 'Estoy ahorrando plata para viajar. Quiero visitar algunas ciudades, como Londres y París. Estudio inglés para poder hablar con la gente.'],
  ['v-opinion', 'In my opinion, learning languages is very useful. Actually, it is not so difficult. All in all, I think everyone should try.', 'En mi opinión, aprender idiomas es muy útil. En realidad, no es tan difícil. En definitiva, creo que todos deberían intentarlo.'],
  ["v-plurals", "There are two men and three women in the office. Their children are playing in the park. The little ones have cold feet.", "Hay dos hombres y tres mujeres en la oficina. Sus chicos están jugando en la plaza. Los más chiquitos tienen los pies fríos."],
  ["v-modifiers", "My new flat is quite small, but it is very bright. The neighbours are really friendly. I really like living there.", "Mi departamento nuevo es bastante chico, pero es muy luminoso. Los vecinos son realmente amables. Me gusta mucho vivir ahí."],
  ["v-feelings", "I was very tired after work. I was also hungry and thirsty. After dinner I felt much better and I was happy to go to bed.", "Estaba muy cansado después del trabajo. También tenía hambre y sed. Después de cenar me sentí mucho mejor y me alegró irme a la cama."],
  ["v-jobs", "My father is an engineer and my mother is a nurse. She works in a hospital. I would like to be a vet because I love animals.", "Mi papá es ingeniero y mi mamá es enfermera. Ella trabaja en un hospital. Me gustaría ser veterinario porque amo los animales."],
  ["v-study", "I work in an office from nine to five. In the evening I study at university. This week I have to hand in a project and I have two exams.", "Trabajo en una oficina de nueve a cinco. A la noche estudio en la universidad. Esta semana tengo que entregar un proyecto y tengo dos exámenes."],
  ["v-likes", "In my free time I love reading and taking photos. I don't mind cooking, but I hate doing the washing-up. I'm very interested in history.", "En mi tiempo libre me encanta leer y sacar fotos. No me molesta cocinar, pero odio lavar los platos. Me interesa mucho la historia."],
  ["v-habits", "I usually get up at seven. I have breakfast at home and then I walk to work. I sometimes go to the gym, but I never go on Fridays.", "Normalmente me levanto a las siete. Desayuno en casa y después voy caminando al trabajo. A veces voy al gimnasio, pero nunca voy los viernes."],
  ["v-possessive", "This is my brother's room. The bike is my sister's. We all live in my grandparents' house, next to the children's school.", "Este es el cuarto de mi hermano. La bici es de mi hermana. Todos vivimos en la casa de mis abuelos, al lado de la escuela de los chicos."],
  ["v-timeprep", "My course starts in March. I have classes on Tuesdays at six o'clock. At the weekend I study in the morning.", "Mi curso empieza en marzo. Tengo clases los martes a las seis. El fin de semana estudio a la mañana."],
  ["v-placeprep", "I was at home when Ana called. She was in a café near the station. I took a bus to the centre and arrived at the café at five.", "Estaba en casa cuando llamó Ana. Ella estaba en un café cerca de la estación. Tomé un colectivo al centro y llegué al café a las cinco."],
  ["v-where", "My house is between a bakery and a bank, opposite the park. When I open the door, my dog runs out of the house and goes into the garden.", "Mi casa está entre una panadería y un banco, enfrente de la plaza. Cuando abro la puerta, mi perro sale corriendo de la casa y se mete en el jardín."],
  ["v-weather", "In my city summer is very hot and sunny. In autumn it is often windy. Winter is cold, but it almost never snows.", "En mi ciudad el verano es muy caluroso y soleado. En otoño suele haber viento. El invierno es frío, pero casi nunca nieva."],
  ["v-leisure", "At the weekend I usually meet my friends. On Saturdays we go hiking and on Sundays I play the guitar or watch series.", "Los fines de semana suelo juntarme con mis amigos. Los sábados salimos a caminar por la montaña y los domingos toco la guitarra o miro series."],
  ["v-past", "Last summer we went to the mountains. We slept in a tent and swam in a lake. I had never seen so many stars before.", "El verano pasado fuimos a la montaña. Dormimos en una carpa y nadamos en un lago. Nunca antes había visto tantas estrellas."],
  ["v-rooms", "Our house has two floors. Downstairs there is a kitchen and a living room. The bedrooms and the bathroom are upstairs.", "Nuestra casa tiene dos pisos. Abajo hay una cocina y un living. Los dormitorios y el baño están arriba."],
  ["v-furniture", "In my bedroom there is a bed, a desk and a big wardrobe. There are some books on the shelf and a lamp next to the bed.", "En mi dormitorio hay una cama, un escritorio y un ropero grande. Hay algunos libros en el estante y una lámpara al lado de la cama."],
  ["v-food", "For breakfast I usually have toast and coffee. For lunch I have a salad. Tonight we are cooking pasta, but there isn't any cheese.", "En el desayuno suelo comer tostadas y café. En el almuerzo como una ensalada. Esta noche cocinamos pasta, pero no hay queso."],
  ["v-travel", "Next month we are going to Rome by plane. We have already booked a small hotel. We want to go sightseeing and try the local food.", "El mes que viene vamos a Roma en avión. Ya reservamos un hotel chico. Queremos salir a recorrer y probar la comida del lugar."],
  ["v-directions", "Excuse me, how do I get to the museum? Go straight on for two blocks and turn left at the traffic lights. The museum is on your right, opposite the park.", "Disculpe, ¿cómo llego al museo? Siga derecho dos cuadras y doble a la izquierda en el semáforo. El museo está a su derecha, enfrente de la plaza."],
];

// Las situaciones también alimentan las frases sueltas y los textos (las réplicas muy cortas quedan solo en el diálogo).
for (const { id, dialogues } of SITUATIONS) {
  CURATED[id] = dialogues.flatMap((d) => d.lines)
    .filter((line) => line.en[0].split(' ').length >= 4)
    .map((line) => `${line.en.join(' ~ ')} | ${line.es}`).join('\n');
  for (const { lines } of dialogues) {
    const start = lines.slice(0, 4);
    TEXTS.push([id, start.map((line) => line.en[0]).join(' '), start.map((line) => line.es).join(' ')]);
  }
}
