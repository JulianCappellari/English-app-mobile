// Una escena más por situación: algo cambia o se complica y hay que arreglárselas. Mismo formato que situations.ts.
export const MORE_DIALOGUES: Record<string, string> = {
  's-arrival': `Llegás demasiado temprano :: Son las once y tu habitación todavía no está lista. :: Recepcionista
A: I'm sorry, your room isn't ready yet. | Perdón, su habitación todavía no está lista.
Y: That's no problem. What time can I check in? | No hay problema. ¿A qué hora puedo registrarme?
A: You can check in after two o'clock. | Puede registrarse después de las dos.
Y: Can I leave my suitcase here? ~ Could I leave my suitcase here? | ¿Puedo dejar mi valija acá?
A: Of course. We have a room for bags. | Claro. Tenemos un cuarto para el equipaje.
Y: Is there a nice café near here? | ¿Hay algún lindo café cerca de acá?
A: There's one just across the street. | Hay uno justo cruzando la calle.
Y: Great. I'll come back at two. | Genial. Vuelvo a las dos.`,

  's-coffee': `No queda lo que querías :: La cafetería está por cerrar. :: Barista
A: I'm sorry, we haven't got any sandwiches left. | Perdón, no nos quedan sándwiches.
Y: Oh. Have you got any cake? | Ah. ¿Tenés alguna torta?
A: Yes, we've got chocolate cake and carrot cake. | Sí, tenemos torta de chocolate y de zanahoria.
Y: I'll have a piece of chocolate cake, please. | Voy a llevar una porción de torta de chocolate, por favor.
A: Would you like it here or to take away? | ¿La querés para comer acá o para llevar?
Y: Here, please. What time do you close? | Acá, por favor. ¿A qué hora cierran?
A: We close at half past six. | Cerramos a las seis y media.
Y: Can I pay by card? ~ Can I pay with card? | ¿Puedo pagar con tarjeta?`,

  's-clothes': `Un regalo :: Buscás algo para tu hermana. :: Vendedor
A: Are you looking for something special? | ¿Estás buscando algo en especial?
Y: Yes, I'm looking for a present for my sister. | Sí, estoy buscando un regalo para mi hermana.
A: What does she like wearing? | ¿Qué le gusta usar?
Y: She usually wears jeans and simple shirts. | Normalmente usa jeans y camisas simples.
A: This blue shirt is very popular. | Esta camisa azul se vende mucho.
Y: It's lovely. Have you got it in a smaller size? | Es preciosa. ¿La tenés en un talle más chico?
A: Yes, here is a small one. | Sí, acá hay una chica.
Y: Can she change it if it doesn't fit? | ¿La puede cambiar si no le queda?`,

  's-lost': `Te pasaste de parada :: Bajaste del colectivo y no reconocés nada. :: Señora
A: You look a bit lost. Can I help? | Parecés un poco perdido. ¿Puedo ayudar?
Y: Yes, please. I think I got off at the wrong stop. | Sí, por favor. Creo que me bajé en la parada equivocada.
A: Where are you trying to go? | ¿A dónde querés ir?
Y: I'm looking for the British Museum. | Estoy buscando el Museo Británico.
A: Go straight on and take the second street on the left. | Seguí derecho y tomá la segunda calle a la izquierda.
Y: Is it far from here? | ¿Queda lejos de acá?
A: No, it's about five minutes on foot. | No, son unos cinco minutos a pie.
Y: Thank you very much for your help. | Muchas gracias por la ayuda.`,

  's-restaurant': `La cuenta :: Terminaron de cenar. :: Mozo
A: Did you enjoy your meal? | ¿Disfrutaron la comida?
Y: Yes, it was delicious, thank you. | Sí, estaba riquísima, gracias.
A: Would you like to see the dessert menu? | ¿Quieren ver la carta de postres?
Y: No, thank you. I'm really full. | No, gracias. Estoy muy lleno.
A: Can I get you anything else? | ¿Les traigo algo más?
Y: Could we have the bill, please? ~ Can we have the bill, please? | ¿Nos trae la cuenta, por favor?
A: Of course. Here you are. | Claro. Acá tiene.
Y: Is service included in the price? | ¿El servicio está incluido en el precio?`,

  's-home': `El vuelo se atrasa :: En el aeropuerto, a punto de volver. :: Empleada
A: I'm afraid your flight is delayed. | Lamento informarle que su vuelo está demorado.
Y: Oh no. How long is the delay? | Uh, no. ¿De cuánto es la demora?
A: About two hours, because of the fog. | Unas dos horas, por la niebla.
Y: Which gate do we have to go to? | ¿A qué puerta tenemos que ir?
A: Gate fourteen, but not before six o'clock. | A la puerta catorce, pero no antes de las seis.
Y: I might miss my connection in Madrid. | Puede que pierda mi conexión en Madrid.
A: Don't worry. We'll help you if that happens. | No se preocupe. Lo ayudamos si pasa eso.
Y: Thank you. I'll wait in the café. | Gracias. Voy a esperar en el café.`,

  's-hotelproblem': `Mucho ruido :: Es medianoche y no podés dormir. :: Recepcionista
A: Reception. How can I help you? | Recepción. ¿En qué puedo ayudarlo?
Y: I'm sorry to bother you, but I can't sleep. | Perdón que lo moleste, pero no puedo dormir.
A: What seems to be the problem? | ¿Cuál es el problema?
Y: The people next door are making a lot of noise. | Los de al lado están haciendo mucho ruido.
A: I'm very sorry. I'll talk to them. | Lo siento mucho. Voy a hablar con ellos.
Y: Could I change rooms if it doesn't stop? | ¿Podría cambiar de habitación si no para?
A: Of course. We have a quiet room upstairs. | Claro. Tenemos una habitación tranquila arriba.
Y: Thank you. I'd really appreciate that. | Gracias. Se lo agradecería mucho.`,

  's-foodproblem': `Te cobran de más :: Te cobran algo que no pediste. :: Mozo
A: Here is your bill. | Acá tiene su cuenta.
Y: Excuse me, I think there's a mistake. | Disculpe, creo que hay un error.
A: Really? What's wrong with it? | ¿En serio? ¿Qué está mal?
Y: We didn't have any dessert. | No pedimos ningún postre.
A: Let me check. You're right, I'm sorry. | Déjeme revisar. Tiene razón, perdón.
Y: That's all right. Can you bring a new bill? ~ That's all right. Could you bring a new bill? | Está bien. ¿Puede traer una cuenta nueva?
A: Of course, and the coffees are free. | Claro, y los cafés son gratis.
Y: That's very kind of you. | Muy amable de su parte.`,

  's-shoes': `Sin el ticket :: Querés cambiar algo pero perdiste el comprobante. :: Vendedora
A: Have you got the receipt? | ¿Tiene el ticket?
Y: I'm afraid I've lost it. | Lamentablemente lo perdí.
A: When did you buy the boots? | ¿Cuándo compró las botas?
Y: I bought them on Saturday morning. | Las compré el sábado a la mañana.
A: Did you pay by card? | ¿Pagó con tarjeta?
Y: Yes, I can show you the payment on my phone. | Sí, le puedo mostrar el pago en mi teléfono.
A: That's fine. Would you like another pair? | Está bien. ¿Quiere otro par?
Y: I'd rather have my money back, if possible. | Preferiría que me devuelvan la plata, si se puede.`,

  's-pharmacy': `Turno con el médico :: Llamás al consultorio porque seguís mal. :: Secretaria
A: Good morning, doctor's surgery. | Buenos días, consultorio médico.
Y: Good morning. I'd like to make an appointment. | Buenos días. Quisiera sacar un turno.
A: What's the matter? | ¿Qué le pasa?
Y: I've had a bad cough for a week. | Hace una semana que tengo mucha tos.
A: Can you come this afternoon at four? | ¿Puede venir esta tarde a las cuatro?
Y: Yes, four o'clock is fine for me. | Sí, a las cuatro me viene bien.
A: Could you give me your name, please? | ¿Me da su nombre, por favor?
Y: It's Ana Lopez. L, O, P, E, Z. | Es Ana Lopez. L, O, P, E, Z.`,

  's-transport': `Alquilar una bicicleta :: Querés recorrer el parque. :: Encargado
A: Hello. Would you like to hire a bike? | Hola. ¿Querés alquilar una bicicleta?
Y: Yes, please. How much is it per hour? | Sí, por favor. ¿Cuánto sale la hora?
A: It's five pounds an hour or fifteen for the day. | Son cinco libras la hora o quince el día.
Y: I'll take it for the whole day. | La llevo por todo el día.
A: You have to bring it back before eight. | Tenés que devolverla antes de las ocho.
Y: Do I have to wear a helmet? | ¿Tengo que usar casco?
A: You don't have to, but you should. | No es obligatorio, pero deberías.
Y: Could you show me the way to the park? | ¿Me indicás cómo llegar al parque?`,

  's-phone': `Un cambio de horario :: Un compañero te llama y se escucha mal. :: Compañero
A: Hello? Can you hear me? | ¿Hola? ¿Me escuchás?
Y: Sorry, I can't hear you very well. | Perdón, no te escucho muy bien.
A: I'm on the train. Is that better? | Estoy en el tren. ¿Ahora mejor?
Y: A little. Could you speak a bit louder? | Un poco. ¿Podrías hablar un poco más fuerte?
A: The meeting is at three, not at two. | La reunión es a las tres, no a las dos.
Y: Did you say three o'clock? | ¿Dijiste a las tres?
A: That's right. Can you tell Tom? | Exacto. ¿Le podés avisar a Tom?
Y: Sure, I'll send him a message now. | Dale, le mando un mensaje ahora.`,

  's-paraphrase': `Colgar un cuadro :: Necesitás una herramienta y no sabés cómo se llama. :: Vendedor
A: Can I help you find anything? | ¿Te ayudo a encontrar algo?
Y: Yes, but I don't know the word in English. | Sí, pero no sé la palabra en inglés.
A: No problem. What do you need it for? | No hay problema. ¿Para qué lo necesitás?
Y: It's a thing that you use to hang a picture. | Es una cosa que se usa para colgar un cuadro.
A: Do you mean a nail or a hammer? | ¿Querés decir un clavo o un martillo?
Y: It's the one that you hit things with. | Es con lo que se golpean las cosas.
A: That's a hammer. They're over here. | Eso es un martillo. Están por acá.
Y: Great, now I know a new word. | Genial, ahora sé una palabra nueva.`,

  's-arrange': `Cambio de planes :: Tenés que mover una cena. :: Lucy
A: Are we still meeting on Friday? | ¿Seguimos quedando para el viernes?
Y: I'm really sorry, but I can't make it. | Lo siento mucho, pero no voy a poder.
A: Oh, what's happened? | Uh, ¿qué pasó?
Y: I have to work late that evening. | Tengo que trabajar hasta tarde esa noche.
A: Don't worry. What about Saturday? | No te preocupes. ¿Qué tal el sábado?
Y: Saturday is perfect. Where shall we meet? | El sábado es perfecto. ¿Dónde nos encontramos?
A: Let's meet outside the cinema at eight. | Encontrémonos en la puerta del cine a las ocho.
Y: Great, I'm looking forward to it. | Genial, tengo muchas ganas.`,

  's-advice': `Un amigo que quiere ahorrar :: Te cuenta que nunca llega a fin de mes. :: Martín
A: I never have any money at the end of the month. | Nunca me queda plata a fin de mes.
Y: Why don't you write down what you spend? | ¿Por qué no anotás lo que gastás?
A: I suppose I eat out too often. | Supongo que como afuera demasiado seguido.
Y: You should cook at home more often. | Deberías cocinar en casa más seguido.
A: But I don't know how to cook! | ¡Pero no sé cocinar!
Y: If I were you, I would learn some easy recipes. | Yo que vos, aprendería algunas recetas fáciles.
A: Could you teach me one? | ¿Me podrías enseñar una?
Y: Of course. Come round on Sunday. | Claro. Vení el domingo.`,

  's-imagine': `Ganar la lotería :: Charlan sobre qué harían con mucha plata. :: Sofía
A: What would you do if you won the lottery? | ¿Qué harías si ganaras la lotería?
Y: I would travel around the world. | Viajaría por todo el mundo.
A: Would you stop working? | ¿Dejarías de trabajar?
Y: I don't think so. I would get bored. | No creo. Me aburriría.
A: Where would you live? | ¿Dónde vivirías?
Y: If I could choose, I would live near the sea. | Si pudiera elegir, viviría cerca del mar.
A: And would you buy a big house? | ¿Y comprarías una casa grande?
Y: No, I would rather help my family. | No, preferiría ayudar a mi familia.`,

  's-doubt': `¿Vas a la fiesta? :: Te preguntan por tus planes y todavía no decidiste. :: Julia
A: What are you doing this weekend? | ¿Qué vas a hacer este fin de semana?
Y: I'm not sure yet. I might visit my parents. | Todavía no sé. Quizás visite a mis padres.
A: Are you coming to the party on Saturday? | ¿Venís a la fiesta el sábado?
Y: I may arrive late, but I'll try to go. | Puede que llegue tarde, pero voy a tratar de ir.
A: Do you think it will rain? | ¿Te parece que va a llover?
Y: It could rain, so take an umbrella. | Podría llover, así que llevá paraguas.
A: Will Pablo be there? | ¿Va a estar Pablo?
Y: I doubt it. He must be very busy. | Lo dudo. Debe estar muy ocupado.`,

  's-agree': `Después de la película :: Salen del cine y comentan. :: Nico
A: I thought the film was too long. | La película me pareció demasiado larga.
Y: So did I. I almost fell asleep. | A mí también. Casi me duermo.
A: The actors were great, though. | Igual, los actores estuvieron geniales.
Y: I agree with you about that. | En eso estoy de acuerdo con vos.
A: I didn't understand the ending. | No entendí el final.
Y: Neither did I. It was very strange. | Yo tampoco. Fue muy raro.
A: I wouldn't watch it again. | Yo no la volvería a ver.
Y: Really? I would, because the music was lovely. | ¿En serio? Yo sí, porque la música era preciosa.`,
};
