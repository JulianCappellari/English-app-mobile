// Símbolos fonéticos (IPA) del catálogo de pronunciación, con la convención de los diccionarios para
// estudiantes. Sin revisión de un hablante nativo ni cotejo automático con un diccionario.
// Línea: palabra|EE. UU.|británico (se omite si es igual). Las palabras con dos sonidos llevan «palabra:pista».

export type Accent = 'en-US' | 'en-GB';
export const ACCENTS: Record<Accent, string> = { 'en-US': 'EE. UU.', 'en-GB': 'Británico' };

const TABLE = `
ship|ʃɪp
sheep|ʃiːp
sit|sɪt
seat|siːt
live|lɪv
live:liv|lɪv
live:laiv|laɪv
leave|liːv
fill|fɪl
feel|fiːl
bit|bɪt
beat|biːt
fit|fɪt
feet|fiːt
hit|hɪt
heat|hiːt
slip|slɪp
sleep|sliːp
still|stɪl
steel|stiːl
chip|tʃɪp
cheap|tʃiːp
it|ɪt
eat|iːt
bitch|bɪtʃ
beach|biːtʃ
shit|ʃɪt
sheet|ʃiːt
full|fʊl
fool|fuːl
pull|pʊl
pool|puːl
bed|bed
bad|bæd
men|men
man|mæn
pen|pen
pan|pæn
hat|hæt
hot|hɑːt|hɒt
luck|lʌk
look|lʊk
cup|kʌp
cap|kæp
cut|kʌt
cat|kæt
bet|bet
bat|bæt
think|θɪŋk
sink|sɪŋk
three|θriː
tree|triː
thin|θɪn
tin|tɪn
thick|θɪk
tick|tɪk
they|ðeɪ
day|deɪ
then|ðen
den|den
berry|ˈberi
very|ˈveri
best|best
vest|vest
boat|boʊt|bəʊt
vote|voʊt|vəʊt
ban|bæn
van|væn
vat|væt
bowel|ˈbaʊəl
vowel|ˈvaʊəl
weather|ˈweðər|ˈweðə
whether|ˈweðər|ˈweðə
read:riid|riːd
read:red|red
close:klóus|kloʊs|kləʊs
close:klóuz|kloʊz|kləʊz
wind:wind|wɪnd
wind:waind|waɪnd
lead:liid|liːd
lead:led|led
tear:tiir|tɪr|tɪə
tear:ter|ter|teə
use:iuus|juːs
use:iuuz|juːz
house:haus|haʊs
house:hauz|haʊz
refuse:RÉ-fiús|ˈrefjuːs
refuse:ri-FIÚZ|rɪˈfjuːz
record:RÉ-kerd|ˈrekərd|ˈrekɔːd
record:ri-KÓRD|rɪˈkɔːrd|rɪˈkɔːd
present:PRÉ-zent|ˈprezənt
present:pri-ZÉNT|prɪˈzent
object:ÁB-djekt|ˈɑːbdʒekt|ˈɒbdʒɪkt
object:ab-DJÉKT|əbˈdʒekt
produce:PRÓU-dus|ˈproʊduːs|ˈprɒdjuːs
produce:pra-DÚUS|prəˈduːs|prəˈdjuːs
increase:ÍN-kriis|ˈɪnkriːs
increase:in-KRÍIS|ɪnˈkriːs
permit:PÉR-mit|ˈpɜːrmɪt|ˈpɜːmɪt
permit:per-MÍT|pərˈmɪt|pəˈmɪt
project:PRÁ-djekt|ˈprɑːdʒekt|ˈprɒdʒekt
project:pra-DJÉKT|prəˈdʒekt
would|wʊd
could|kʊd
should|ʃʊd
enough|ɪˈnʌf
although|ɔːlˈðoʊ|ɔːlˈðəʊ
through|θruː
though|ðoʊ|ðəʊ
thought|θɔːt
tough|tʌf
rough|rʌf
bought|bɔːt
brought|brɔːt
heard|hɜːrd|hɜːd
heart|hɑːrt|hɑːt
height|haɪt
weight|weɪt
foreign|ˈfɔːrən|ˈfɒrən
island|ˈaɪlənd
receipt|rɪˈsiːt
answer|ˈænsər|ˈɑːnsə
work|wɜːrk|wɜːk
walk|wɔːk
world|wɜːrld|wɜːld
word|wɜːrd|wɜːd
thing|θɪŋ
thirty|ˈθɜːrti|ˈθɜːti
thank|θæŋk
thousand|ˈθaʊzənd
something|ˈsʌmθɪŋ
anything|ˈeniθɪŋ
everything|ˈevriθɪŋ
nothing|ˈnʌθɪŋ
both|boʊθ|bəʊθ
mouth|maʊθ
teeth|tiːθ
truth|truːθ
health|helθ
wealth|welθ
birthday|ˈbɜːrθdeɪ|ˈbɜːθdeɪ
breath|breθ
the|ðə
this|ðɪs
that|ðæt
these|ðiːz
those|ðoʊz|ðəʊz
them|ðem
there|ðer|ðeə
than|ðæn
other|ˈʌðər|ˈʌðə
another|əˈnʌðər|əˈnʌðə
together|təˈɡeðər|təˈɡeðə
mother|ˈmʌðər|ˈmʌðə
father|ˈfɑːðər|ˈfɑːðə
brother|ˈbrʌðər|ˈbrʌðə
breathe|briːð
have|hæv
give|ɡɪv
love|lʌv
never|ˈnevər|ˈnevə
ever|ˈevər|ˈevə
every|ˈevri
visit|ˈvɪzɪt
voice|vɔɪs
avoid|əˈvɔɪd
available|əˈveɪləbəl
involved|ɪnˈvɑːlvd|ɪnˈvɒlvd
improve|ɪmˈpruːv
move|muːv
travel|ˈtrævəl
university|ˌjuːnəˈvɜːrsəti|ˌjuːnɪˈvɜːsəti
develop|dɪˈveləp
know|noʊ|nəʊ
knee|niː
knife|naɪf
write|raɪt
wrong|rɔːŋ|rɒŋ
wrist|rɪst
hour|ˈaʊər|ˈaʊə
honest|ˈɑːnɪst|ˈɒnɪst
honor|ˈɑːnər|ˈɒnə
heir|er|eə
psychology|saɪˈkɑːlədʒi|saɪˈkɒlədʒi
pneumonia|nuːˈmoʊniə|njuːˈməʊniə
talk|tɔːk
half|hæf|hɑːf
calm|kɑːm
listen|ˈlɪsən
castle|ˈkæsəl|ˈkɑːsəl
debt|det
doubt|daʊt
climb|klaɪm
comb|koʊm|kəʊm
thumb|θʌm
autumn|ˈɔːtəm
Wednesday|ˈwenzdeɪ
muscle|ˈmʌsəl
speak|spiːk
study|ˈstʌdi
school|skuːl
student|ˈstuːdənt|ˈstjuːdənt
stop|stɑːp|stɒp
start|stɑːrt|stɑːt
street|striːt
strong|strɔːŋ|strɒŋ
sport|spɔːrt|spɔːt
Spain|speɪn
Spanish|ˈspænɪʃ
special|ˈspeʃəl
smile|smaɪl
small|smɔːl
slow|sloʊ|sləʊ
stay|steɪ
station|ˈsteɪʃən
skill|skɪl
screen|skriːn
stress|stres
spring|sprɪŋ
software|ˈsɔːftwer|ˈsɒftweə
comfortable|ˈkʌmftərbəl|ˈkʌmftəbəl
vegetable|ˈvedʒtəbəl
interesting|ˈɪntrəstɪŋ
different|ˈdɪfrənt
chocolate|ˈtʃɔːklət|ˈtʃɒklət
business|ˈbɪznəs
development|dɪˈveləpmənt
important|ɪmˈpɔːrtənt|ɪmˈpɔːtənt
necessary|ˈnesəseri
probably|ˈprɑːbəbli|ˈprɒbəbli
especially|ɪˈspeʃəli
actually|ˈæktʃuəli
opportunity|ˌɑːpərˈtuːnəti|ˌɒpəˈtjuːnəti
restaurant|ˈrestərɑːnt|ˈrestərɒnt
about|əˈbaʊt
again|əˈɡen
because|bɪˈkʌz|bɪˈkɒz
teacher|ˈtiːtʃər|ˈtiːtʃə
doctor|ˈdɑːktər|ˈdɒktə
computer|kəmˈpjuːtər|kəmˈpjuːtə
family|ˈfæməli
I'm|aɪm
I've|aɪv
I'll|aɪl
I'd|aɪd
you're|jʊr|jɔː
you've|juːv
you'll|juːl
you'd|juːd
he's|hiːz
she's|ʃiːz
he'll|hiːl
she'll|ʃiːl
he'd|hiːd
we're|wɪr|wɪə
we've|wiːv
we'll|wiːl
they're|ðer|ðeə
they've|ðeɪv
they'll|ðeɪl
can't|kænt|kɑːnt
couldn't|ˈkʊdənt
wouldn't|ˈwʊdənt
shouldn't|ˈʃʊdənt
won't|woʊnt|wəʊnt
haven't|ˈhævənt
hadn't|ˈhædənt
should've|ˈʃʊdəv
could've|ˈkʊdəv
would've|ˈwʊdəv
must've|ˈmʌstəv
going to|ˈɡʌnə
want to|ˈwɑːnə|ˈwɒnə
got to|ˈɡɑːtə|ˈɡɒtə
kind of|ˈkaɪndə
don't know|dəˈnoʊ|dəˈnəʊ
let me|ˈlemi
give me|ˈɡɪmi
did you|ˈdɪdʒə
would you|ˈwʊdʒə
and|ən
to|tə
worked|wɜːrkt|wɜːkt
walked|wɔːkt
watched|wɑːtʃt|wɒtʃt
looked|lʊkt
helped|helpt
cooked|kʊkt
washed|wɑːʃt|wɒʃt
stopped|stɑːpt|stɒpt
finished|ˈfɪnɪʃt
missed|mɪst
played|pleɪd
lived|lɪvd
loved|lʌvd
called|kɔːld
cleaned|kliːnd
opened|ˈoʊpənd|ˈəʊpənd
moved|muːvd
learned|lɜːrnd|lɜːnd
arrived|əˈraɪvd
closed|kloʊzd|kləʊzd
wanted|ˈwɑːntɪd|ˈwɒntɪd
needed|ˈniːdɪd
started|ˈstɑːrtɪd|ˈstɑːtɪd
ended|ˈendɪd
decided|dɪˈsaɪdɪd
waited|ˈweɪtɪd
visited|ˈvɪzɪtɪd
accepted|əkˈseptɪd
added|ˈædɪd
rested|ˈrestɪd
books|bʊks
stops|stɑːps|stɒps
works|wɜːrks|wɜːks
likes|laɪks
laughs|læfs|lɑːfs
cats|kæts
dogs|dɔːɡz|dɒɡz
plays|pleɪz
lives|lɪvz
calls|kɔːlz
runs|rʌnz
bags|bæɡz
keys|kiːz
knows|noʊz|nəʊz
goes|ɡoʊz|ɡəʊz
grandfather's|ˈɡrænfɑːðərz|ˈɡrænfɑːðəz
watches|ˈwɑːtʃɪz|ˈwɒtʃɪz
washes|ˈwɑːʃɪz|ˈwɒʃɪz
misses|ˈmɪsɪz
changes|ˈtʃeɪndʒɪz
boxes|ˈbɑːksɪz|ˈbɒksɪz
buses|ˈbʌsɪz
their|ðer|ðeə
two|tuː
too|tuː
hear|hɪr|hɪə
here|hɪr|hɪə
right|raɪt
no|noʊ|nəʊ
knew|nuː|njuː
new|nuː|njuː
our|ˈaʊər|ˈaʊə
sea|siː
see|siː
meat|miːt
meet|miːt
week|wiːk
weak|wiːk
son|sʌn
sun|sʌn
one|wʌn
won|wʌn
by|baɪ
buy|baɪ
flower|ˈflaʊər|ˈflaʊə
flour|ˈflaʊər|ˈflaʊə
pair|per|peə
pear|per|peə
break|breɪk
brake|breɪk
peace|piːs
piece|piːs
whole|hoʊl|həʊl
hole|hoʊl|həʊl
road|roʊd|rəʊd
rode|roʊd|rəʊd
wood|wʊd
blue|bluː
blew|bluː
eye|aɪ
I|aɪ
knight|naɪt
night|naɪt
mail|meɪl
male|meɪl
sail|seɪl
sale|seɪl
tail|teɪl
tale|teɪl
wait|weɪt
plane|pleɪn
plain|pleɪn
allowed|əˈlaʊd
aloud|əˈlaʊd
threw|θruː
steal|stiːl
herd|hɜːrd|hɜːd
bare|ber|beə
bear|ber|beə
dear|dɪr|dɪə
deer|dɪr|dɪə
cell|sel
sell|sel
cent|sent
sent|sent
principal|ˈprɪnsəpəl
principle|ˈprɪnsəpəl
stair|ster|steə
stare|ster|steə
waist|weɪst
waste|weɪst
role|roʊl|rəʊl
roll|roʊl|rəʊl
saw|sɔː
sore|sɔːr|sɔː
caught|kɔːt
court|kɔːrt|kɔːt
quite|kwaɪt
quiet|ˈkwaɪət
desert|ˈdezərt|ˈdezət
dessert|dɪˈzɜːrt|dɪˈzɜːt
cloth|klɔːθ|klɒθ
clothes|kloʊðz|kləʊðz
lose|luːz
loose|luːs
beer|bɪr|bɪə
bird|bɜːrd|bɜːd
beard|bɪrd|bɪəd
hurt|hɜːrt|hɜːt
food|fuːd
foot|fʊt
were|wɜːr|wɜː
where|wer|weə
price|praɪs
prize|praɪz
advice|ədˈvaɪs
advise|ədˈvaɪz
great|ɡreɪt
greet|ɡriːt
bread|bred
breed|briːd
`;

