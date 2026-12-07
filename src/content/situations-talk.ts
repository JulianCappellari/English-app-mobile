// Tres escenas más para cada función de conversación (explicar, planear, aconsejar, imaginar, dudar y opinar).
export const TALK_DIALOGUES: Record<string, string[]> = {
  's-paraphrase': [
    `En la farmacia sin la palabra :: Querés una curita y no te sale el nombre. :: Farmacéutica
A: What are you looking for? | ¿Qué está buscando?
Y: I can't remember the word for it. | No me acuerdo de cómo se llama.
A: Can you describe it? | ¿Me lo puede describir?
Y: It's something you put on a small cut. ~ It's a thing that you put on a small cut. | Es algo que se pone en un corte chico.
A: Is it a cream? | ¿Es una crema?
Y: No, it's like a small piece of cloth that sticks. | No, es como un pedacito de tela que se pega.
A: Ah, you mean a plaster! | ¡Ah, una curita!
Y: Yes, that's exactly what I need. ~ Yes, that's just what I need. | Sí, eso es justo lo que necesito.`,
    `Explicar un plato :: Un amigo inglés pregunta qué es el mate. :: Amigo
A: What's that thing you're drinking? | ¿Qué es eso que estás tomando?
Y: It's a kind of tea that we drink in Argentina. ~ It's a type of tea that we drink in Argentina. | Es un tipo de té que tomamos en Argentina.
A: How do you make it? | ¿Cómo se prepara?
Y: You put the leaves in a cup and add hot water. | Se ponen las hojas en un recipiente y se agrega agua caliente.
A: And what's that metal thing? | ¿Y qué es esa cosa de metal?
Y: It's a straw that you use to drink it. ~ It's a straw which you use to drink it. | Es una bombilla que se usa para tomarlo.
A: Is it sweet? | ¿Es dulce?
Y: Not usually, but some people add sugar. ~ Not normally, but some people add sugar. | En general no, pero hay gente que le pone azúcar.`,
    `Buscando a alguien :: Preguntás por una persona sin saber su nombre. :: Recepcionista
A: Who are you looking for? | ¿A quién busca?
Y: I'm looking for the woman who works in this office. | Busco a la señora que trabaja en esta oficina.
A: There are three women who work here. | Acá trabajan tres señoras.
Y: She's the one who has short red hair. ~ She's the one with short red hair. | Es la que tiene el pelo corto y colorado.
A: Is she the one who speaks Spanish? | ¿Es la que habla español?
Y: Yes, that's the person I mean. ~ Yes, that's who I mean. | Sí, esa es la persona que digo.
A: That's Emma. She's at lunch. | Esa es Emma. Está almorzando.
Y: Can you tell me when she comes back? ~ Could you tell me when she comes back? | ¿Me puede avisar cuando vuelva?`,
  ],
  's-arrange': [
    `Organizar un cumpleaños :: Preparan una fiesta sorpresa. :: Carla
A: Are we doing anything for Leo's birthday? | ¿Vamos a hacer algo para el cumpleaños de Leo?
Y: I'm going to organise a surprise party. | Voy a organizar una fiesta sorpresa.
A: Great idea. Where is it going to be? | Qué buena idea. ¿Dónde va a ser?
Y: We're having it at my flat on Friday. ~ We're having it at my apartment on Friday. | La hacemos en mi departamento el viernes.
A: Shall I bring something? | ¿Llevo algo?
Y: Could you bring the drinks? ~ Can you bring the drinks? | ¿Podrías traer las bebidas?
A: Sure. What time should I arrive? | Dale. ¿A qué hora llego?
Y: Come at seven, before he gets home. | Vení a las siete, antes de que él llegue a casa.`,
    `Planes de vacaciones :: Un compañero te pregunta por el verano. :: Pedro
A: Have you got any plans for the summer? | ¿Tenés planes para el verano?
Y: Yes, we're going to travel to the south. | Sí, vamos a viajar al sur.
A: Are you going by car? | ¿Van en auto?
Y: No, we're flying on the third of January. | No, volamos el tres de enero.
A: Where are you going to stay? | ¿Dónde se van a quedar?
Y: We've booked a cabin near a lake. ~ We have booked a cabin near a lake. | Reservamos una cabaña cerca de un lago.
A: That sounds wonderful. How long for? | Suena hermoso. ¿Por cuánto tiempo?
Y: For two weeks. I can't wait. ~ Two weeks. I can't wait. | Por dos semanas. No veo la hora.`,
    `Coordinar para estudiar :: Falta poco para el examen. :: Ana
A: When can we study together? | ¿Cuándo podemos estudiar juntos?
Y: I'm working tomorrow, but I'm free on Thursday. | Mañana trabajo, pero el jueves estoy libre.
A: Thursday morning or afternoon? | ¿El jueves a la mañana o a la tarde?
Y: The afternoon is better for me. | A la tarde me viene mejor.
A: Shall we meet at the library? | ¿Nos juntamos en la biblioteca?
Y: Yes, let's meet there at three. | Sí, encontrémonos ahí a las tres.
A: Don't forget your notes. | No te olvides los apuntes.
Y: I won't. I'll send you a message before I leave. | No me voy a olvidar. Te mando un mensaje antes de salir.`,
  ],
  's-advice': [
    `Un viaje a tu país :: Una compañera va a visitar Argentina. :: Helen
A: I'm going to Argentina next month. | El mes que viene voy a Argentina.
Y: You should visit the south. It's beautiful. | Deberías visitar el sur. Es hermoso.
A: What should I take with me? | ¿Qué debería llevar?
Y: You should take warm clothes. ~ You should bring warm clothes. | Deberías llevar ropa abrigada.
A: Is it a good idea to rent a car? | ¿Conviene alquilar un auto?
Y: If I were you, I would go by bus. | Yo que vos, iría en colectivo.
A: Any other tips? | ¿Algún otro consejo?
Y: You mustn't leave without trying the food. | No te podés ir sin probar la comida.`,
    `Nervios por una entrevista :: Tu hermano tiene una entrevista mañana. :: Hermano
A: I've got a job interview tomorrow. | Mañana tengo una entrevista de trabajo.
Y: You should prepare some answers tonight. | Deberías preparar algunas respuestas esta noche.
A: I don't know what to wear. | No sé qué ponerme.
Y: If I were you, I would wear something simple. | Yo que vos, me pondría algo sencillo.
A: What if I get there late? | ¿Y si llego tarde?
Y: Why don't you leave home an hour early? | ¿Por qué no salís de casa una hora antes?
A: I'm really nervous. | Estoy muy nervioso.
Y: Don't worry. If you stay calm, you'll do well. | No te preocupes. Si mantenés la calma, te va a ir bien.`,
    `Aprender inglés :: Te piden consejos para mejorar. :: Compañero
A: How can I improve my English? | ¿Cómo puedo mejorar mi inglés?
Y: You should listen to something every day. | Deberías escuchar algo todos los días.
A: I don't understand films very well. | No entiendo muy bien las películas.
Y: Why don't you watch them with subtitles? ~ Why not watch them with subtitles? | ¿Por qué no las mirás con subtítulos?
A: And what about speaking? | ¿Y para hablar?
Y: You could join a conversation club. | Podrías anotarte en un club de conversación.
A: I'm afraid of making mistakes. | Me da miedo equivocarme.
Y: If you never make mistakes, you won't learn. | Si nunca te equivocás, no vas a aprender.`,
  ],
  's-imagine': [
    `Otro trabajo :: Charlan sobre qué serían. :: Laura
A: What job would you choose if you could? | ¿Qué trabajo elegirías si pudieras?
Y: I would be a pilot. | Sería piloto.
A: Why a pilot? | ¿Por qué piloto?
Y: Because I would see a lot of different places. | Porque vería muchos lugares distintos.
A: Wouldn't you miss your family? | ¿No extrañarías a tu familia?
Y: Yes, I would miss them very much. | Sí, la extrañaría muchísimo.
A: And what would you never do? | ¿Y qué no harías nunca?
Y: I would never work in an office without windows. | Nunca trabajaría en una oficina sin ventanas.`,
    `Una isla desierta :: Juegan a las preguntas. :: Diego
A: What would you take to a desert island? | ¿Qué llevarías a una isla desierta?
Y: I would take a knife and a good book. | Llevaría un cuchillo y un buen libro.
A: What would you eat there? | ¿Qué comerías ahí?
Y: I would try to catch fish. | Trataría de pescar.
A: And if you couldn't? | ¿Y si no pudieras?
Y: Then I would eat fruit from the trees. | Entonces comería fruta de los árboles.
A: Would you be afraid? | ¿Tendrías miedo?
Y: Only if I saw a snake. | Solo si viera una serpiente.`,
    `Si fueras jefe por un día :: Se quejan un poco del trabajo. :: Compañera
A: What would you change if you were the boss? | ¿Qué cambiarías si fueras el jefe?
Y: I would start work later. | Empezaría a trabajar más tarde.
A: Anything else? | ¿Algo más?
Y: I would give everyone a free day on Friday. | Les daría a todos el viernes libre.
A: The company would lose money. | La empresa perdería plata.
Y: Maybe not, if people worked better. | Quizás no, si la gente trabajara mejor.
A: Would you like to have that job? | ¿Te gustaría tener ese puesto?
Y: No, I wouldn't like so much responsibility. | No, no me gustaría tanta responsabilidad.`,
  ],
  's-doubt': [
    `Un ruido en la casa :: Es de noche y escuchan algo. :: Hermana
A: What was that noise? | ¿Qué fue ese ruido?
Y: I don't know. It might be the cat. ~ I don't know. It may be the cat. | No sé. Puede ser el gato.
A: The cat is here with me. | El gato está acá conmigo.
Y: Then it could be the window. ~ Then it might be the window. | Entonces podría ser la ventana.
A: Do you think somebody is outside? | ¿Te parece que hay alguien afuera?
Y: I don't think so. It's probably the wind. | No creo. Probablemente sea el viento.
A: Can you go and look? | ¿Podés ir a mirar?
Y: All right, but you're coming with me. | Está bien, pero venís conmigo.`,
    `El compañero que no llega :: La reunión empezó hace rato. :: Jefa
A: Where is Martin? | ¿Dónde está Martín?
Y: I'm not sure. He might be stuck in traffic. | No sé bien. Puede que esté atascado en el tránsito.
A: Did he call you? | ¿Te llamó?
Y: No, he may not have his phone. | No, quizás no tenga el teléfono.
A: Is he coming at all today? | ¿Hoy va a venir?
Y: He must be coming. His bag is here. | Tiene que estar por venir. Su bolso está acá.
A: Shall we start without him? | ¿Empezamos sin él?
Y: Maybe we should wait five more minutes. ~ Perhaps we should wait five more minutes. | Tal vez deberíamos esperar cinco minutos más.`,
    `Qué estudiar :: Todavía no decidiste qué vas a hacer el año que viene. :: Tía
A: Have you decided what to study? | ¿Ya decidiste qué estudiar?
Y: Not yet. I might study design. | Todavía no. Quizás estudie diseño.
A: Isn't it very difficult? | ¿No es muy difícil?
Y: It could be, but I really like it. | Puede ser, pero me gusta mucho.
A: Will you move to another city? | ¿Te vas a mudar a otra ciudad?
Y: I may have to, but I'm not sure. ~ I might have to, but I'm not sure. | Puede que tenga que hacerlo, pero no estoy seguro.
A: When do you have to decide? | ¿Cuándo tenés que decidir?
Y: Probably before the end of the month. | Probablemente antes de fin de mes.`,
  ],
  's-agree': [
    `La ciudad y el campo :: Comparan dónde se vive mejor. :: Valeria
A: I think life in the country is boring. | Para mí la vida en el campo es aburrida.
Y: I don't agree. It's very peaceful. | No estoy de acuerdo. Es muy tranquila.
A: But there's nothing to do at night. | Pero de noche no hay nada para hacer.
Y: That's true, but you sleep much better. | Es cierto, pero se duerme mucho mejor.
A: I love the noise of the city. | Me encanta el ruido de la ciudad.
Y: I don't. I find it very tiring. | A mí no. Me resulta muy cansador.
A: Well, we both like holidays. | Bueno, a los dos nos gustan las vacaciones.
Y: You're right about that! | ¡En eso tenés razón!`,
    `Cosas que nunca hicieron :: Descubren que se parecen. :: Bruno
A: I've never been skiing. | Nunca fui a esquiar.
Y: Neither have I. ~ Me neither. ~ Nor have I. | Yo tampoco.
A: I can't swim very well. | No nado muy bien.
Y: Really? I can. I learnt when I was six. | ¿En serio? Yo sí. Aprendí a los seis años.
A: I'd love to learn to play the guitar. | Me encantaría aprender a tocar la guitarra.
Y: So would I. ~ Me too. | A mí también.
A: I'm going to look for a teacher. | Voy a buscar un profesor.
Y: If you find a good one, tell me. | Si encontrás uno bueno, avisame.`,
    `Elegir una serie :: No se ponen de acuerdo en qué mirar. :: Rocío
A: Shall we watch a horror film? | ¿Miramos una de terror?
Y: I'd rather not. I don't like them. | Prefiero que no. No me gustan.
A: A comedy, then? | ¿Una comedia, entonces?
Y: That sounds much better. ~ That sounds a lot better. | Eso suena mucho mejor.
A: The new one is supposed to be very funny. | Dicen que la nueva es muy graciosa.
Y: I've heard that too. | Yo también escuché eso.
A: I'm not tired at all. | No tengo nada de sueño.
Y: I am, but I want to see it. | Yo sí, pero la quiero ver.`,
  ],
};
