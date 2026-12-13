// Dos situaciones nuevas y una frase trampa por cada falso amigo (primera mitad; la segunda en -2).
// Material propio, sin revisión de un hablante nativo.
//
// Por ficha, después de «@id»:
//   inglés|español con [lo que significa|lo que parece]     ← situación 2
//   inglés|español con [lo que significa|lo que parece]     ← situación 3
//   lo que querés decir|inglés con [mal usado|bien dicho]   ← trampa (falta si no hay calco directo)

export const CONTEXTS_A = `
@actually
I thought it was free, but it actually costs ten dollars.|Pensé que era gratis, pero [en realidad|actualmente] cuesta diez dólares.
She looks shy, but she's actually very funny.|Parece tímida, pero [en realidad|actualmente] es muy graciosa.
Actualmente vivo en Rosario.|I [actually|currently] live in Rosario.
@currently
The server is currently down.|El servidor está caído [en este momento|corrientemente].
We're currently looking for a new developer.|[Actualmente|Habitualmente] estamos buscando un nuevo programador.
Normalmente ceno tarde.|I [currently|usually] have dinner late.
@eventually
He trained for years and eventually ran a marathon.|Entrenó durante años y [con el tiempo|de vez en cuando] corrió una maratón.
The bus was late, but it eventually arrived.|El colectivo se demoró, pero [al final|de vez en cuando] llegó.
De vez en cuando trabajo los sábados.|I [eventually|occasionally] work on Saturdays.
@embarrassed
I was so embarrassed that my face turned red.|Me dio tanta [vergüenza|panza de embarazo] que me puse colorado.
Don't be embarrassed to ask questions.|No te dé [vergüenza|embarazo] hacer preguntas.
Mi hermana está embarazada de tres meses.|My sister is three months [embarrassed|pregnant].
@sensible
Saving part of your salary is a sensible idea.|Ahorrar una parte del sueldo es una idea [sensata|sensible].
Wear sensible shoes for the tour.|Ponete zapatos [prácticos|sensibles] para el recorrido.
Es un chico muy sensible: llora con las películas.|He's a very [sensible|sensitive] boy: he cries at films.
@sensitive
This toothpaste is for sensitive teeth.|Esta pasta es para dientes [sensibles|sensatos].
Money is a sensitive subject in my family.|La plata es un tema [delicado|sensato] en mi familia.
Fue una decisión muy sensata.|It was a very [sensitive|sensible] decision.
@assist
A nurse assisted the doctor during the operation.|Una enfermera [ayudó al médico|asistió como público] durante la operación.
Our team can assist you with the installation.|Nuestro equipo puede [ayudarte con|presenciar] la instalación.
Voy a asistir a la clase de inglés.|I'm going to [assist|attend] the English class.
@attend
Over two hundred people attended the conference.|Más de doscientas personas [asistieron a|atendieron] la conferencia.
Do you have to attend the Monday meeting?|¿Tenés que [ir a|atender] la reunión del lunes?
El mozo nos atendió muy rápido.|The waiter [attended|served] us very quickly.
@realize
I didn't realize it was so late.|No [me di cuenta de|realicé] que era tan tarde.
She finally realized her dream of opening a bakery.|Por fin [cumplió|se dio cuenta de] su sueño de abrir una panadería.
Tenemos que realizar varias pruebas.|We have to [realize|carry out] several tests.
@pretend
She pretended to be asleep.|[Fingió estar|Pretendió estar] dormida.
Let's pretend this is a real job interview.|[Hagamos de cuenta|Pretendamos] que es una entrevista de verdad.
Pretendo terminar el curso este año.|I [pretend|intend] to finish the course this year.
@intend
We didn't intend to stay so long.|No [teníamos pensado|intentamos] quedarnos tanto.
How do you intend to pay for the trip?|¿Cómo [pensás|intentás] pagar el viaje?
Intenté abrir la puerta, pero estaba trabada.|I [intended|tried] to open the door, but it was stuck.
@library
The university library is open until midnight.|La [biblioteca|librería] de la universidad abre hasta medianoche.
This library makes it easy to draw charts.|Esta [librería de código|librería comercial] facilita hacer gráficos.
Compré una lapicera en la librería de la esquina.|I bought a pen at the [library|bookshop] on the corner.
@carpet
We need to clean the carpet in the living room.|Hay que limpiar la [alfombra|carpeta] del living.
The cat is sleeping on the carpet.|El gato está durmiendo en la [alfombra|carpeta].
Guardé el contrato en una carpeta azul.|I kept the contract in a blue [carpet|folder].
@success
Her first book was a huge success.|Su primer libro fue un gran [éxito|suceso].
Practice is the key to success.|La práctica es la clave del [éxito|suceso].
Fue un suceso muy extraño en el barrio.|It was a very strange [success|event] in the neighbourhood.
@exit
Take the next exit on the right.|Tomá la próxima [salida|éxito] a la derecha.
Press the button to exit the program.|Apretá el botón para [salir del|tener éxito con el] programa.
La fiesta fue todo un éxito.|The party was a complete [exit|success].
@parents
My parents are coming for dinner tonight.|Mis [padres|parientes] vienen a cenar esta noche.
The school sent a letter to all the parents.|La escuela mandó una carta a todos los [padres|parientes].
Tengo parientes en España.|I have [parents|relatives] in Spain.
@notice
There's a notice on the door about the water cut.|Hay un [aviso|noticia] en la puerta sobre el corte de agua.
I noticed that you've had a haircut.|[Noté|Noticié] que te cortaste el pelo.
Tengo una buena noticia para vos.|I have some good [notice|news] for you.
@advice
Let me give you a piece of advice.|Te voy a dar un [consejo|aviso].
I took my trainer's advice and rested.|Seguí el [consejo|aviso] de mi entrenador y descansé.
Pusieron un aviso de tormenta.|They put out a storm [advice|warning].
@advertise
The company advertised the job on its website.|La empresa [publicó un aviso del|advirtió sobre el] puesto en su página.
It's expensive to advertise on television.|Es caro [hacer publicidad|advertir] en televisión.
Te advierto que el piso está mojado.|I [advertise|warn] you that the floor is wet.
@support
This browser doesn't support the new format.|Este navegador no [es compatible con el|se aguanta el] formato nuevo.
Which team do you support?|¿De qué equipo [sos hincha|te aguantás]?
No soporto el ruido de la obra.|I can't [support|stand] the noise from the building site.
@record
Keep a record of your expenses.|Llevá un [registro|recuerdo] de tus gastos.
She recorded a video of the baby's first steps.|[Grabó|Recordó] un video de los primeros pasos del bebé.
No me acuerdo de su nombre.|I can't [record|remember] his name.
@resume
The match resumed after the rain stopped.|El partido [se reanudó|se resumió] cuando paró de llover.
I'd like to resume my piano lessons.|Me gustaría [retomar|resumir] mis clases de piano.
¿Podés resumir el informe en una página?|Can you [resume|summarize] the report in one page?
@remove
Please remove your shoes before entering.|Por favor, [sacate|revolvé] los zapatos antes de entrar.
He removed the file from the folder.|[Quitó|Revolvió] el archivo de la carpeta.
Revolvé la sopa cada cinco minutos.|[Remove|Stir] the soup every five minutes.
@large
I'd like a large coffee, please.|Quiero un café [grande|largo], por favor.
A large number of users reported the bug.|Un [gran|largo] número de usuarios reportó el error.
Fue un viaje muy largo.|It was a very [large|long] journey.
@rare
This is a rare species of bird.|Es una especie de ave [poco común|rara en el sentido de sospechosa].
I'd like my steak rare, please.|Quiero el bife [jugoso|extraño], por favor.
Me pasó algo muy raro anoche.|Something very [rare|strange] happened to me last night.
@strange
There's a strange smell in the kitchen.|Hay un olor [raro|extranjero] en la cocina.
It feels strange to work from home.|Se siente [raro|extranjero] trabajar desde casa.
Estudio una lengua extranjera.|I'm studying a [strange|foreign] language.
@career
He ended his football career at thirty-five.|Terminó su [carrera profesional|carrera universitaria] de futbolista a los treinta y cinco.
A career change can be scary.|Cambiar de [rumbo profesional|carrera universitaria] puede dar miedo.
Estoy cursando la carrera de Derecho.|I'm doing a law [career|degree].
@college
Many students work while they're at college.|Muchos estudiantes trabajan mientras están en la [universidad|escuela].
My brother is the first in our family to go to college.|Mi hermano es el primero de la familia en ir a la [universidad|escuela primaria].
Mi hija va al colegio a las ocho.|My daughter goes to [college|school] at eight.
@application
Applications close on Friday.|Las [postulaciones|aplicaciones de celular] cierran el viernes.
Your visa application has been approved.|Aprobaron tu [solicitud|aplicación] de visa.
@applicant
Each applicant must send a recent photo.|Cada [postulante|aplicador] tiene que mandar una foto reciente.
She was the strongest applicant.|Fue la [candidata|aplicadora] más fuerte.
El aplicador del producto usa guantes.|The [applicant|person applying the product] wears gloves.
@comprehensive
We offer comprehensive insurance.|Ofrecemos un seguro [contra todo riesgo|comprensivo con el cliente].
This is a comprehensive guide to the city.|Es una guía [muy completa|comprensiva] de la ciudad.
Mi jefe es muy comprensivo.|My boss is very [comprehensive|understanding].
@compromise
Marriage is often about compromise.|El matrimonio suele tratarse de [ceder de los dos lados|cumplir compromisos].
A weak password can compromise your account.|Una contraseña débil puede [poner en riesgo|comprometer a una cita] tu cuenta.
Esta noche tengo un compromiso.|I have a [compromise|commitment] tonight.
@lecture
The lecture lasted two hours.|La [clase magistral|lectura] duró dos horas.
My dad gave me a lecture about money.|Mi papá me dio un [sermón|texto para leer] sobre la plata.
La lectura es mi pasatiempo favorito.|[Lecture|Reading] is my favourite hobby.
@faculty
All faculty members attended the ceremony.|Todo el [cuerpo docente|edificio de la facultad] asistió a la ceremonia.
The patient lost the faculty of speech.|El paciente perdió la [capacidad|facultad universitaria] del habla.
Estudio en la Facultad de Medicina.|I study at the [Faculty|School] of Medicine.
@tuition
The scholarship covers tuition and books.|La beca cubre la [matrícula|intuición] y los libros.
I'm taking private tuition in maths.|Estoy tomando [clases particulares|intuición] de matemática.
Mi intuición me dice que no.|My [tuition|intuition] tells me no.
@degree
It's thirty degrees outside.|Afuera hacen treinta [grados|títulos].
You need a degree to apply for this job.|Necesitás un [título|grado de temperatura] para postularte.
Cursar la carrera me llevó seis años.|My [degree|studies] took me six years.
@major
Traffic is a major problem in this city.|El tráfico es un problema [muy grave|mayor de edad] en esta ciudad.
She changed her major to biology.|Cambió su [especialidad|mayoría de edad] a biología.
Ya soy mayor de edad.|I'm already [major|an adult].
@principal
The principal reason is the cost.|El motivo [principal|de un príncipe] es el costo.
The principal called my parents.|El [director de la escuela|príncipe] llamó a mis padres.
El príncipe vive en ese castillo.|The [principal|prince] lives in that castle.
@facilities
The hotel has conference facilities.|El hotel tiene [instalaciones|facilidades de pago] para conferencias.
The new facilities include a pool.|Las nuevas [instalaciones|facilidades] incluyen una pileta.
La tienda ofrece facilidades de pago.|The shop offers [facilities|payment options].
@editor
The editor asked me to cut two paragraphs.|El [redactor jefe|sello editorial] me pidió que sacara dos párrafos.
I use a free photo editor.|Uso un [editor|sello editorial] de fotos gratuito.
La editorial publicará mi libro.|The [editor|publisher] will publish my book.
@commodity
Coffee is traded as a commodity.|El café se comercializa como [materia prima|comodidad].
Time is a precious commodity.|El tiempo es un [bien|confort] muy preciado.
Me encanta la comodidad de este sillón.|I love the [commodity|comfort] of this armchair.
@prospect
I'm excited about the prospect of living abroad.|Me entusiasma la [posibilidad|folletería] de vivir afuera.
The salesman called three prospects today.|El vendedor llamó hoy a tres [posibles clientes|prospectos de remedios].
Leé el prospecto antes de tomar el remedio.|Read the [prospect|patient information leaflet] before taking the medicine.
@contest
He won first prize in a photo contest.|Ganó el primer premio en un [concurso|contexto] de fotos.
They decided to contest the fine.|Decidieron [apelar|contestar el mensaje de] la multa.
No me contestó el mensaje.|She didn't [contest|answer] my message.
@qualification
She has a teaching qualification.|Tiene un [título habilitante|puntaje de examen] docente.
We accepted the offer without qualification.|Aceptamos la oferta sin [condiciones|calificaciones].
Saqué una buena calificación en el examen.|I got a good [qualification|mark] in the exam.
@grade
My son is in the third grade.|Mi hijo está en tercer [año de la primaria|nota].
The teacher is grading our essays.|La profesora está [corrigiendo y poniendo nota a|graduando] nuestros ensayos.
Hoy hacen veinte grados.|It's twenty [grades|degrees] today.
@policy
The shop has a strict return policy.|La tienda tiene una [política|policía] de devoluciones estricta.
My insurance policy covers theft.|Mi [póliza|policía] de seguro cubre robos.
Tuvimos que llamar a la policía.|We had to call the [policy|police].
@politics
She studied politics at university.|Estudió [ciencia política|reglamentos] en la universidad.
I'm tired of office politics.|Estoy cansado de las [internas|políticas escritas] de la oficina.
La empresa cambió sus políticas de envío.|The company changed its shipping [politics|policies].
@corporation
The corporation has offices in forty countries.|La [gran empresa|asociación civil] tiene oficinas en cuarenta países.
Small shops can't compete with big corporations.|Los comercios chicos no pueden competir con las grandes [empresas|asociaciones].
Trabajo como voluntario en una asociación de vecinos.|I volunteer for a neighbourhood [corporation|association].
@presume
I presume you've already had lunch.|[Supongo|Presumo ante todos] que ya almorzaste.
Everyone is presumed innocent until proven guilty.|Toda persona se [presume|jacta] inocente hasta que se demuestre lo contrario.
Le encanta presumir de su auto nuevo.|He loves to [presume|show off] his new car.
@execute
The program failed to execute the command.|El programa no pudo [ejecutar|llevar al patíbulo] el comando.
The architect designed it and a local firm executed the work.|El arquitecto lo diseñó y una empresa local [realizó|ajustició] la obra.
Ejecutó la pieza de piano de maravilla.|She [executed|performed] the piano piece beautifully.
@deploy
The army deployed troops to the area.|El ejército [desplegó|retiró] tropas en la zona.
The airbag didn't deploy in the crash.|El airbag no [se activó|se apagó] en el choque.
@default
English is the default language of the app.|El inglés es el idioma [predeterminado|defectuoso] de la app.
The country defaulted on its debt.|El país [dejó de pagar|le encontró defectos a] su deuda.
Este televisor tiene un defecto de fábrica.|This TV has a factory [default|defect].
@sympathetic
My manager was very sympathetic about my situation.|Mi jefa fue muy [comprensiva|simpática] con mi situación.
He gave me a sympathetic smile.|Me dedicó una sonrisa [de apoyo|de simpatía].
Tu primo es muy simpático.|Your cousin is very [sympathetic|nice].
@deception
The whole story was a cruel deception.|Toda la historia fue un [engaño|decepción] cruel.
He obtained the money by deception.|Consiguió la plata mediante [engaños|decepciones].
La película fue una decepción.|The film was a [deception|disappointment].
@disappointment
To my great disappointment, the show was cancelled.|Para mi gran [decepción|engaño], suspendieron el show.
She couldn't hide her disappointment.|No pudo ocultar su [desilusión|engaño].
Todo fue un engaño para sacarle plata.|It was all a [disappointment|deception] to get money out of him.
@disgust
She walked out in disgust.|Se fue [asqueada|disgustada porque estaba triste].
The smell of rotten eggs filled me with disgust.|El olor a huevo podrido me dio [asco|disgusto].
Perder el trabajo le causó un gran disgusto.|Losing her job caused her great [disgust|upset].
@distress
The animal was clearly in distress.|El animal estaba claramente [sufriendo|estresado por el trabajo].
The ship sent a distress signal.|El barco envió una señal de [socorro|estrés].
El estrés del trabajo no me deja dormir.|Work [distress|stress] keeps me awake.
@disgrace
Losing is not a disgrace.|Perder no es ninguna [vergüenza|desgracia].
The way they treat those animals is a disgrace.|Cómo tratan a esos animales es una [vergüenza|desgracia].
Sufrieron una desgracia: se les quemó la casa.|They suffered a [disgrace|tragedy]: their house burned down.
@misery
The war brought misery to thousands of families.|La guerra trajo [sufrimiento|miseria económica] a miles de familias.
My back pain is making my life a misery.|El dolor de espalda me está haciendo la vida [imposible|miserable de plata].
En ese barrio se vive en la pobreza.|People in that area live in [misery|poverty].
@miserable
It was a cold, miserable afternoon.|Fue una tarde fría y [deprimente|tacaña].
I feel miserable when I have the flu.|Me siento [fatal|miserable de avaro] cuando tengo gripe.
Mi tío es tan miserable que no invita ni un café.|My uncle is so [miserable|mean] that he won't even buy you a coffee.
@character
Living abroad builds character.|Vivir en el exterior forja el [carácter|personaje].
The password must have at least eight characters.|La contraseña debe tener al menos ocho [caracteres|personajes].
Mi hermano tiene mal carácter.|My brother has a bad [character|temper].
@temper
My boss has a terrible temper.|Mi jefe tiene un [genio|temperatura] terrible.
She lost her temper and shouted at everyone.|Perdió la [paciencia|temperatura] y les gritó a todos.
La temperatura va a subir mañana.|The [temper|temperature] will rise tomorrow.
@confidence
He answered with confidence.|Respondió con [seguridad|confidencias].
I have complete confidence in my team.|Tengo total [confianza|confidencia] en mi equipo.
Te voy a contar una confidencia.|I'm going to tell you a [confidence|secret].
@confident
I'm confident that we'll win.|Estoy [seguro|confidente] de que vamos a ganar.
She's a confident speaker.|Habla en público con mucha [seguridad|complicidad].
Mi hermana es mi confidente.|My sister is my [confident|confidant].
@apology
Please accept my apology for the delay.|Te pido que aceptes mis [disculpas|apologías] por la demora.
The newspaper published an apology.|El diario publicó una [disculpa|apología].
Lo acusaron de apología de la violencia.|He was accused of [apology|advocacy] of violence.
@apologize
You should apologize to your sister.|Deberías [pedirle disculpas a|hacer apología de] tu hermana.
The airline apologized for the inconvenience.|La aerolínea [pidió disculpas|hizo apología] por las molestias.
No hagas apología del delito.|Don't [apologize for|glorify] crime.
@injury
The player is out with an ankle injury.|El jugador está afuera por una [lesión|injuria] en el tobillo.
Warm up to avoid injuries at the gym.|Entrá en calor para evitar [lesiones|insultos] en el gimnasio.
Me gritó una injuria delante de todos.|He shouted an [injury|insult] at me in front of everyone.
@molest
He was arrested for molesting a child.|Lo arrestaron por [abusar de|molestar a] un menor.
The law protects victims who have been molested.|La ley protege a las víctimas que fueron [abusadas|molestadas].
Perdón por molestarte tan tarde.|Sorry to [molest|bother] you so late.
@condescending
Stop being so condescending: I understand perfectly.|Dejá de ser tan [sobrador|complaciente]: entiendo perfectamente.
His condescending smile annoyed everyone.|Su sonrisa [de superioridad|amable] molestó a todos.
El empleado fue muy complaciente y amable.|The clerk was very [condescending|accommodating] and kind.
@concerned
Parents are concerned about screen time.|Los padres están [preocupados|concertados] por el tiempo de pantalla.
This matter concerns everyone concerned in the project.|El asunto afecta a todos los [involucrados|concertados] en el proyecto.
Ya tenemos la cita concertada.|The appointment is already [concerned|arranged].
@pathetic
The team gave a pathetic performance.|El equipo tuvo una actuación [lamentable|conmovedora].
Ten dollars for a week's work? That's pathetic.|¿Diez dólares por una semana de trabajo? Es [una vergüenza|emotivo].
Fue un discurso patético y conmovedor.|It was a [pathetic|moving] speech.
@fabric
What fabric is this dress made of?|¿De qué [tela|fábrica] es este vestido?
The war destroyed the fabric of society.|La guerra destruyó el [tejido|edificio industrial] social.
Mi viejo trabaja en una fábrica de autos.|My dad works at a car [fabric|factory].
@grocery
I carried the groceries up the stairs.|Subí las [compras del súper|groserías] por la escalera.
There's a small grocery store on the corner.|En la esquina hay un [almacén|local de groserías].
No tolero las groserías en clase.|I won't tolerate [grocery|rudeness] in class.
@gorgeous
We had gorgeous weather all week.|Tuvimos un tiempo [espléndido|grosero] toda la semana.
The view from the balcony is gorgeous.|La vista desde el balcón es [preciosa|grosera].
Fue muy grosero con la moza.|He was very [gorgeous|rude] to the waitress.
@costume
The actors changed costumes between scenes.|Los actores cambiaban de [vestuario|costumbre] entre escenas.
I need a costume for the party.|Necesito un [disfraz|costumbre] para la fiesta.
Tengo la costumbre de tomar mate a la mañana.|I have the [costume|habit] of drinking mate in the morning.
@custom
It's the custom to shake hands here.|Acá se [acostumbra|disfraza uno al] dar la mano.
They sell custom furniture.|Venden muebles [a medida|de disfraces].
Alquilé un disfraz de pirata.|I rented a pirate [custom|costume].
@customs
It took an hour to get through customs.|Tardamos una hora en pasar la [aduana|costumbre].
Customs officers opened my suitcase.|Los agentes de [aduana|costumbres] me abrieron la valija.
Tiene malas costumbres en la mesa.|He has bad table [customs|habits].
@dessert
We skipped dessert because we were full.|No pedimos [postre|desierto] porque estábamos llenos.
Ice cream is my favourite dessert.|El helado es mi [postre|desierto] favorito.
El Sahara es un desierto enorme.|The Sahara is a huge [dessert|desert].
@desert
Don't desert your friends when they need you.|No [abandones|les hagas postre a] tus amigos cuando te necesitan.
It never rains in this desert.|En este [desierto|postre] nunca llueve.
De postre hay flan.|There's flan for [desert|dessert].
@dinner
What time is dinner?|¿A qué hora es la [cena|plata]?
They invited us to a formal dinner.|Nos invitaron a una [cena|colecta] formal.
No tengo suficiente dinero.|I don't have enough [dinner|money].
@receipt
I can't find the receipt for the fridge.|No encuentro la [factura de compra|receta] de la heladera.
Would you like your receipt by email?|¿Querés el [comprobante|recetario] por correo?
Me pasás la receta de tu torta?|Can you give me the [receipt|recipe] for your cake?
@recipe
This recipe serves four people.|Esta [receta|factura] rinde cuatro porciones.
Hard work is a recipe for success.|El esfuerzo es la [fórmula|boleta] del éxito.
Guardá el recibo de la compra.|Keep the [recipe|receipt] for your purchase.
@prescription
You can't buy antibiotics without a prescription.|No podés comprar antibióticos sin [receta médica|receta de cocina].
The doctor wrote me a new prescription.|La médica me hizo una [receta|fórmula de cocina] nueva.
Esta receta lleva harina y huevos.|This [prescription|recipe] uses flour and eggs.
@advertisement
I saw the advertisement on a bus.|Vi el [aviso publicitario|cartel de advertencia] en un colectivo.
Too many advertisements interrupt the video.|Demasiadas [publicidades|advertencias] cortan el video.
Había una advertencia en la etiqueta.|There was an [advertisement|warning] on the label.
@casualty
The accident caused no casualties.|El accidente no dejó [víctimas|casualidades].
He was taken to casualty after the fall.|Lo llevaron a la [guardia|casualidad] después de la caída.
Nos encontramos por pura casualidad.|We met by pure [casualty|coincidence].
@arena
The arena was packed for the concert.|El [estadio|arenal] estaba repleto para el recital.
She entered the political arena at forty.|Entró en el [ámbito|arenero] político a los cuarenta.
Los chicos juegan en la arena.|The children are playing in the [arena|sand].
@cabin
The cabin crew served drinks.|La tripulación de [cabina|cabaña] sirvió las bebidas.
We stayed in a log cabin by the lake.|Nos quedamos en una [cabaña|cabina telefónica] de troncos junto al lago.
Hay una cabina telefónica en la esquina.|There's a telephone [cabin|booth] on the corner.
@cartoon
My daughter watches cartoons before school.|Mi hija mira [dibujitos|cartones] antes del colegio.
The newspaper printed a political cartoon.|El diario publicó una [viñeta humorística|caja de cartón] política.
Guardé los platos en una caja de cartón.|I packed the plates in a [cartoon|cardboard] box.
@collar
He grabbed me by the collar.|Me agarró del [cuello de la camisa|collar de perlas].
His shirt collar was dirty.|Tenía el [cuello|collar] de la camisa sucio.
Le regalé un collar de plata.|I gave her a silver [collar|necklace].
@cafeteria
The office has a cafeteria on the ground floor.|La oficina tiene un [comedor autoservicio|café de especialidad] en la planta baja.
The hospital cafeteria closes at eight.|El [comedor|bar de moda] del hospital cierra a las ocho.
Tomamos un café en una cafetería linda del centro.|We had a coffee in a nice [cafeteria|café] in town.
@convenient
The flat is convenient for the station.|El departamento queda [cómodo para ir a|conveniente de precio por] la estación.
Online banking is very convenient.|El banco por internet es muy [práctico|ventajoso en plata].
No te conviene firmar eso.|It isn't [convenient for you|in your interest] to sign that.
@vacancy
The sign said "no vacancies".|El cartel decía que no había [habitaciones libres|vacaciones].
We have a vacancy for a designer.|Tenemos un [puesto libre|período de vacaciones] de diseñador.
Me voy de vacaciones en enero.|I'm going on [vacancy|holiday] in January.
@constipated
The medicine can make you constipated.|El remedio puede dejarte [estreñido|resfriado].
The baby is constipated, so call the doctor.|El bebé está [estreñido|constipado de la nariz], así que llamá al médico.
No voy porque estoy resfriado.|I'm not going because I'm [constipated|sick with a cold].
@constipation
Fibre helps prevent constipation.|La fibra ayuda a prevenir el [estreñimiento|resfrío].
Constipation is a common side effect.|El [estreñimiento|catarro] es un efecto secundario común.
Tengo un resfrío terrible.|I have a terrible [constipation|cold].
@intoxicated
The driver was clearly intoxicated.|El conductor estaba claramente [borracho|intoxicado por comida].
It's illegal to be intoxicated at work.|Es ilegal estar [bajo los efectos del alcohol|empachado] en el trabajo.
Me intoxiqué con mariscos.|I [was intoxicated|got food poisoning] from seafood.
@poisoning
Carbon monoxide poisoning can be fatal.|La [intoxicación|indigestión] por monóxido de carbono puede ser mortal.
The dog was taken to the vet for poisoning.|Llevaron al perro al veterinario por [envenenamiento|empacho].
Tuve una intoxicación por comida.|I had [a poisoning|food poisoning].
@complexion
Sunscreen protects your complexion.|El protector solar cuida tu [cutis|contextura física].
He had a pale complexion after the illness.|Tenía la [tez|complexión] pálida después de la enfermedad.
Es un muchacho de complexión robusta.|He's a young man with a strong [complexion|build].
@complex
The instructions are too complex.|Las instrucciones son demasiado [complicadas|corpulentas].
There's a new sports complex near my house.|Hay un [complejo|complexión] deportivo nuevo cerca de casa.
Es de complexión delgada.|She has a slim [complex|build].
@physician
Ask your physician before starting the diet.|Consultá a tu [médico|físico] antes de empezar la dieta.
She works as a family physician.|Trabaja como [médica|física] de familia.
Einstein fue un físico brillante.|Einstein was a brilliant [physician|physicist].
@sanity
Music keeps my sanity during exams.|La música me mantiene [cuerdo|sano del cuerpo] en época de exámenes.
I began to doubt his sanity.|Empecé a dudar de su [cordura|sanidad].
La sanidad pública atiende gratis.|Public [sanity|healthcare] is free.
@sanitary
The camp has poor sanitary conditions.|El campamento tiene malas condiciones [de higiene|de salud mental].
Inspectors found the kitchen wasn't sanitary.|Los inspectores vieron que la cocina no era [higiénica|sana].
Lleva una vida muy sana.|She leads a very [sanitary|healthy] life.
@surgeon
The surgeon will see you before the operation.|El [cirujano|sargento] te va a ver antes de la operación.
He wants to be a heart surgeon.|Quiere ser [cirujano|sargento] cardíaco.
El sargento dio la orden.|The [surgeon|sergeant] gave the order.
@dietitian
A dietitian helped me plan my meals.|Una [nutricionista|dieta] me ayudó a planear las comidas.
The gym has its own dietitian.|El gimnasio tiene [nutricionista|dieta] propio.
Estoy a dieta desde marzo.|I've been on a [dietitian|diet] since March.
@preservative
The jam has no artificial preservatives.|La mermelada no tiene [conservantes|preservativos] artificiales.
Salt is a natural preservative.|La sal es un [conservante|preservativo] natural.
Las farmacias venden preservativos.|Chemists sell [preservatives|condoms].
@stroke
My grandfather had a stroke last year.|Mi abuelo tuvo un [ACV|pico de estrés] el año pasado.
She can swim three different strokes.|Sabe nadar tres [estilos|estreses] distintos.
El estrés me está afectando.|The [stroke|stress] is getting to me.
@dizzy
The heat made me feel dizzy.|El calor me dejó [mareado|distraído].
If you feel dizzy, stop exercising.|Si te sentís [mareado|despistado], dejá de entrenar.
Soy muy distraído y pierdo las llaves.|I'm very [dizzy|absent-minded] and I lose my keys.
@introduce
Can I introduce you to my parents?|¿Te puedo [presentar a|meter dentro de] mis viejos?
The company introduced a new policy.|La empresa [implementó|presentó en persona] una política nueva.
Introducí la tarjeta en la ranura.|[Introduce|Insert] the card into the slot.
@achieve
You can achieve anything with practice.|Con práctica podés [lograr|archivar] cualquier cosa.
We achieved our sales target.|[Alcanzamos|Archivamos] el objetivo de ventas.
Archivá los correos viejos.|[Achieve|Archive] the old emails.
@appreciate
I'd appreciate a quick reply.|Te [agradecería|calcularía el precio de] una respuesta rápida.
The house has appreciated since we bought it.|La casa [subió de valor|fue agradecida] desde que la compramos.
@assume
Don't assume everyone speaks English.|No [des por sentado|asumas el cargo de] que todos hablan inglés.
He will assume the role of director in May.|Va a [asumir|suponer] como director en mayo.
Tenés que asumir la responsabilidad.|You have to [assume|take] responsibility.
@argue
Scientists argue that the climate is changing.|Los científicos [sostienen|pelean a los gritos] que el clima está cambiando.
I don't want to argue with you.|No quiero [discutir|argumentar] con vos.
Justificá tu respuesta con razones.|[Argue|Give reasons for] your answer.
@approve
My boss approved my holiday request.|Mi jefa [autorizó|aprobó rindiendo] mi pedido de vacaciones.
The committee approved the budget.|La comisión [aprobó|rindió] el presupuesto.
Aprobé el examen de manejo.|I [approved|passed] my driving test.
@compete
Small shops can't compete on price.|Los negocios chicos no pueden [competir|incumbir] en precio.
Twelve teams will compete in the tournament.|Doce equipos van a [competir|corresponder] en el torneo.
Esa decisión no me compete.|That decision doesn't [compete|concern] me.
@complain
The neighbours complained about the music.|Los vecinos [se quejaron de|se complacieron con] la música.
I can't complain: work is going well.|No me puedo [quejar|complacer]: el trabajo va bien.
Quiero complacer a mis clientes.|I want to [complain|please] my customers.
@conduct
The orchestra was conducted by a young woman.|La orquesta fue [dirigida|manejada en auto] por una mujer joven.
Copper conducts electricity very well.|El cobre [conduce|maneja] muy bien la electricidad.
Él maneja un camión toda la noche.|He [conducts|drives] a lorry all night.
@convict
The jury convicted him of theft.|El jurado lo [declaró culpable|convenció] de robo.
An escaped convict was found nearby.|Encontraron cerca a un [preso|convencido] fugado.
Me convenciste: vamos.|You've [convicted|convinced] me: let's go.
@deliver
The postman delivers letters in the morning.|El cartero [reparte|delibera] las cartas a la mañana.
The president delivered a short speech.|El presidente [pronunció|debatió en secreto] un discurso breve.
El jurado va a deliberar mañana.|The jury will [deliver|deliberate] tomorrow.
@deliberate
It was a deliberate mistake to test us.|Fue un error [a propósito|entregado] para probarnos.
The committee deliberated before deciding.|La comisión [debatió|repartió] antes de decidir.
Mañana entregan el paquete.|They'll [deliberate|deliver] the parcel tomorrow.
@discuss
We need to discuss your contract.|Tenemos que [hablar de|pelear por] tu contrato.
The book discusses the causes of the crisis.|El libro [trata|discute a los gritos] las causas de la crisis.
Siempre discuten a los gritos por plata.|They always [discuss|argue] loudly about money.
@divert
The flight was diverted because of fog.|El vuelo fue [desviado|divertido] por la niebla.
Don't divert my attention while I'm driving.|No me [distraigas|diviertas] mientras manejo.
Nos divertimos mucho en la fiesta.|We [diverted|enjoyed] ourselves a lot at the party.
@enlarge
Tap the photo to enlarge it.|Tocá la foto para [agrandarla|alargarla en el tiempo].
They plan to enlarge the kitchen.|Piensan [ampliar|demorar] la cocina.
Quieren alargar la reunión una hora.|They want to [enlarge|extend] the meeting by an hour.
@expose
The report exposed serious failures.|El informe [destapó|presentó en clase] fallas graves.
Children shouldn't be exposed to violence.|Los chicos no deberían estar [expuestos|de exposición oral] a la violencia.
Mañana tengo que exponer sobre mi proyecto.|Tomorrow I have to [expose|give a presentation on] my project.
@express
She expressed her concern in the meeting.|[Expresó|Exprimió] su preocupación en la reunión.
You can send it by express delivery.|Lo podés mandar por envío [urgente|exprimido].
Exprimí dos limones.|[Express|Squeeze] two lemons.
@ignore
He ignored my message.|[No le dio bola a|Desconocía] mi mensaje.
Ignore the first error: it isn't important.|[Pasá por alto|Desconocé] el primer error: no importa.
Ignoraba que fueras médico.|I [ignored|didn't know] that you were a doctor.
@involve
The job involves a lot of travel.|El trabajo [implica|envuelve en papel] viajar mucho.
I don't want to get involved in their fight.|No quiero [meterme en|envolverme en papel para] su pelea.
Envolví el regalo con papel rojo.|I [involved|wrapped] the present in red paper.
@retire
She retired from professional tennis at thirty.|[Se retiró|Sacó plata] del tenis profesional a los treinta.
I'd like to retire by the sea.|Me gustaría [jubilarme|retirar cosas] junto al mar.
Voy a retirar plata del cajero.|I'm going to [retire|withdraw] some money from the cash machine.
@resign
He resigned after the scandal.|[Renunció|Se resignó] después del escándalo.
You'll have to resign yourself to waiting.|Vas a tener que [resignarte a|renunciar a] esperar.
Hay que resignarse y esperar.|We have to [resign|accept it] and wait.
@retrieve
The dog retrieved the ball from the water.|El perro [recuperó|jubiló] la pelota del agua.
The app retrieves data from the server.|La app [obtiene|se retira de] los datos del servidor.
Fui a retirar el paquete al correo.|I went to [retrieve|collect] the parcel from the post office.
@succeed
If you keep trying, you'll succeed.|Si seguís intentando, [vas a lograrlo|vas a suceder].
Her daughter succeeded her as manager.|Su hija [la reemplazó en el cargo|le ocurrió] como gerente.
El accidente sucedió a la noche.|The accident [succeeded|happened] at night.
@translate
Our app translates menus instantly.|Nuestra app [traduce|traslada] menús al instante.
Ideas don't always translate into results.|Las ideas no siempre [se convierten|se mudan] en resultados.
Nos trasladamos a la nueva oficina en junio.|We [translate|move] to the new office in June.
@vacate
Guests must vacate their rooms by ten.|Los huéspedes deben [desocupar|vacacionar en] sus habitaciones antes de las diez.
The building was vacated because of the fire.|El edificio fue [desalojado|de vacaciones] por el incendio.
Vacacionamos en la costa.|We [vacate|go on holiday] on the coast.
@actual
The actual number was much higher.|La cifra [real|actual] era mucho más alta.
These are the actor's actual words.|Estas son las palabras [textuales|actuales] del actor.
La situación actual es difícil.|The [actual|current] situation is difficult.
`;