const IPA = new Map(TABLE.trim().split('\n').map((line) => {
  const [word, us, gb] = line.split('|');
  return [word, { 'en-US': us, 'en-GB': gb ?? us }];
}));

/** La pista solo hace falta para las palabras que se leen de dos maneras. */
export const ipaOf = (word: string, accent: Accent, cue?: string): string | undefined =>
  (cue ? IPA.get(`${word}:${cue}`) : undefined)?.[accent] ?? IPA.get(word)?.[accent];

/** Para leer los símbolos: [símbolo, palabra de ejemplo, cómo pensarlo]. */
export const SYMBOLS: [string, string, string][] = [
  ['ɪ', 'ship', 'entre i y e, corta y relajada'],
  ['iː', 'sheep', 'i tensa y larga'],
  ['æ', 'cat', 'entre a y e, con la boca abierta'],
  ['ʌ', 'cup', 'a corta y seca'],
  ['ɑː', 'father', 'a abierta y larga'],
  ['ə', 'about', 'vocal neutra y débil: la más común del inglés'],
  ['ɜː', 'bird', 'como una e neutra larga'],
  ['ʊ', 'full', 'u corta y floja'],
  ['uː', 'fool', 'u tensa y larga'],
  ['ɔː', 'saw', 'o larga y abierta'],
  ['ɒ', 'hot', 'o corta y abierta (británico)'],
  ['eɪ', 'day', 'ei'],
  ['aɪ', 'buy', 'ai'],
  ['ɔɪ', 'voice', 'oi'],
  ['oʊ', 'go', 'ou (en británico, əʊ)'],
  ['aʊ', 'house', 'au'],
  ['θ', 'think', 'lengua en los dientes, sin voz'],
  ['ð', 'this', 'lengua en los dientes, con voz'],
  ['ʃ', 'ship', 'sh de «shhh»'],
  ['tʃ', 'chip', 'ch'],
  ['dʒ', 'job', 'y rioplatense fuerte, con un golpe inicial de d'],
  ['ŋ', 'thing', 'n de «tengo», sin g final'],
  ['j', 'use', 'i de «ya no» castellana'],
  ['v', 'very', 'dientes en el labio, vibra'],
  ['ˈ', 'ˈrekərd', 'la sílaba que sigue lleva la fuerza'],
  ['ː', 'iː', 'el sonido se alarga'],
];
