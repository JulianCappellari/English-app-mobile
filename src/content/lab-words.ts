// Fichas de las expresiones consultadas. Práctica: mismo formato que las estructuras.
import { TRANSLATION_WORDS } from './translation-review';

export interface WordSheet {
  en: string;
  es: string;
  note: string;
  /** Combinaciones naturales. */
  uses: string[];
  example: [string, string];
  practice: string;
}

export const SHEETS: WordSheet[] = [
  { en: "he's moving", es: 'se está mudando', note: 'move = mudarse; move house, move to Córdoba, move into a flat.', uses: ['move house', 'move to a city', 'move into a new flat'], example: ["He's moving to a smaller apartment.", 'Se muda a un departamento más chico.'],
    practice: `Mi amigo se está mudando a Rosario.|My friend is moving to Rosario.|is moving
Nos mudamos el mes que viene.|We are moving next month.|are moving` },
  { en: 'a smaller apartment', es: 'un departamento más chico', note: 'apartment (EE. UU.) = flat (Reino Unido). El comparativo va antes del sustantivo.', uses: ['a smaller place', 'a bigger flat'], example: ['We need a smaller apartment.', 'Necesitamos un departamento más chico.'],
    practice: `Busco un departamento más chico.|I am looking for a smaller apartment.~I am looking for a smaller flat.|smaller apartment/smaller flat
Prefiero un auto más chico.|I prefer a smaller car.|smaller car` },
  { en: 'live alone', es: 'vivir solo', note: 'alone = solo (sin compañía). along = a lo largo de. lonely = que se siente solo.', uses: ['live alone', 'on my own', 'feel lonely'], example: ['He has lived alone since 2020.', 'Vive solo desde 2020.'],
    practice: `Mi vecina vive sola.|My neighbour lives alone.~My neighbour lives on her own.|lives alone/on her own
No me gusta entrenar solo.|I do not like training alone.~I do not like training on my own.|alone/on my own
Vivo solo desde marzo.|I have lived alone since March.~I have been living alone since March.|alone/on my own` },
  { en: 'the kindest person', es: 'la persona más amable', note: 'kind → kinder → the kindest.', uses: ['kind to someone', "that's very kind of you"], example: ["She's the kindest person I know.", 'Es la persona más amable que conozco.'],
    practice: `Mi abuela era la persona más amable del barrio.|My grandmother was the kindest person in the neighbourhood.|the kindest person
Fue muy amable de tu parte.|That was very kind of you.|kind of you` },
  { en: 'on the other hand', es: 'en cambio / por otro lado', note: 'Opone dos ideas. En medio de la frase va entre comas.', uses: ['on the one hand… on the other hand'], example: ['My brother, on the other hand, loves cooking.', 'Mi hermano, en cambio, ama cocinar.'],
    practice: `Mi hermana, en cambio, odia viajar.|My sister, on the other hand, hates travelling.~On the other hand, my sister hates travelling.|on the other hand
El tren es lento; en cambio, es barato.|The train is slow; on the other hand, it is cheap.|on the other hand` },
  { en: 'get divorced', es: 'divorciarse', note: 'get divorced (como get married). divorce someone = divorciarse de alguien.', uses: ['get married', 'be divorced'], example: ['They got divorced last year.', 'Se divorciaron el año pasado.'],
    practice: `Mis tíos se divorciaron hace dos años.|My aunt and uncle got divorced two years ago.|got divorced
Ella no quiere divorciarse.|She does not want to get divorced.|get divorced` },
  { en: 'had already packed', es: 'ya había empacado', note: 'pack = empacar, hacer la valija. already va entre had y el participio.', uses: ['pack a suitcase', 'pack the boxes', 'unpack'], example: ['He had already packed his books.', 'Ya había empacado sus libros.'],
    practice: `Cuando me llamaste, ya había hecho la valija.|When you called me, I had already packed my suitcase.~When you called me, I had already packed.|had already packed
Mi amigo ya había empacado todo.|My friend had already packed everything.|had already packed` },
  { en: 'do the dishes', es: 'lavar los platos', note: 'dishes = platos (para lavar). plate = plato (uno), dish = plato de comida.', uses: ['do the dishes', 'wash the dishes', 'do the washing up'], example: ['We washed the dishes first.', 'Primero lavamos los platos.'],
    practice: `Hoy me toca lavar los platos.|Today I have to do the dishes.~I have to wash the dishes today.|dishes/washing up
Anoche nadie lavó los platos.|Nobody did the dishes last night.~Nobody washed the dishes last night.|dishes` },
  { en: 'tidy the attic', es: 'ordenar el altillo', note: 'tidy = ordenar; attic o loft = altillo. clean = limpiar.', uses: ['tidy up', 'tidy my room', 'in the attic'], example: ['We were tidying the attic.', 'Estábamos ordenando el altillo.'],
    practice: `Tengo que ordenar mi cuarto.|I have to tidy my room.~I have to tidy up my room.|tidy
Encontré fotos viejas en el altillo.|I found old photos in the attic.~I found some old photos in the loft.|attic/loft` },
  { en: 'get so scared that I dropped it', es: 'asustarse tanto que se me cae', note: '«Se me cayó» = I dropped it (la persona es el sujeto). so + adjetivo + that.', uses: ['get scared', 'drop something', 'so tired that'], example: ['I got so scared that I dropped my broom.', 'Me asusté tanto que se me cayó la escoba.'],
    practice: `Me asusté tanto que se me cayó el teléfono.|I got so scared that I dropped my phone.~I was so scared that I dropped my phone.|so scared ; dropped
Se me cayó el café.|I dropped my coffee.|dropped` },
  { en: 'mice', es: 'ratones', note: 'Plural irregular: one mouse, two mice.', uses: ['a mouse', 'mice in the kitchen'], example: ['There were mice in the kitchen.', 'Había ratones en la cocina.'],
    practice: `Encontramos ratones en el depósito.|We found mice in the storeroom.~We found some mice in the storeroom.|mice
Mi gato caza ratones.|My cat catches mice.~My cat hunts mice.|mice` },
  { en: 'luckily', es: 'por suerte', note: 'Va al principio, con coma.', uses: ['luckily', 'fortunately'], example: ["Luckily, it wasn't serious.", 'Por suerte no fue grave.'],
    practice: `Por suerte, no perdí el tren.|Luckily, I did not miss the train.~Fortunately, I did not miss the train.|luckily/fortunately
Por suerte, tenía batería.|Luckily, I had some battery.~Luckily, I had battery.|luckily/fortunately` },
  { en: 'unfortunately', es: 'por desgracia', note: 'El opuesto de luckily / fortunately.', uses: ['unfortunately', 'sadly'], example: ['Unfortunately, I had to stop.', 'Por desgracia tuve que parar.'],
    practice: `Por desgracia, el local estaba cerrado.|Unfortunately, the shop was closed.|unfortunately
Por desgracia, no puedo ir.|Unfortunately, I cannot go.|unfortunately` },
  { en: 'quit smoking', es: 'dejar de fumar', note: 'quit / stop / give up + -ing. start smoking again = volver a fumar (start over = empezar de cero).', uses: ['quit smoking', 'give up sugar', 'start smoking again'], example: ['He quit smoking ten years ago.', 'Dejó de fumar hace diez años.'],
    practice: `Mi papá dejó de fumar el año pasado.|My dad quit smoking last year.~My dad stopped smoking last year.~My dad gave up smoking last year.|quit smoking/stopped smoking/gave up smoking
No quiero volver a fumar.|I do not want to start smoking again.|start smoking again` },
  { en: 'take a basket', es: 'agarrar un canasto', note: 'basket = canasto; trolley (Reino Unido) o cart (EE. UU.) = carrito.', uses: ['take a basket', 'push a trolley'], example: ['Julia only took a basket.', 'Julia agarró solo un canasto.'],
    practice: `Agarré un canasto porque necesitaba pocas cosas.|I took a basket because I only needed a few things.~I took a basket because I needed few things.|took a basket
Llevá un carrito.|Take a trolley.~Take a cart.|trolley/cart` },
  { en: 'there was', es: 'había', note: '«Había» = there was (singular) / there were (plural).', uses: ['there was a queue', 'there were people'], example: ['There was a long queue.', 'Había una fila larga.'],
    practice: `Había un problema con mi tarjeta.|There was a problem with my card.|there was
Había una sola caja abierta.|There was only one checkout open.~There was only one till open.|there was` },
  { en: 'checkout', es: 'caja (de un negocio)', note: 'checkout o till = caja donde se paga. box = caja de cartón.', uses: ['at the checkout', 'self-checkout'], example: ['There was a queue at the checkout.', 'Había fila en la caja.'],
    practice: `Pagá en la caja, por favor.|Pay at the checkout, please.~Please pay at the till.|checkout/till
Había mucha gente en la caja.|There were a lot of people at the checkout.~There were many people at the till.|checkout/till` },
  { en: 'it fits me well', es: 'me queda bien de talle', note: 'fit = talle; suit = cómo te queda de lindo. El pasado puede ser fitted (Reino Unido) o fit (EE. UU.).', uses: ['fit well', 'it suits you'], example: ['The jacket fitted me well.', 'La campera me quedaba bien de talle.'],
    practice: `Estas zapatillas me quedan bien.|These trainers fit me well.~These sneakers fit me well.|fit me well
El vestido le quedaba lindísimo.|The dress really suited her.~The dress looked great on her.|suited/looked` },
  { en: 'besides', es: 'además', note: 'besides = además. beside = al lado de.', uses: ['besides, …', 'as well', 'in addition'], example: ["Besides, I don't have enough money.", 'Además, no tengo suficiente plata.'],
    practice: `Es tarde y, además, está lloviendo.|It is late and, besides, it is raining.~It is late and it is also raining.|besides/also
Además, el hotel era caro.|Besides, the hotel was expensive.~Also, the hotel was expensive.|besides/also/in addition` },
  { en: 'gorgeous', es: 'lindísimo, precioso', note: 'Más fuerte que beautiful; muy usado al hablar.', uses: ['look gorgeous', 'a gorgeous day'], example: ['It looked gorgeous.', 'Quedaba lindísimo.'],
    practice: `Hoy es un día precioso.|It is a gorgeous day today.~Today is a gorgeous day.|gorgeous
Esa campera es lindísima.|That jacket is gorgeous.|gorgeous` },
  { en: 'a bargain', es: 'una ganga, una oferta muy buena', note: 'Contable: a bargain, bargains. En general va sin the.', uses: ["it's a bargain", 'find a bargain', 'get a bargain'], example: ["Only twenty pounds? That's a bargain!", '¿Solo veinte libras? ¡Es una ganga!'],
    practice: `Conseguí esta campera a mitad de precio: fue una ganga.|I got this jacket half price: it was a bargain.~I got this jacket at half price: it was a bargain.|a bargain
Siempre encuentro ofertas en ese mercado.|I always find bargains at that market.~I always find bargains in that market.|find bargains
La computadora usada fue una ganga.|The second-hand computer was a bargain.~The used computer was a bargain.|a bargain` },
  { en: 'although', es: 'aunque', note: 'although + oración completa. despite / in spite of + sustantivo o -ing.', uses: ['although it was late', 'even though'], example: ["Although it was expensive, I bought it.", 'Aunque era caro, lo compré.'],
    practice: `Aunque estaba cansado, fui al gimnasio.|Although I was tired, I went to the gym.~I went to the gym although I was tired.|although/even though
Aunque llovía, salimos.|Although it was raining, we went out.~We went out although it was raining.|although/even though` },
  { en: 'according to', es: 'según', note: 'according to + persona o fuente, sin «told me» después: according to the saleswoman.', uses: ['according to the news', 'according to my boss'], example: ['According to the saleswoman, the sale ends on Sunday.', 'Según la vendedora, las rebajas terminan el domingo.'],
    practice: `Según mi profesor, estoy mejorando.|According to my teacher, I am improving.~I am improving, according to my teacher.|according to my teacher
Según el pronóstico, va a llover.|According to the forecast, it is going to rain.~According to the forecast, it will rain.|according to` },
  { en: "that's why", es: 'por eso', note: "that's why + consecuencia. because + causa.", uses: ["that's why", 'so'], example: ["The box was broken; that's why I went back.", 'La caja estaba rota; por eso volví.'],
    practice: `Mi teléfono se rompió; por eso no te llamé.|My phone broke; that is why I did not call you.|that is why
Quiero viajar, por eso estudio inglés.|I want to travel; that is why I study English.~I want to travel, that is why I am studying English.|that is why` },
  { en: 'come back', es: 'volver (hacia acá)', note: 'come back = regresar adonde está quien habla; go back = volver a otro lado.', uses: ['come back home', 'go back to the shop'], example: ["He hasn't come back yet.", 'Todavía no volvió.'],
    practice: `Mi mamá todavía no volvió.|My mum has not come back yet.|come back
Volvé temprano.|Come back early.|come back` },
  { en: 'a refund', es: 'un reintegro', note: 'ask for / get a refund. refund también es verbo.', uses: ['ask for a refund', 'get a refund', 'full refund'], example: ['I asked for a refund.', 'Pedí un reintegro.'],
    practice: `La caja estaba rota, así que pedí un reintegro.|The box was broken, so I asked for a refund.|asked for a refund
¿Me pueden devolver la plata?|Can I get a refund?~Could I have a refund?|refund` },
  { en: 'neither does Julia', es: 'Julia tampoco', note: 'Neither + auxiliar + sujeto, con el MISMO tiempo que la primera frase: I don’t… neither does she · I didn’t… neither did she.', uses: ['neither do I', "I don't either"], example: ["I don't have much money, and neither does Julia.", 'No tengo mucha plata y Julia tampoco.'],
    practice: `No tengo auto, y mi hermano tampoco.|I do not have a car, and neither does my brother.~I do not have a car, and my brother does not either.|neither does/does not either
No fui a la fiesta, y Pablo tampoco.|I did not go to the party, and neither did Pablo.~I did not go to the party, and Pablo did not either.|neither did/did not either
Nunca estuve en Japón. — Yo tampoco.|I have never been to Japan. Neither have I.~I have never been to Japan. Me neither.|neither have i/me neither` },
  { en: 'lend it', es: 'prestarlo', note: 'lend = prestar (doy); borrow = pedir prestado (recibo). Pasado: lent.', uses: ['lend it to me', 'lend someone money'], example: ['My grandfather lent it to her.', 'Mi abuelo se la prestó.'],
    practice: `Mi amigo me la prestó sin problemas.|My friend lent it to me without any problem.~My friend lent it to me with no problem.|lent it to me/lent me
¿Se lo prestás a Julia?|Will you lend it to Julia?~Can you lend it to Julia?|lend it to julia` },
  ...TRANSLATION_WORDS.map(({ sheet }) => sheet),
];

export const sheetFor = (title: string) => SHEETS.find((sheet) => sheet.en.toLowerCase() === title.toLowerCase());
