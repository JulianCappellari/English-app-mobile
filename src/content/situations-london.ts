// Tres escenas más para cada etapa del viaje a Londres. Mismo formato que situations.ts.
export const LONDON_DIALOGUES: Record<string, string[]> = {
  's-arrival': [
    `La llave no funciona :: Subiste a la habitación y la puerta no abre. :: Recepcionista
A: Hello again. Is everything all right? | Hola de nuevo. ¿Está todo bien?
Y: Not really. My key doesn't work. ~ Not really. My key isn't working. | La verdad que no. Mi llave no funciona.
A: I'm sorry about that. What's your room number? | Disculpe. ¿Cuál es su número de habitación?
Y: It's room twelve on the second floor. | Es la habitación doce, en el segundo piso.
A: Here's a new key. Do you need anything else? | Acá tiene una llave nueva. ¿Necesita algo más?
Y: Is there a lift? My suitcase is very heavy. ~ Is there an elevator? My suitcase is very heavy. | ¿Hay ascensor? Mi valija es muy pesada.
A: Yes, it's just behind the stairs. | Sí, está justo detrás de la escalera.
Y: Great. Thank you for your help. ~ Great. Thanks for your help. | Genial. Gracias por la ayuda.`,
    `En migraciones :: Acabás de bajar del avión y te revisan el pasaporte. :: Agente
A: Good morning. Can I see your passport? | Buenos días. ¿Me muestra su pasaporte?
Y: Of course. Here you are. ~ Sure. Here you are. | Claro. Acá tiene.
A: What's the purpose of your visit? | ¿Cuál es el motivo de su visita?
Y: I'm here on holiday. ~ I'm on holiday. | Estoy de vacaciones.
A: How long are you going to stay? | ¿Cuánto tiempo se va a quedar?
Y: I'm going to stay for ten days. ~ I'm staying for ten days. | Me voy a quedar diez días.
A: Where are you staying? | ¿Dónde se aloja?
Y: I'm staying at a small hotel near the park. | Me alojo en un hotel chico cerca del parque.`,
    `Preguntar por el barrio :: Querés salir a caminar antes de cenar. :: Recepcionista
A: Are you going out this evening? | ¿Va a salir esta tarde?
Y: Yes. What can I do around here? ~ Yes. What is there to do around here? | Sí. ¿Qué se puede hacer por acá?
A: There's a lovely market two streets away. | Hay un mercado muy lindo a dos cuadras.
Y: What time does it close? ~ When does it close? | ¿A qué hora cierra?
A: It's open until nine. | Está abierto hasta las nueve.
Y: Is it safe to walk there at night? | ¿Es seguro ir caminando de noche?
A: Yes, it's a very quiet area. | Sí, es una zona muy tranquila.
Y: Could you give me a map, please? ~ Can I have a map, please? | ¿Me podría dar un mapa, por favor?`,
  ],
  's-coffee': [
    `Se equivocaron de pedido :: Te llaman y te dan una bebida que no pediste. :: Barista
A: Here's your tea with lemon. | Acá está tu té con limón.
Y: Sorry, I ordered a coffee with milk. ~ Sorry, I asked for a coffee with milk. | Perdón, pedí un café con leche.
A: Oh, I'm so sorry. I'll make you another one. | Uh, mil disculpas. Te preparo otro.
Y: Don't worry. I'm not in a hurry. | No te preocupes. No tengo apuro.
A: Would you like a biscuit while you wait? | ¿Querés una galletita mientras esperás?
Y: Yes, please. That's very kind of you. | Sí, por favor. Muy amable de tu parte.
A: Anything else for you? | ¿Algo más para vos?
Y: Could I have some sugar, please? ~ Can I have some sugar, please? | ¿Me das un poco de azúcar, por favor?`,
    `Buscando mesa :: El café está lleno y hay una silla libre. :: Cliente
A: Hello. Are you waiting for a table? | Hola. ¿Estás esperando una mesa?
Y: Yes. Is this seat free? ~ Yes. Is anybody sitting here? | Sí. ¿Está libre este asiento?
A: Yes, it is. Please sit down. | Sí, está libre. Sentate.
Y: Thanks. It's very busy today. ~ Thank you. It's really busy today. | Gracias. Hoy está muy lleno.
A: It's always like this on Saturdays. | Los sábados siempre es así.
Y: Do you come here often? | ¿Venís seguido acá?
A: Every weekend. The cakes are great. | Todos los fines de semana. Las tortas son buenísimas.
Y: Then I'm going to try one. ~ Then I'll try one. | Entonces voy a probar una.`,
    `El wifi :: Querés conectarte para escribirle a tu familia. :: Barista
A: Here's your coffee. Enjoy it. | Acá tenés tu café. Que lo disfrutes.
Y: Thanks. Have you got free wifi? ~ Thanks. Do you have free wifi? | Gracias. ¿Tienen wifi gratis?
A: Yes, the password is on your receipt. | Sí, la contraseña está en tu ticket.
Y: I can't find it. Can you tell me? ~ I can't find it. Could you tell me? | No la encuentro. ¿Me la podés decir?
A: It's coffee time, all in one word. | Es coffee time, todo junto.
Y: Perfect, it works now. ~ Perfect, it's working now. | Perfecto, ahora funciona.
A: We close in twenty minutes, by the way. | Cerramos en veinte minutos, por cierto.
Y: No problem. I only need five minutes. | No hay problema. Solo necesito cinco minutos.`,
  ],
  's-clothes': [
    `Probarse ropa :: Estás en el probador y algo no te convence. :: Vendedora
A: How are the trousers? | ¿Cómo te quedan los pantalones?
Y: They're a bit too long. ~ They're a little too long. | Me quedan un poco largos.
A: Would you like to try a shorter pair? | ¿Querés probarte unos más cortos?
Y: Yes, please. Have you got them in black? ~ Yes, please. Do you have them in black? | Sí, por favor. ¿Los tenés en negro?
A: Here you are. These are black and a bit shorter. | Acá tenés. Estos son negros y un poco más cortos.
Y: These are much better. ~ These are a lot better. | Estos me quedan mucho mejor.
A: They look great on you. | Te quedan muy bien.
Y: I'll take two pairs. ~ I'll have two pairs. | Me llevo dos pares.`,
    `En la caja :: Vas a pagar y hay una promoción. :: Cajero
A: Are you paying for these two shirts? | ¿Vas a pagar estas dos camisas?
Y: Yes. Are they in the sale? ~ Yes. Are they on sale? | Sí. ¿Están en oferta?
A: If you buy three, you get one free. | Si comprás tres, una te sale gratis.
Y: Then I'm going to get another one. ~ Then I'll get another one. | Entonces voy a llevar otra.
A: Great. How would you like to pay? | Genial. ¿Cómo querés pagar?
Y: By card, please. ~ I'll pay by card, please. | Con tarjeta, por favor.
A: Would you like a bag? | ¿Querés una bolsa?
Y: No, thank you. I've got one. ~ No, thanks. I have one. | No, gracias. Tengo una.`,
    `Algo para el frío :: Hace mucho más frío del que esperabas. :: Vendedor
A: Hello. What can I do for you? | Hola. ¿Qué puedo hacer por vos?
Y: I need something warm. It's colder than I expected. ~ I need something warm. It's colder than I thought. | Necesito algo abrigado. Hace más frío de lo que esperaba.
A: We have some nice wool jumpers. | Tenemos unos pulóveres de lana muy lindos.
Y: How much is the grey one? | ¿Cuánto sale el gris?
A: It's thirty pounds. | Sale treinta libras.
Y: That's more than I wanted to spend. | Es más de lo que quería gastar.
A: This one is cheaper, but it's just as warm. | Este es más barato, pero abriga lo mismo.
Y: Great. Can I try it on? ~ Great. Could I try it on? | Genial. ¿Puedo probármelo?`,
  ],
  's-lost': [
    `El mapa del teléfono :: Te quedaste sin batería en medio de la calle. :: Joven
A: Are you all right? | ¿Estás bien?
Y: Not really. My phone is dead and I'm lost. ~ Not really. My phone has died and I'm lost. | La verdad que no. Me quedé sin batería y estoy perdido.
A: Where do you need to go? | ¿A dónde necesitás ir?
Y: I have to get back to my hotel. ~ I need to get back to my hotel. | Tengo que volver a mi hotel.
A: Do you remember the name of the street? | ¿Te acordás del nombre de la calle?
Y: No, but it's next to a big church. | No, pero está al lado de una iglesia grande.
A: I know it. It's ten minutes from here. | La conozco. Está a diez minutos de acá.
Y: Could you show me on your map? ~ Can you show me on your map? | ¿Me lo podés mostrar en tu mapa?`,
    `Buscando un cajero :: Necesitás efectivo antes de que cierren las tiendas. :: Vendedor
A: Sorry, we only accept cash here. | Perdón, acá solo aceptamos efectivo.
Y: Is there a cash machine near here? ~ Is there a cash point near here? | ¿Hay un cajero cerca de acá?
A: There's one next to the post office. | Hay uno al lado del correo.
Y: Where is the post office? | ¿Dónde queda el correo?
A: Turn left and it's opposite the bank. | Doblá a la izquierda y está enfrente del banco.
Y: So it's on the left, opposite the bank? | ¿Entonces está a la izquierda, enfrente del banco?
A: That's right. You can't miss it. | Exacto. No tiene pérdida.
Y: Thanks. I'll be back in five minutes. | Gracias. Vuelvo en cinco minutos.`,
    `En el subte :: No sabés qué línea tomar. :: Empleado
A: Can I help you? You look confused. | ¿Puedo ayudarlo? Parece confundido.
Y: Yes. Which line goes to the river? | Sí. ¿Qué línea va hasta el río?
A: Take the green line and get off after three stops. | Tome la línea verde y bájese después de tres estaciones.
Y: Do I need to buy another ticket? ~ Do I have to buy another ticket? | ¿Tengo que comprar otro boleto?
A: No, you can use the same one. | No, puede usar el mismo.
Y: How often do the trains come? | ¿Cada cuánto pasan los trenes?
A: Every four minutes. | Cada cuatro minutos.
Y: That's great. Thank you very much. ~ That's great. Thanks a lot. | Qué bien. Muchas gracias.`,
  ],
  's-restaurant': [
    `Reservar por teléfono :: Querés asegurarte una mesa para mañana. :: Recepcionista
A: Good afternoon, The Green Room. | Buenas tardes, The Green Room.
Y: Hello. I'd like to book a table for tomorrow. ~ Hello. I'd like to reserve a table for tomorrow. | Hola. Quisiera reservar una mesa para mañana.
A: Of course. How many people? | Claro. ¿Para cuántas personas?
Y: There will be four of us. ~ There are going to be four of us. | Vamos a ser cuatro.
A: And what time would you like? | ¿Y a qué hora le gustaría?
Y: At eight o'clock, if possible. ~ At eight, if possible. | A las ocho, si es posible.
A: That's fine. Can I take your name? | Perfecto. ¿Me da su nombre?
Y: It's Garcia. Could we have a table by the window? ~ My name is Garcia. Can we have a table by the window? | Es García. ¿Podríamos tener una mesa junto a la ventana?`,
    `Alergias y dudas :: No podés comer cualquier cosa. :: Moza
A: Are you ready to order? | ¿Están listos para pedir?
Y: Not yet. What's in this salad? | Todavía no. ¿Qué tiene esta ensalada?
A: Chicken, cheese, tomatoes and nuts. | Pollo, queso, tomate y nueces.
Y: I can't eat nuts. Can I have it without them? ~ I can't eat nuts. Could I have it without them? | No puedo comer nueces. ¿La puedo pedir sin eso?
A: Of course. And to drink? | Claro. ¿Y para tomar?
Y: Just a glass of water, please. ~ Only a glass of water, please. | Solo un vaso de agua, por favor.
A: Would you like some bread while you wait? | ¿Quiere un poco de pan mientras espera?
Y: Yes, please. I'm very hungry. ~ Yes, please. I'm really hungry. | Sí, por favor. Tengo mucha hambre.`,
    `Comida para llevar :: No te querés quedar a comer. :: Empleado
A: Hi. Are you eating in or taking away? | Hola. ¿Come acá o es para llevar?
Y: It's to take away, please. ~ Take away, please. | Es para llevar, por favor.
A: What would you like? | ¿Qué va a querer?
Y: Two burgers and a small portion of chips. ~ Two burgers and a small portion of fries. | Dos hamburguesas y una porción chica de papas fritas.
A: Anything to drink with that? | ¿Algo para tomar?
Y: No, thanks. We've got drinks at home. ~ No, thank you. We have drinks at home. | No, gracias. Tenemos bebidas en casa.
A: It'll be ready in fifteen minutes. | Va a estar listo en quince minutos.
Y: Fine. I'll wait outside. | Bien. Espero afuera.`,
  ],
  's-home': [
    `Dejar el hotel :: Es tu último día y vas a la recepción. :: Recepcionista
A: Good morning. Are you leaving today? | Buenos días. ¿Se va hoy?
Y: Yes, I'd like to check out, please. | Sí, quisiera dejar la habitación, por favor.
A: Did you have anything from the minibar? | ¿Consumió algo del frigobar?
Y: Just a bottle of water. ~ Only a bottle of water. | Solo una botella de agua.
A: Here's your bill. Did you enjoy your stay? | Acá tiene la cuenta. ¿Disfrutó la estadía?
Y: Yes, I had a wonderful time. | Sí, la pasé muy bien.
A: Do you need a taxi to the airport? | ¿Necesita un taxi al aeropuerto?
Y: Yes, please. Could you call one for ten o'clock? ~ Yes, please. Can you call one for ten? | Sí, por favor. ¿Podría pedir uno para las diez?`,
    `En el taxi :: Vas camino al aeropuerto y vas con el tiempo justo. :: Taxista
A: Where to? | ¿A dónde vamos?
Y: To the airport, please. Terminal two. | Al aeropuerto, por favor. Terminal dos.
A: Sure. What time is your flight? | Dale. ¿A qué hora es su vuelo?
Y: It leaves at half past one. ~ It leaves at one thirty. | Sale a la una y media.
A: There's a lot of traffic this morning. | Hay mucho tránsito esta mañana.
Y: Do you think we'll arrive on time? ~ Do you think we'll get there on time? | ¿Le parece que vamos a llegar a tiempo?
A: Don't worry. I know a faster way. | No se preocupe. Conozco un camino más rápido.
Y: Great. How much will it be? ~ Great. How much is it going to be? | Genial. ¿Cuánto va a salir?`,
    `La valija no aparece :: Llegaste, pero tu equipaje no. :: Empleada
A: Can I help you? | ¿En qué puedo ayudarlo?
Y: Yes. My suitcase hasn't arrived. ~ Yes. My suitcase didn't arrive. | Sí. Mi valija no llegó.
A: What does it look like? | ¿Cómo es?
Y: It's black and it has a red label. ~ It's black with a red label. | Es negra y tiene una etiqueta roja.
A: What was inside? | ¿Qué había adentro?
Y: Mostly clothes and some presents. | Más que nada ropa y algunos regalos.
A: We'll send it to your house tomorrow. | Se la enviamos a su casa mañana.
Y: Thank you. Could you call me when you find it? ~ Thank you. Can you call me when you find it? | Gracias. ¿Me podrían llamar cuando la encuentren?`,
  ],
};
