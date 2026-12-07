// Situaciones de la vida real. De acá salen la conversación, la introducción y las frases sueltas de cada una.
// Diálogo: "Título :: contexto :: quién te habla" y una línea por turno: "A:" la otra persona, "Y:" vos.
// "inglés ~ otra forma válida | español"

import { ALTERNATIVES } from './situations-alts';
import { DAILY_DIALOGUES } from './situations-daily';
import { LONDON_DIALOGUES } from './situations-london';
import { MORE_DIALOGUES } from './situations-more';
import { TALK_DIALOGUES } from './situations-talk';

const EXTRA: Record<string, string[]> = { ...LONDON_DIALOGUES, ...DAILY_DIALOGUES, ...TALK_DIALOGUES };

export interface Line { you: boolean; en: string[]; es: string }
export interface Dialogue { title: string; setting: string; other: string; lines: Line[] }
export interface Situation {
  id: string;
  group: 'Viaje a Londres' | 'Situaciones';
  title: string;
  goal: string;
  /** Qué temas del curso se ponen en juego. */
  uses: string[];
  tips: string[];
  avoid: [string, string];
  /** [inglés, español] */
  phrases: [string, string][];
  dialogues: Dialogue[];
}

function dialogue(raw: string): Dialogue {
  const [head, ...rest] = raw.trim().split('\n');
  const [title, setting, other] = head.split('::').map((x) => x.trim());
  const lines = rest.map((line) => {
    const [en, es] = line.slice(2).split('|').map((x) => x.trim());
    const written = en.split('~').map((x) => x.trim());
    const you = line.startsWith('Y:');
    return { you, en: you ? [...new Set([...written, ...(ALTERNATIVES[written[0]] ?? [])])] : written, es };
  });
  return { title, setting, other, lines };
}

const s = (id: string, group: Situation['group'], title: string, goal: string, uses: string[], tips: string[],
  avoid: [string, string], phrases: [string, string][], ...dialogues: string[]): Situation =>
  ({ id, group, title, goal, uses, tips, avoid, phrases, dialogues: [...dialogues, MORE_DIALOGUES[id], ...EXTRA[id]].map(dialogue) });

