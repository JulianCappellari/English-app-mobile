// Tres escenas más para cada situación cotidiana (problemas, salud, transporte y teléfono). Mismo formato que situations.ts.
export const DAILY_DIALOGUES: Record<string, string[]> = {
  's-hotelproblem': [
    `Hace un frío terrible :: La calefacción de tu habitación no anda. :: Recepcionista
A: Reception. Good evening. | Recepción. Buenas noches.
Y: Good evening. The heating in my room isn't working. ~ Good evening. The heating in my room doesn't work. | Buenas noches. La calefacción de mi habitación no funciona.
A: I'm sorry. Have you tried turning it on again? | Disculpe. ¿Probó encenderla otra vez?
Y: Yes, I've tried several times. ~ Yes, I have tried many times. | Sí, probé varias veces.
A: Someone will come up in ten minutes. | En diez minutos sube alguien.
Y: Could I have an extra blanket while I wait? ~ Can I have an extra blanket while I wait? | ¿Me puede dar una frazada más mientras espero?
A: Of course. Anything else? | Claro. ¿Algo más?
Y: No, that's all for now. ~ No, that's everything for now. | No, eso es todo por ahora.`,
    `El wifi no anda :: Tenés que mandar un trabajo y no hay conexión. :: Encargado
A: Hello. How can I help? | Hola. ¿En qué puedo ayudar?
Y: I can't connect to the internet in my room. | No puedo conectarme a internet en mi habitación.
A: Are you using the right password? | ¿Está usando la contraseña correcta?
Y: I think so. It worked yesterday. ~ I think so. It was working yesterday. | Creo que sí. Ayer funcionaba.
A: There's a problem on the third floor today. | Hoy hay un problema en el tercer piso.
Y: I have to send some work this evening. ~ I need to send some work this evening. | Tengo que mandar un trabajo esta tarde.
A: You can use the computer in the lounge. | Puede usar la computadora de la sala.
Y: That's a good idea. Is it free? | Es una buena idea. ¿Está libre?`,
    `La habitación está sucia :: Volvés a la tarde y nadie limpió. :: Recepcionista
A: Did you have a nice day? | ¿Tuvo un lindo día?
Y: Yes, but nobody has cleaned my room. ~ Yes, but no one has cleaned my room. | Sí, pero nadie limpió mi habitación.
A: I'm terribly sorry about that. | Le pido mil disculpas.
Y: There are no clean towels either. ~ There aren't any clean towels either. | Tampoco hay toallas limpias.
A: I'll send someone right now. | Mando a alguien ahora mismo.
Y: Thank you. I'll wait in the bar. | Gracias. Voy a esperar en el bar.
A: Your drink is on us. | La bebida corre por cuenta nuestra.
Y: That's very kind. I'll have an orange juice. ~ That's very kind. I'll have an orange juice, please. | Muy amable. Voy a tomar un jugo de naranja.`,
  ],
  's-foodproblem': [
    `La comida tarda demasiado :: Pediste hace cuarenta minutos. :: Moza
A: Is everything all right here? | ¿Está todo bien por acá?
Y: We've been waiting for forty minutes. ~ We've been waiting forty minutes. | Hace cuarenta minutos que estamos esperando.
A: I'm very sorry. The kitchen is really busy tonight. | Mil disculpas. La cocina está a full esta noche.
Y: How much longer will it be? ~ How much longer is it going to be? | ¿Cuánto más va a tardar?
A: About ten more minutes. | Unos diez minutos más.
Y: Could you bring us some bread while we wait? ~ Can you bring us some bread while we wait? | ¿Nos puede traer un poco de pan mientras esperamos?
A: Of course, and some olives too. | Claro, y unas aceitunas también.
Y: Thank you. That's very nice of you. | Gracias. Muy amable de su parte.`,
    `La carne está cruda :: Cortás el plato y no está hecho. :: Mozo
A: How is your food? | ¿Qué tal la comida?
Y: I'm afraid this meat isn't cooked. ~ I'm afraid this meat is not cooked. | Lamento decirle que esta carne está cruda.
A: Oh, I do apologise. Shall I take it back? | Uh, le pido disculpas. ¿Me la llevo?
Y: Yes, please. I like it well done. ~ Yes, please. I like it well cooked. | Sí, por favor. Me gusta bien cocida.
A: Of course. Would you like something else instead? | Claro. ¿Prefiere otra cosa?
Y: No, the same dish is fine. | No, el mismo plato está bien.
A: It won't take long. | No va a tardar.
Y: Can I have another drink, please? ~ Could I have another drink, please? | ¿Me trae otra bebida, por favor?`,
    `Falta un cubierto y algo más :: La mesa no está bien puesta. :: Moza
A: Here is your soup. | Acá tiene su sopa.
Y: Excuse me, I haven't got a spoon. ~ Excuse me, I don't have a spoon. | Disculpe, no tengo cuchara.
A: Sorry! Here you are. | ¡Perdón! Acá tiene.
Y: Thanks. This glass is a bit dirty too. ~ Thank you. This glass is a little dirty too. | Gracias. Este vaso también está un poco sucio.
A: I'll change it straight away. | Se lo cambio enseguida.
Y: Could you also bring some salt? ~ Can you also bring some salt? | ¿Podría traer también un poco de sal?
A: Of course. Enjoy your meal. | Claro. Buen provecho.
Y: Thank you. It smells delicious. | Gracias. Huele riquísimo.`,
  ],
  's-shoes': [
    `La campera tiene una falla :: La usaste una vez y se rompió el cierre. :: Vendedor
A: Hello. What seems to be the problem? | Hola. ¿Cuál es el problema?
Y: The zip on this jacket is broken. ~ The zip of this jacket is broken. | El cierre de esta campera está roto.
A: When did you buy it? | ¿Cuándo la compraste?
Y: I bought it two days ago. ~ I got it two days ago. | La compré hace dos días.
A: Do you want the same one again? | ¿Querés la misma otra vez?
Y: Yes, if you've got it in my size. ~ Yes, if you have it in my size. | Sí, si la tenés en mi talle.
A: I'm afraid we only have it in green. | Lamentablemente solo la tenemos en verde.
Y: Then I'd rather have a refund. ~ Then I would prefer a refund. | Entonces prefiero que me devuelvan la plata.`,
    `Un regalo repetido :: Te regalaron algo que ya tenías. :: Vendedora
A: Can I help you with that? | ¿Te ayudo con eso?
Y: Yes. This was a present, but I already have one. ~ Yes. It was a present, but I've already got one. | Sí. Fue un regalo, pero ya tengo uno.
A: Have you got the gift receipt? | ¿Tenés el ticket de cambio?
Y: Yes, it's in the bag. | Sí, está en la bolsa.
A: You can choose something with the same price. | Podés elegir algo del mismo precio.
Y: Can I get a scarf and pay the difference? ~ Could I get a scarf and pay the difference? | ¿Puedo llevar una bufanda y pagar la diferencia?
A: Of course. It's three pounds more. | Claro. Son tres libras más.
Y: That's fine. Here you are. ~ That's OK. Here you go. | Está bien. Acá tenés.`,
    `Compra por internet :: Te mandaron el color equivocado. :: Empleada
A: Customer service. How can I help? | Atención al cliente. ¿En qué puedo ayudar?
Y: I ordered a blue bag, but I received a red one. ~ I ordered a blue bag, but I got a red one. | Pedí un bolso azul, pero me llegó uno rojo.
A: I'm sorry. Have you opened it? | Disculpe. ¿Lo abrió?
Y: Yes, but I haven't used it. | Sí, pero no lo usé.
A: You can return it for free. | Puede devolverlo sin costo.
Y: When will I get the right one? ~ When am I going to get the right one? | ¿Cuándo me va a llegar el correcto?
A: Probably on Thursday. | Probablemente el jueves.
Y: Could you send me an email to confirm it? ~ Can you send me an email to confirm it? | ¿Me podrían mandar un correo para confirmarlo?`,
  ],
  's-pharmacy': [
    `Dolor de panza :: Algo te cayó mal anoche. :: Farmacéutico
A: Good morning. How can I help? | Buenos días. ¿En qué puedo ayudar?
Y: I've had a stomach ache since last night. ~ I've had stomach ache since last night. | Me duele la panza desde anoche.
A: Have you eaten anything unusual? | ¿Comió algo fuera de lo común?
Y: I had some fish at a street market. ~ I ate some fish at a street market. | Comí pescado en una feria.
A: Drink plenty of water and take these. | Tome mucha agua y tome estas.
Y: How many should I take a day? ~ How many do I have to take a day? | ¿Cuántas tengo que tomar por día?
A: Two a day, one in the morning and one at night. | Dos por día, una a la mañana y otra a la noche.
Y: And if I don't feel better tomorrow? | ¿Y si mañana no me siento mejor?`,
    `Una alergia :: Tenés los ojos irritados y no parás de estornudar. :: Farmacéutica
A: You don't look very well. | No tiene muy buena cara.
Y: I can't stop sneezing and my eyes hurt. | No puedo parar de estornudar y me duelen los ojos.
A: Are you allergic to anything? | ¿Es alérgico a algo?
Y: I think I'm allergic to cats. | Creo que soy alérgico a los gatos.
A: These pills should help. | Estas pastillas deberían ayudar.
Y: Will they make me sleepy? ~ Are they going to make me sleepy? | ¿Me van a dar sueño?
A: Not these ones. You can drive after taking them. | Estas no. Puede manejar después de tomarlas.
Y: Great. I'll take one box, please. ~ Great. I'll have one box, please. | Genial. Llevo una caja, por favor.`,
    `En el consultorio :: La médica te revisa. :: Médica
A: So, what's the problem? | Bueno, ¿qué le pasa?
Y: I've had a temperature for two days. ~ I've had a fever for two days. | Hace dos días que tengo fiebre.
A: Does your throat hurt when you swallow? | ¿Le duele la garganta al tragar?
Y: Yes, and I feel very weak. ~ Yes, and I feel really weak. | Sí, y me siento muy débil.
A: You've got an infection. You need to rest. | Tiene una infección. Necesita descansar.
Y: Can I go to work tomorrow? ~ Could I go to work tomorrow? | ¿Puedo ir a trabajar mañana?
A: No, you should stay at home for three days. | No, debería quedarse en casa tres días.
Y: All right. Could you write me a note? ~ OK. Can you write me a note? | Está bien. ¿Me podría hacer un certificado?`,
  ],
  's-transport': [
    `Perdiste el tren :: Llegaste al andén y ya se había ido. :: Empleado
A: Can I help you? | ¿Puedo ayudarlo?
Y: I've just missed the train to Oxford. | Acabo de perder el tren a Oxford.
A: There's another one in half an hour. | Hay otro en media hora.
Y: Can I use the same ticket? ~ Could I use the same ticket? | ¿Puedo usar el mismo pasaje?
A: Yes, you can. It leaves from platform six. | Sí, puede. Sale del andén seis.
Y: Is it a direct train? | ¿Es un tren directo?
A: No, you have to change once. | No, tiene que hacer una combinación.
Y: Where do I have to change? ~ Where do I need to change? | ¿Dónde tengo que hacer la combinación?`,
    `Pedir un taxi :: Es tarde y ya no pasan colectivos. :: Operadora
A: City Taxis, good evening. | City Taxis, buenas noches.
Y: Good evening. I need a taxi, please. ~ Good evening. I'd like a taxi, please. | Buenas noches. Necesito un taxi, por favor.
A: Where are you now? | ¿Dónde está ahora?
Y: I'm outside the theatre, next to the fountain. | Estoy afuera del teatro, al lado de la fuente.
A: And where are you going? | ¿Y a dónde va?
Y: I'm going to Park Road, number twenty. | Voy a Park Road, número veinte.
A: The car will be there in eight minutes. | El auto llega en ocho minutos.
Y: Can I pay the driver by card? ~ Could I pay the driver by card? | ¿Le puedo pagar al chofer con tarjeta?`,
    `Alquilar un auto :: Querés pasar el fin de semana fuera de la ciudad. :: Empleada
A: Hello. Do you have a booking? | Hola. ¿Tiene reserva?
Y: No, I don't. I'd like to hire a small car. ~ No. I'd like to rent a small car. | No. Quisiera alquilar un auto chico.
A: For how many days? | ¿Por cuántos días?
Y: From Friday to Monday. | De viernes a lunes.
A: Can I see your driving licence? | ¿Puedo ver su registro?
Y: Here you are. Is the insurance included? ~ Here you are. Is insurance included? | Acá tiene. ¿El seguro está incluido?
A: Yes, but you have to pay for the petrol. | Sí, pero la nafta la paga usted.
Y: Do I have to bring it back full? ~ Do I need to return it full? | ¿Tengo que devolverlo con el tanque lleno?`,
  ],
  's-phone': [
    `Número equivocado :: Llamás a un amigo y atiende otra persona. :: Desconocida
A: Hello? | ¿Hola?
Y: Hi. Can I speak to Marcos, please? ~ Hello. Could I speak to Marcos, please? | Hola. ¿Puedo hablar con Marcos, por favor?
A: There's no Marcos here. | Acá no hay ningún Marcos.
Y: Sorry, I think I've got the wrong number. ~ Sorry, I think I have the wrong number. | Perdón, creo que me equivoqué de número.
A: What number did you call? | ¿A qué número llamó?
Y: I wanted to call five two one, eight six. | Quería llamar al cinco dos uno, ocho seis.
A: You made a mistake with the last number. | Se equivocó en el último número.
Y: I'm very sorry to bother you. ~ I'm really sorry to bother you. | Perdón por la molestia.`,
    `Cambiar un turno :: No vas a llegar a la hora acordada. :: Secretaria
A: Doctor Brown's office, good morning. | Consultorio del doctor Brown, buenos días.
Y: Good morning. I'm calling about my appointment. | Buenos días. Llamo por mi turno.
A: Yes, it's today at eleven, isn't it? | Sí, es hoy a las once, ¿no?
Y: That's right, but I'm going to be late. ~ That's right, but I'll be late. | Así es, pero voy a llegar tarde.
A: Would you prefer to come tomorrow? | ¿Prefiere venir mañana?
Y: Yes, if you have time in the afternoon. | Sí, si tienen lugar a la tarde.
A: Tomorrow at four is free. | Mañana a las cuatro está libre.
Y: That's perfect. Thank you for your help. ~ Perfect. Thanks for your help. | Perfecto. Gracias por la ayuda.`,
    `Te dejan un recado :: Atendés el teléfono de tu compañera. :: Señor
A: Hello, is that Sara? | Hola, ¿habla Sara?
Y: No, she isn't here at the moment. | No, ella no está en este momento.
A: Do you know when she'll be back? | ¿Sabés cuándo vuelve?
Y: She should be back around six. ~ She should be back at about six. | Debería volver a eso de las seis.
A: Could you give her a message? | ¿Le podrías dar un mensaje?
Y: Of course. Let me get a pen. | Claro. Dejame buscar una lapicera.
A: Tell her that the class is on Monday. | Decile que la clase es el lunes.
Y: OK, I'll tell her when she arrives. ~ All right, I'll tell her when she gets here. | Dale, le aviso cuando llegue.`,
  ],
};
