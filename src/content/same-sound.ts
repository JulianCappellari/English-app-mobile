// Pares escritos para «¿Suenan igual?». La respuesta sale de los símbolos de content/ipa.ts según el acento,
// así no hay una segunda lista que pueda contradecirlos.

const PAIRS = `
their there|to two|hear here|write right|know no|knew new|hour our|sea see|meat meet|week weak|son sun|one won|by buy
flower flour|pair pear|break brake|peace piece|whole hole|road rode|wood would|blue blew|eye I|knight night|mail male
sail sale|tail tale|wait weight|plane plain|allowed aloud|through threw|steel steal|heard herd|bare bear|dear deer
cell sell|cent sent|principal principle|stair stare|waist waste|role roll|saw sore|caught court
quite quiet|desert dessert|cloth clothes|lose loose|bear beer|bird beard|heart hurt|food foot|were where
though through|tough though|work walk|word world|price prize|advice advise|heard beard|great greet|bread breed
thought though|three tree|ship sheep|full fool|live leave|bed bad|berry very|think sink`;

export const SAME_PAIRS: [string, string][] = PAIRS.trim().split(/[|\n]/).map((pair) => pair.trim().split(' ') as [string, string]);