export const SITUATIONS: Situation[] = [
  s('s-arrival', 'Viaje a Londres', '1 · Arriving in London', 'Registrarte en un hotel, pedir cosas, deletrear tu apellido y ofrecer algo para tomar.',
    ['can / could para pedir', 'Verbo be y presente simple', 'There is / there are'],
    ['Para deletrear, decí letra por letra: S-M-I-T-H.', 'Con "Could I…?" sonás educado sin esfuerzo.'],
    ['I have a reserve.', 'I have a reservation.'],
    [['I have a reservation.', 'Tengo una reserva.'], ['Could you spell that, please?', '¿Podría deletrearlo, por favor?'], ['Can I have the key, please?', '¿Me da la llave, por favor?']],
    `En la recepción :: Llegás al hotel después del vuelo. :: Recepcionista
A: Good evening. Can I help you? | Buenas noches. ¿Puedo ayudarlo?
Y: Good evening. I have a reservation. | Buenas noches. Tengo una reserva.
A: What's your surname, please? | ¿Cuál es su apellido, por favor?
Y: It's Smith. S, M, I, T, H. | Es Smith. S, M, I, T, H.
A: You are in room twelve, on the first floor. | Está en la habitación doce, en el primer piso.
Y: Thank you. What time is breakfast? | Gracias. ¿A qué hora es el desayuno?
A: From seven to ten. Here is your key. | De siete a diez. Acá tiene su llave.
Y: Could you help me with my suitcase, please? ~ Can you help me with my suitcase, please? | ¿Podría ayudarme con la valija, por favor?`,
    `Algo para tomar :: Una persona del hostel te da la bienvenida. :: Anfitriona
A: Welcome! Would you like something to drink? | ¡Bienvenido! ¿Querés algo para tomar?
Y: Yes, please. Could I have a glass of water? ~ Yes, please. Can I have a glass of water? | Sí, por favor. ¿Podría tomar un vaso de agua?
A: Of course. Is this your first time in London? | Claro. ¿Es tu primera vez en Londres?
Y: Yes, it is. I have never been here before. | Sí. Nunca estuve acá antes.
A: How long are you staying? | ¿Cuánto tiempo te quedás?
Y: I'm staying for five nights. | Me quedo cinco noches.
A: Great. Do you need anything else? | Genial. ¿Necesitás algo más?
Y: Is there a supermarket near here? | ¿Hay un supermercado cerca de acá?`),

  s('s-coffee', 'Viaje a Londres', '2 · Coffee to take away', 'Pedir café y comida, preguntar precios, decir la hora y presentar a alguien.',
    ['How much…?', 'some / any', 'La hora', 'This is… para presentar'],
    ['"Para llevar" es to take away.', 'Para presentar a alguien: This is my friend Ana (no "she is").'],
    ['She is my friend Ana, I present you.', 'This is my friend Ana.'],
    [['Can I have a coffee to take away, please?', '¿Me das un café para llevar, por favor?'], ['How much is it?', '¿Cuánto es?'], ['It is a quarter past nine.', 'Son las nueve y cuarto.']],
    `En la cafetería :: Pedís algo antes de salir a recorrer. :: Barista
A: Hi there. What can I get you? | Hola. ¿Qué te preparo?
Y: Can I have a large coffee to take away, please? ~ Could I have a large coffee to take away, please? | ¿Me das un café grande para llevar, por favor?
A: Sure. Would you like anything to eat? | Dale. ¿Querés algo para comer?
Y: Yes, I'd like a cheese sandwich. | Sí, quisiera un sándwich de queso.
A: Anything else? | ¿Algo más?
Y: No, that's all. How much is it? | No, eso es todo. ¿Cuánto es?
A: That's six pounds fifty. | Son seis libras con cincuenta.
Y: Here you are. Keep the change. | Acá tenés. Quedate con el vuelto.`,
    `Un encuentro :: Estás con una amiga y aparece un conocido. :: Tom
A: Hi! Nice to see you again. | ¡Hola! Qué bueno verte de nuevo.
Y: Hi, Tom. This is my friend Ana. | Hola, Tom. Te presento a mi amiga Ana.
A: Nice to meet you, Ana. | Encantado de conocerte, Ana.
Y: Excuse me, what time is it? | Perdón, ¿qué hora es?
A: It's a quarter past nine. | Son las nueve y cuarto.
Y: We have to go. The museum opens at half past nine. | Nos tenemos que ir. El museo abre a las nueve y media.
A: Shall we meet for lunch? | ¿Nos juntamos a almorzar?
Y: Good idea. See you at one o'clock. | Buena idea. Nos vemos a la una.`),

  s('s-clothes', 'Viaje a Londres', '3 · In a clothes shop', 'Comprar ropa y preguntar talles, colores y precios.',
    ['too / enough', 'fit y suit', 'Comparativos', 'this / these'],
    ['Probarse algo: try it on / try them on.', 'La ropa de dos piernas es plural: these trousers.'],
    ['Can I prove this shirt?', 'Can I try this shirt on?'],
    [['I am just looking, thanks.', 'Solo estoy mirando, gracias.'], ['Have you got this in a smaller size?', '¿Lo tiene en un talle más chico?'], ['I will take it.', 'Me lo llevo.']],
    `Buscando una campera :: Entrás a un negocio porque hace frío. :: Vendedora
A: Can I help you? | ¿Puedo ayudarlo?
Y: Yes, I'm looking for a warm jacket. | Sí, estoy buscando una campera abrigada.
A: What size are you? | ¿Qué talle usa?
Y: I'm a medium. Can I try this one on? | Soy talle mediano. ¿Puedo probarme esta?
A: Of course. The changing rooms are over there. | Claro. Los probadores están por allá.
Y: It's too big for me. Have you got a smaller one? | Me queda demasiado grande. ¿Tiene una más chica?
A: Here you are. That colour suits you. | Acá tiene. Ese color le queda bien.
Y: Great, I'll take it. How much is it? | Genial, me la llevo. ¿Cuánto sale?`,
    `Zapatillas en oferta :: Ves unas zapatillas en la vidriera. :: Vendedor
A: Hello. Are you all right there? | Hola. ¿Necesita algo?
Y: How much are these trainers? | ¿Cuánto salen estas zapatillas?
A: They are forty pounds in the sale. | Están a cuarenta libras en la rebaja.
Y: That's cheaper than I thought. | Es más barato de lo que pensaba.
A: What size do you take? | ¿Qué número calza?
Y: I take size forty-two. | Calzo cuarenta y dos.
A: Do you want to try them on? | ¿Quiere probárselas?
Y: Yes, please. They fit very well. | Sí, por favor. Me quedan muy bien.`),

  s('s-lost', 'Viaje a Londres', '4 · Getting lost', 'Pedir indicaciones cuando te perdés y entender cómo orientarte.',
    ['Imperativo: go, turn, take', 'Preposiciones de lugar', 'Preguntas indirectas'],
    ['Repetí lo que entendiste para confirmar: So I turn left?', 'La pregunta indirecta no invierte: Do you know where the station is?'],
    ['Do you know where is the station?', 'Do you know where the station is?'],
    [['Excuse me, I think I am lost.', 'Disculpe, creo que estoy perdido.'], ['Could you say that again, please?', '¿Podría repetirlo, por favor?'], ['Is it far from here?', '¿Queda lejos de acá?']],
    `Perdido cerca del museo :: Se te apagó el mapa del teléfono. :: Transeúnte
A: You look a bit lost. Can I help? | Parece un poco perdido. ¿Lo ayudo?
Y: Yes, please. I'm looking for the British Museum. | Sí, por favor. Estoy buscando el Museo Británico.
A: Go straight on and take the second street on the left. | Siga derecho y tome la segunda calle a la izquierda.
Y: Sorry, could you say that again? | Perdón, ¿podría repetirlo?
A: Second on the left. Then you will see it in front of you. | La segunda a la izquierda. Después lo va a ver de frente.
Y: Is it far from here? | ¿Queda lejos de acá?
A: No, it's about five minutes on foot. | No, son unos cinco minutos a pie.
Y: Thank you very much for your help. | Muchas gracias por su ayuda.`,
    `Buscando la estación :: Tenés que tomar un tren y no sabés para dónde ir. :: Policía
Y: Excuse me, do you know where the station is? | Disculpe, ¿sabe dónde está la estación?
A: Yes. It's behind the shopping centre. | Sí. Está detrás del centro comercial.
Y: How can I get there? | ¿Cómo puedo llegar?
A: Cross the bridge and turn right at the traffic lights. | Cruce el puente y doble a la derecha en el semáforo.
Y: So I turn right after the bridge? | ¿Entonces doblo a la derecha después del puente?
A: That's it. It's next to the post office. | Eso es. Está al lado del correo.
Y: How long does it take to walk? | ¿Cuánto se tarda caminando?
A: About ten minutes. You can't miss it. | Unos diez minutos. No tiene pierde.`),

  s('s-restaurant', 'Viaje a Londres', '5 · At a restaurant', 'Entender el menú y pedir comida y bebida.',
    ['would like', 'some / any', 'Contables e incontables'],
    ['Para pedir: I\'d like… o I\'ll have…', 'starter = entrada · main course = plato principal · dessert = postre.'],
    ['I want a steak.', 'I\'d like a steak, please.'],
    [['A table for two, please.', 'Una mesa para dos, por favor.'], ['What do you recommend?', '¿Qué me recomienda?'], ['Could we have the bill, please?', '¿Nos trae la cuenta, por favor?']],
    `La cena :: Salís a comer con alguien. :: Mozo
A: Good evening. Have you booked? | Buenas noches. ¿Tienen reserva?
Y: No, we haven't. Have you got a table for two? | No. ¿Tiene una mesa para dos?
A: Yes, this way. Here is the menu. | Sí, por acá. Aquí está el menú.
Y: What do you recommend? | ¿Qué nos recomienda?
A: The fish is very good today. | El pescado está muy bueno hoy.
Y: I'll have the soup first and then the fish. | Primero voy a pedir la sopa y después el pescado.
A: And to drink? | ¿Y para tomar?
Y: Could we have a bottle of water, please? ~ Can we have a bottle of water, please? | ¿Nos trae una botella de agua, por favor?`,
    `El postre y la cuenta :: Ya terminaste el plato principal. :: Moza
A: How was everything? | ¿Qué tal estuvo todo?
Y: It was delicious, thank you. | Estuvo delicioso, gracias.
A: Would you like a dessert? | ¿Quieren postre?
Y: Have you got any ice cream? | ¿Tienen helado?
A: Yes, we have chocolate and vanilla. | Sí, tenemos de chocolate y de vainilla.
Y: Chocolate for me, please. | De chocolate para mí, por favor.
A: Anything else? | ¿Algo más?
Y: Just the bill, please. Can I pay by card? | Solo la cuenta, por favor. ¿Puedo pagar con tarjeta?`),

  s('s-home', 'Viaje a Londres', '6 · Going home', 'Llegar al aeropuerto y usar transporte público.',
    ['Present Continuous para planes', 'by + transporte', 'La hora', 'How long…?'],
    ['Horarios fijos van en presente: The train leaves at six.', 'ida: single · ida y vuelta: return.'],
    ['I go to the airport in bus.', 'I\'m going to the airport by bus.'],
    [['A single to the airport, please.', 'Un pasaje de ida al aeropuerto, por favor.'], ['Which platform is it?', '¿De qué andén sale?'], ['Is this the right bus for the airport?', '¿Este colectivo va al aeropuerto?']],
    `En la estación :: Vas camino al aeropuerto. :: Empleado
A: Next, please. | El siguiente, por favor.
Y: A single to the airport, please. | Un pasaje de ida al aeropuerto, por favor.
A: That's twelve pounds. | Son doce libras.
Y: What time does the next train leave? | ¿A qué hora sale el próximo tren?
A: In eight minutes. | En ocho minutos.
Y: Which platform is it? | ¿De qué andén sale?
A: Platform three, on your left. | Andén tres, a su izquierda.
Y: How long does the journey take? | ¿Cuánto dura el viaje?`,
    `En el mostrador de la aerolínea :: Despachás la valija. :: Empleada
A: Can I see your passport, please? | ¿Me permite su pasaporte, por favor?
Y: Here you are. I'm flying to Madrid. | Acá tiene. Vuelo a Madrid.
A: Have you got any luggage? | ¿Tiene equipaje?
Y: Just one suitcase and this small bag. | Solo una valija y este bolso chico.
A: Did you pack it yourself? | ¿La armó usted?
Y: Yes, I packed it this morning. | Sí, la armé esta mañana.
A: Your flight boards at five from gate nine. | Su vuelo embarca a las cinco por la puerta nueve.
Y: Could I have a window seat, please? ~ Can I have a window seat, please? | ¿Me puede dar un asiento en la ventanilla, por favor?`),

  s('s-hotelproblem', 'Situaciones', 'Hotel problems', 'Contar un problema de la habitación y pedir que lo solucionen.',
    ['There is / there isn\'t', 'doesn\'t work', 'Present Perfect', 'could para pedir'],
    ['Algo no anda: The shower doesn\'t work.', 'Empezá suave: I\'m afraid there is a problem.'],
    ['The air conditioning not works.', 'The air conditioning doesn\'t work.'],
    [['I am afraid there is a problem with my room.', 'Lamento decirle que hay un problema con mi habitación.'], ['The shower does not work.', 'La ducha no funciona.'], ['Could I change rooms?', '¿Podría cambiar de habitación?']],
    `La ducha :: Llamás a recepción desde la habitación. :: Recepcionista
A: Reception. How can I help you? | Recepción. ¿En qué puedo ayudarlo?
Y: I'm afraid there is a problem with my room. | Lamento decirle que hay un problema con mi habitación.
A: I'm sorry to hear that. What's the matter? | Lo lamento. ¿Qué pasa?
Y: The shower doesn't work and there isn't any hot water. | La ducha no funciona y no hay agua caliente.
A: I'll send someone up right away. | Ya mismo mando a alguien.
Y: Could you also bring some clean towels? | ¿Podrían traer también toallas limpias?
A: Of course. Anything else? | Claro. ¿Algo más?
Y: No, that's all. Thank you. | No, eso es todo. Gracias.`,
    `El ruido :: No pudiste dormir y bajás a hablar. :: Encargado
A: Good morning. Did you sleep well? | Buen día. ¿Durmió bien?
Y: Not really. My room is very noisy. | La verdad que no. Mi habitación es muy ruidosa.
A: Oh dear. Is it the traffic? | Uy. ¿Es el tráfico?
Y: Yes, and the window doesn't close properly. | Sí, y la ventana no cierra bien.
A: I can offer you a room at the back. | Puedo ofrecerle una habitación al fondo.
Y: That would be great. Is it quieter? | Eso sería genial. ¿Es más tranquila?
A: Much quieter, and it's bigger too. | Mucho más tranquila, y además es más grande.
Y: Perfect. When can I move my things? | Perfecto. ¿Cuándo puedo mudar mis cosas?`),

  s('s-foodproblem', 'Situaciones', 'Restaurant problems', 'Reclamar por un pedido equivocado o un error en la cuenta.',
    ['Past Simple', 'too + adjetivo', 'I think… para suavizar'],
    ['Suavizá el reclamo: I think there is a mistake.', 'Contá lo que pediste en pasado: I ordered the chicken.'],
    ['This is bad, change it.', 'Excuse me, I think there is a mistake.'],
    [['This is not what I ordered.', 'Esto no es lo que pedí.'], ['My soup is cold.', 'Mi sopa está fría.'], ['I think there is a mistake in the bill.', 'Creo que hay un error en la cuenta.']],
    `Plato equivocado :: Te traen algo que no pediste. :: Mozo
A: Here you are. The steak. | Acá tiene. El bife.
Y: Excuse me, this isn't what I ordered. | Disculpe, esto no es lo que pedí.
A: I'm very sorry. What did you order? | Mil disculpas. ¿Qué había pedido?
Y: I ordered the chicken with rice. | Pedí el pollo con arroz.
A: I'll change it immediately. | Se lo cambio enseguida.
Y: And my friend's soup is cold. | Y la sopa de mi amigo está fría.
A: I'll bring a hot one. | Le traigo una caliente.
Y: Thank you. We've been waiting for a long time. | Gracias. Hace mucho que estamos esperando.`,
    `Error en la cuenta :: Revisás el total antes de pagar. :: Moza
A: Here is your bill. | Acá está la cuenta.
Y: I think there is a mistake in the bill. | Creo que hay un error en la cuenta.
A: Really? Let me check. | ¿En serio? Déjeme revisar.
Y: We only had two drinks, not four. | Solo tomamos dos bebidas, no cuatro.
A: You're right. I'm so sorry. | Tiene razón. Lo siento muchísimo.
Y: And we didn't have any dessert. | Y no comimos ningún postre.
A: Here is the correct bill. | Acá está la cuenta correcta.
Y: That's fine now. Can I pay by card? | Ahora está bien. ¿Puedo pagar con tarjeta?`),

  s('s-shoes', 'Situaciones', 'The wrong shoes', 'Devolver o cambiar algo que compraste.',
    ['Past Simple', 'too small / not big enough', 'Present Perfect', 'could / can'],
    ['exchange = cambiar · refund = devolver la plata.', 'Tené a mano el ticket: the receipt.'],
    ['I want to change them for they are small.', 'I\'d like to exchange them because they are too small.'],
    [['I bought these shoes yesterday.', 'Compré estos zapatos ayer.'], ['I would like to exchange them.', 'Quisiera cambiarlos.'], ['Can I have a refund?', '¿Me pueden devolver el dinero?']],
    `Cambio de talle :: Volvés a la zapatería al día siguiente. :: Vendedor
A: Hello. How can I help? | Hola. ¿En qué lo ayudo?
Y: I bought these shoes yesterday, but they are too small. | Compré estos zapatos ayer, pero son demasiado chicos.
A: Have you got the receipt? | ¿Tiene el ticket?
Y: Yes, here it is. Could I exchange them? ~ Yes, here it is. Can I exchange them? | Sí, acá está. ¿Podría cambiarlos?
A: Of course. What size do you need? | Claro. ¿Qué número necesita?
Y: I need a bigger size. | Necesito un número más grande.
A: I'm afraid we haven't got that size in black. | Lamentablemente no tenemos ese número en negro.
Y: Have you got them in brown? | ¿Los tiene en marrón?`,
    `Pedir el reembolso :: El producto vino fallado. :: Encargada
A: Is there a problem? | ¿Hay algún problema?
Y: Yes, one of these shoes is broken. | Sí, uno de estos zapatos está roto.
A: When did you buy them? | ¿Cuándo los compró?
Y: I bought them last week and I have only worn them once. | Los compré la semana pasada y los usé una sola vez.
A: Would you like another pair? | ¿Quiere otro par?
Y: No, thank you. I'd like a refund, please. | No, gracias. Quisiera que me devuelvan el dinero, por favor.
A: Did you pay by card? | ¿Pagó con tarjeta?
Y: No, I paid in cash. | No, pagué en efectivo.`),

  s('s-pharmacy', 'Situaciones', 'At the pharmacy', 'Describir síntomas y pedir ayuda en una farmacia.',
    ['I\'ve got…', 'should', 'for / since', 'how often'],
    ['Dolores: headache, stomach ache, sore throat.', 'El tiempo que llevás así: I\'ve had it since Monday.'],
    ['It hurts me the head.', 'I\'ve got a headache.'],
    [['I have got a sore throat.', 'Me duele la garganta.'], ['Have you got anything for a headache?', '¿Tiene algo para el dolor de cabeza?'], ['How often should I take it?', '¿Cada cuánto lo tengo que tomar?']],
    `Dolor de garganta :: Te sentís mal en medio del viaje. :: Farmacéutica
A: Good morning. How can I help you? | Buen día. ¿En qué puedo ayudarlo?
Y: I've got a sore throat and a headache. | Me duele la garganta y la cabeza.
A: How long have you had it? | ¿Hace cuánto que está así?
Y: I've had it since yesterday. | Estoy así desde ayer.
A: Have you got a temperature? | ¿Tiene fiebre?
Y: I don't think so, but I feel very tired. | Creo que no, pero me siento muy cansado.
A: Take one of these tablets every eight hours. | Tome una de estas pastillas cada ocho horas.
Y: Should I take them with food? | ¿Las tengo que tomar con la comida?`,
    `Una caída :: Te lastimaste la mano caminando. :: Farmacéutico
A: What happened to your hand? | ¿Qué le pasó en la mano?
Y: I fell in the street and cut it. | Me caí en la calle y me la corté.
A: Let me have a look. Does it hurt much? | Déjeme ver. ¿Le duele mucho?
Y: It hurts a bit when I move it. | Me duele un poco cuando la muevo.
A: It isn't broken. I'll give you some cream. | No está quebrada. Le voy a dar una crema.
Y: How often do I have to use it? | ¿Cada cuánto la tengo que usar?
A: Twice a day. You should keep it clean. | Dos veces por día. Debería mantenerla limpia.
Y: Do I need to see a doctor? | ¿Tengo que ver a un médico?`),

  s('s-transport', 'Situaciones', 'Getting around', 'Preguntar cómo llegar y qué transporte conviene.',
    ['Comparativos', 'should / could', 'by / on foot', 'How long does it take?'],
    ['subirse: get on · bajarse: get off (bus, tren); get in / out (auto).', 'Preguntá con "What\'s the best way to…?".'],
    ['How much time delays the bus?', 'How long does the bus take?'],
    [['What is the best way to get to the centre?', '¿Cuál es la mejor forma de llegar al centro?'], ['Where do I get off?', '¿Dónde me bajo?'], ['How often do the buses come?', '¿Cada cuánto pasan los colectivos?']],
    `Qué conviene :: Querés ir al centro y no sabés cómo. :: Recepcionista
Y: What's the best way to get to the centre? | ¿Cuál es la mejor forma de llegar al centro?
A: You can take the bus or the underground. | Puede tomar el colectivo o el subte.
Y: Which is faster? | ¿Cuál es más rápido?
A: The underground is faster, but the bus is cheaper. | El subte es más rápido, pero el colectivo es más barato.
Y: Where is the nearest station? | ¿Dónde está la estación más cercana?
A: It's at the end of this street. | Está al final de esta calle.
Y: Do I need to change trains? | ¿Tengo que hacer combinación?
A: No, it's a direct line. | No, es una línea directa.`,
    `En el colectivo :: Subís sin saber dónde bajar. :: Chofer
Y: Does this bus go to the cathedral? | ¿Este colectivo va a la catedral?
A: Yes, it does. Get on. | Sí. Suba.
Y: How much is the fare? | ¿Cuánto es el boleto?
A: Two pounds. You can pay by card. | Dos libras. Puede pagar con tarjeta.
Y: Could you tell me where to get off? ~ Can you tell me where to get off? | ¿Podría avisarme dónde bajarme?
A: Sure. It's the fourth stop. | Claro. Es la cuarta parada.
Y: How long does it take? | ¿Cuánto se tarda?
A: About twenty minutes if there isn't much traffic. | Unos veinte minutos si no hay mucho tráfico.`),

  s('s-phone', 'Situaciones', 'On the phone', 'Llamar, pedir hablar con alguien, dejar un mensaje y entenderte.',
    ['can / could', 'Present Continuous para planes', 'will para ofrecer'],
    ['Al teléfono se dice "This is Ana", no "I am Ana".', 'Si no oís bien: Sorry, the line is very bad.'],
    ['I am Julia. I can talk with Tom?', 'This is Julia. Can I speak to Tom?'],
    [['Can I speak to Tom, please?', '¿Puedo hablar con Tom, por favor?'], ['Can I take a message?', '¿Le tomo un mensaje?'], ['I will call you back later.', 'Te llamo más tarde.']],
    `Dejar un mensaje :: Llamás a la oficina de Tom. :: Secretaria
A: Good afternoon, City Language School. | Buenas tardes, City Language School.
Y: Hello. Could I speak to Tom, please? ~ Hello. Can I speak to Tom, please? | Hola. ¿Podría hablar con Tom, por favor?
A: I'm afraid he's in a meeting. | Lamentablemente está en una reunión.
Y: Can I leave a message? | ¿Puedo dejar un mensaje?
A: Of course. Who's calling? | Claro. ¿De parte de quién?
Y: This is Julia, from his English class. | Habla Julia, de su clase de inglés.
A: What's the message? | ¿Cuál es el mensaje?
Y: Please tell him that I'll call back at five. | Por favor, dígale que vuelvo a llamar a las cinco.`,
    `Mala señal :: Te llama una amiga cuando estás en el tren. :: Amiga
A: Hi! Can you hear me? | ¡Hola! ¿Me escuchás?
Y: Sorry, I can't hear you very well. | Perdón, no te escucho muy bien.
A: Where are you? | ¿Dónde estás?
Y: I'm on the train. The signal is very bad. | Estoy en el tren. La señal es muy mala.
A: Are we still meeting tonight? | ¿Seguimos juntándonos esta noche?
Y: Yes, of course. What time shall we meet? | Sí, claro. ¿A qué hora nos juntamos?
A: Eight o'clock outside the cinema. | A las ocho en la puerta del cine.
Y: Great. I'll send you a message when I arrive. | Genial. Te mando un mensaje cuando llegue.`),

  s('s-paraphrase', 'Situaciones', 'Paraphrasing', 'Explicar algo cuando no sabés la palabra en inglés.',
    ['Relative clauses: who, which, where', 'used for + -ing', 'It\'s like…', 'It\'s a kind of…'],
    ['Fórmula: It\'s a thing which you use to…', 'No te frenes: describí para qué sirve, cómo es o dónde está.'],
    ['It is a thing for open bottles.', 'It\'s a thing that you use to open bottles.'],
    [['I do not know the word in English.', 'No sé la palabra en inglés.'], ['It is a kind of tool.', 'Es una especie de herramienta.'], ['It is the place where you buy medicine.', 'Es el lugar donde comprás remedios.']],
    `En la ferretería :: Necesitás un destornillador y no sabés cómo se dice. :: Vendedor
A: What are you looking for? | ¿Qué está buscando?
Y: I don't know the word in English. | No sé la palabra en inglés.
A: No problem. Can you describe it? | No hay problema. ¿Puede describirlo?
Y: It's a tool that you use to turn screws. | Es una herramienta que se usa para girar tornillos.
A: Is it big or small? | ¿Es grande o chica?
Y: It's small and it's made of metal. | Es chica y está hecha de metal.
A: Ah, you mean a screwdriver! | ¡Ah, quiere decir un destornillador!
Y: That's it. How do you spell it? | Eso es. ¿Cómo se escribe?`,
    `Adivinanza en clase :: Tenés que explicar una profesión y un lugar. :: Compañera
A: Your turn. Don't say the word! | Te toca. ¡No digas la palabra!
Y: It's a person who looks after your teeth. | Es una persona que cuida los dientes.
A: Is it a dentist? | ¿Es un dentista?
Y: Yes! Now it's a place where you can borrow books. | ¡Sí! Ahora es un lugar donde podés pedir libros prestados.
A: A library. That's easy. | Una biblioteca. Esa es fácil.
Y: This one is a kind of animal that lives in the sea. | Este es un tipo de animal que vive en el mar.
A: Can you tell me more? | ¿Me podés contar más?
Y: It's much bigger than a car and it isn't a fish. | Es mucho más grande que un auto y no es un pez.`),

  s('s-arrange', 'Situaciones', 'Future arrangements', 'Coordinar reuniones, salidas y compromisos.',
    ['Present Continuous con valor de futuro', 'going to', 'Shall we…?', 'at / on / in'],
    ['Plan ya arreglado: I\'m meeting Ana on Friday.', 'Para proponer: How about + -ing? / Shall we…?'],
    ['I will meet with the dentist the Friday.', 'I\'m seeing the dentist on Friday.'],
    [['Are you doing anything on Saturday?', '¿Hacés algo el sábado?'], ['How about meeting at seven?', '¿Qué te parece si nos juntamos a las siete?'], ['Sorry, I cannot make it.', 'Perdón, no puedo ir.']],
    `Plan para el sábado :: Un amigo quiere organizar algo. :: Amigo
A: Are you doing anything on Saturday? | ¿Hacés algo el sábado?
Y: I'm visiting my grandparents in the morning. | A la mañana visito a mis abuelos.
A: What about the afternoon? | ¿Y a la tarde?
Y: I'm free in the afternoon. Why? | A la tarde estoy libre. ¿Por qué?
A: We're going to play football in the park. | Vamos a jugar al fútbol en la plaza.
Y: That sounds great. What time shall we meet? | Suena genial. ¿A qué hora nos juntamos?
A: How about four o'clock? | ¿Qué te parece a las cuatro?
Y: Perfect. See you on Saturday. | Perfecto. Nos vemos el sábado.`,
    `Mover una reunión :: Tenés que cambiar un turno de trabajo. :: Jefa
A: Can we meet on Monday at ten? | ¿Nos reunimos el lunes a las diez?
Y: I'm afraid I can't. I'm taking an exam. | Lamentablemente no puedo. Rindo un examen.
A: When are you free? | ¿Cuándo estás libre?
Y: I'm free on Tuesday after lunch. | El martes después de almorzar estoy libre.
A: Tuesday at two, then? | ¿Entonces el martes a las dos?
Y: That's fine. Where are we going to meet? | Me sirve. ¿Dónde nos vamos a reunir?
A: In my office. | En mi oficina.
Y: Great. I'll bring the report. | Genial. Voy a llevar el informe.`),

  s('s-advice', 'Situaciones', 'Giving advice', 'Pedir y dar consejos y recomendaciones.',
    ['should / shouldn\'t', 'If I were you…', 'Why don\'t you…?', 'First Conditional'],
    ['De suave a fuerte: you could → you should → you must.', 'advice es incontable: some advice, a piece of advice.'],
    ['I give you an advice.', 'Let me give you some advice.'],
    [['What do you think I should do?', '¿Qué te parece que debería hacer?'], ['If I were you, I would talk to him.', 'Yo que vos, hablaría con él.'], ['Why do not you try again?', '¿Por qué no probás de nuevo?']],
    `Problemas para dormir :: Tu compañera te pide una mano. :: Compañera
A: I can't sleep at night. What should I do? | No puedo dormir de noche. ¿Qué hago?
Y: You shouldn't drink coffee in the evening. | No deberías tomar café a la tarde noche.
A: I only drink two cups. | Solo tomo dos tazas.
Y: Why don't you read instead of using your phone? | ¿Por qué no leés en vez de usar el teléfono?
A: I'm not a big reader. | No soy de leer mucho.
Y: If I were you, I would try some exercise. | Yo que vos, probaría hacer algo de ejercicio.
A: Do you think that will help? | ¿Te parece que va a ayudar?
Y: If you do it every day, you'll feel better. | Si lo hacés todos los días, te vas a sentir mejor.`,
    `Antes del examen :: Un amigo está nervioso. :: Amigo
A: I've got an English exam next week and I'm worried. | La semana que viene tengo examen de inglés y estoy preocupado.
Y: You should study a little every day. | Deberías estudiar un poco todos los días.
A: My problem is speaking. | Mi problema es hablar.
Y: Why don't you practise with me? | ¿Por qué no practicás conmigo?
A: Really? That would be great. | ¿En serio? Sería genial.
Y: And you should sleep well the night before. | Y deberías dormir bien la noche anterior.
A: What if I forget the words? | ¿Y si me olvido las palabras?
Y: If you forget a word, explain it in another way. | Si te olvidás una palabra, explicala de otra manera.`),

  s('s-imagine', 'Situaciones', 'Hypothetical situations', 'Conversar sobre situaciones imaginarias.',
    ['Second Conditional', 'would / could', 'If I were…'],
    ['If + pasado, would + verbo. Nunca would después de if.', 'La respuesta corta: Yes, I would / No, I wouldn\'t.'],
    ['If I would win, I would travel.', 'If I won, I would travel.'],
    [['What would you do if you won the lottery?', '¿Qué harías si ganaras la lotería?'], ['I would travel around the world.', 'Viajaría por el mundo.'], ['If I could, I would live by the sea.', 'Si pudiera, viviría junto al mar.']],
    `La lotería :: Charlan mientras toman algo. :: Amiga
A: What would you do if you won the lottery? | ¿Qué harías si ganaras la lotería?
Y: I would buy a house for my parents. | Les compraría una casa a mis padres.
A: And would you stop working? | ¿Y dejarías de trabajar?
Y: No, I wouldn't. I would get bored. | No. Me aburriría.
A: Where would you travel? | ¿A dónde viajarías?
Y: If I had enough money, I would go to Japan. | Si tuviera suficiente plata, iría a Japón.
A: Would you take me with you? | ¿Me llevarías?
Y: Of course I would, if you carried my bags. | Claro que sí, si me llevaras las valijas.`,
    `Vivir en otro lado :: Hablan de mudarse. :: Compañero
A: If you could live anywhere, where would you live? | Si pudieras vivir en cualquier lado, ¿dónde vivirías?
Y: I would live in a small town near the sea. | Viviría en un pueblo chico cerca del mar.
A: Wouldn't you miss the city? | ¿No extrañarías la ciudad?
Y: Maybe, but I would have a quieter life. | Quizás, pero tendría una vida más tranquila.
A: What job would you do there? | ¿De qué trabajarías ahí?
Y: I would open a café if I knew how to cook. | Abriría un café si supiera cocinar.
A: And if it didn't work? | ¿Y si no funcionara?
Y: Then I would come back and try something else. | Entonces volvería y probaría otra cosa.`),

  s('s-doubt', 'Situaciones', 'Expressing uncertainty', 'Expresar dudas y posibilidades.',
    ['might / may', 'I\'m not sure', 'probably / perhaps', 'I think so / I hope so'],
    ['might y may van con verbo base, sin to.', '"Creo que no" es I don\'t think so.'],
    ['I think no.', 'I don\'t think so.'],
    [['I am not sure, to be honest.', 'La verdad, no estoy seguro.'], ['It might rain later.', 'Quizás llueva más tarde.'], ['I do not think so.', 'Creo que no.']],
    `El fin de semana :: Todavía no decidiste nada. :: Amigo
A: What are you doing this weekend? | ¿Qué hacés este fin de semana?
Y: I'm not sure. I might go to the beach. | No estoy seguro. Quizás vaya a la playa.
A: Do you think it will be sunny? | ¿Te parece que va a estar lindo?
Y: I don't know. It may rain on Sunday. | No sé. Puede que llueva el domingo.
A: Will Ana go with you? | ¿Va Ana con vos?
Y: Perhaps. She hasn't decided yet. | Tal vez. Todavía no lo decidió.
A: Can I join you? | ¿Me puedo sumar?
Y: Sure. I'll probably leave early on Saturday. | Claro. Probablemente salga temprano el sábado.`,
    `Las llaves perdidas :: En casa nadie sabe dónde están. :: Hermana
A: Have you seen my keys? | ¿Viste mis llaves?
Y: No, I haven't. They might be in the kitchen. | No. Capaz que están en la cocina.
A: I've already looked there. | Ya miré ahí.
Y: Maybe you left them in your jacket. | A lo mejor las dejaste en la campera.
A: Which jacket? | ¿Cuál campera?
Y: I'm not sure. The one you wore yesterday, I think. | No estoy segura. La que usaste ayer, creo.
A: Do you think someone took them? | ¿Te parece que alguien se las llevó?
Y: I don't think so. They must be somewhere. | Creo que no. En algún lado tienen que estar.`),

  s('s-agree', 'Situaciones', 'Agreeing', 'Coincidir con otra persona (y disentir con educación).',
    ['So do I / Neither do I', 'Me too', 'That\'s true', 'I\'m not so sure'],
    ['Copiá el auxiliar de la otra frase: I can\'t. — Neither can I.', '"Estoy de acuerdo" es I agree, sin be.'],
    ['I am agree.', 'I agree.'],
    [['I completely agree with you.', 'Estoy totalmente de acuerdo con vos.'], ['So do I.', 'Yo también.'], ['Neither can I.', 'Yo tampoco.']],
    `Gustos en común :: Conocés a alguien en el curso. :: Compañera
A: I love travelling by train. | Me encanta viajar en tren.
Y: So do I. It's very relaxing. | A mí también. Es muy relajante.
A: I don't like flying at all. | No me gusta nada volar.
Y: Neither do I. I always feel nervous. | A mí tampoco. Siempre me pongo nervioso.
A: I've never been to Scotland. | Nunca estuve en Escocia.
Y: Neither have I, but I would love to go. | Yo tampoco, pero me encantaría ir.
A: I'm going to save money for a trip. | Voy a ahorrar para un viaje.
Y: So am I. Maybe we could go together. | Yo también. Quizás podríamos ir juntos.`,
    `Opiniones :: Salen del cine comentando la película. :: Amigo
A: I think the film was too long. | Me parece que la película fue demasiado larga.
Y: I agree. The end was very slow. | Estoy de acuerdo. El final fue muy lento.
A: The actors were great, though. | Igual los actores estuvieron muy bien.
Y: That's true, especially the girl. | Es cierto, sobre todo la chica.
A: I think it's the best film of the year. | Para mí es la mejor película del año.
Y: I'm not so sure about that. | De eso no estoy tan seguro.
A: Well, we have to see the second part. | Bueno, tenemos que ver la segunda parte.
Y: Definitely. Let's watch it together. | Seguro. Veámosla juntos.`),
];

export const situationById = (id: string) => SITUATIONS.find((x) => x.id === id);
