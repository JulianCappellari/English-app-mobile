// Otras respuestas posibles de una réplica: según lo que digas, la conversación sigue distinto.
// La clave es la primera forma en inglés de la réplica principal.
export interface Branch { label: string; en: string[]; es: string; reply: { en: string; es: string } }

export const BRANCHES: Record<string, Branch[]> = {
  'Yes, please. Could I have a glass of water?': [
    { label: 'Rechazar', en: ["No, thank you. I'm fine.", 'No, thank you. I am fine.'], es: 'No, gracias. Estoy bien.', reply: { en: 'No problem. Let me show you your room.', es: 'No hay problema. Te muestro tu habitación.' } },
    { label: 'Pedir otra cosa', en: ['Could I have a cup of tea, please?', 'Can I have a cup of tea, please?'], es: '¿Podría tomar una taza de té?', reply: { en: 'Of course. Milk and sugar?', es: 'Claro. ¿Leche y azúcar?' } },
  ],
  "Yes, I'd like a cheese sandwich.": [
    { label: 'Pedir solo café', en: ['Just a coffee, please.', "No, just a coffee, please."], es: 'Solo un café, por favor.', reply: { en: 'Sure. Small or large?', es: 'Claro. ¿Chico o grande?' } },
    { label: 'Preguntar qué hay', en: ['What sandwiches have you got?', 'What sandwiches do you have?'], es: '¿Qué sándwiches tienen?', reply: { en: "We've got cheese, ham and tuna.", es: 'Tenemos queso, jamón y atún.' } },
  ],
  "Yes, I'm looking for a warm jacket.": [
    { label: 'Solo mirar', en: ["No, thank you. I'm just looking.", "No, thanks. I'm just looking."], es: 'No, gracias. Solo estoy mirando.', reply: { en: "Of course. I'll be over there if you need me.", es: 'Claro. Voy a estar por allá si me necesitás.' } },
  ],
  'Yes, please. They fit very well.': [
    { label: 'Pedir otro talle', en: ["No, they're a bit small. Have you got a bigger size?", "No, they're a bit small. Do you have a bigger size?"], es: 'No, me quedan un poco chicas. ¿Tienen un talle más grande?', reply: { en: "Let me check. Yes, here's one size bigger.", es: 'Déjeme ver. Sí, acá tiene un talle más.' } },
  ],
  "No, that's all. How much is it?": [
    { label: 'Agregar algo', en: ['Can I have a bottle of water too?', 'Could I have a bottle of water too?'], es: '¿Me da también una botella de agua?', reply: { en: 'Of course. Still or sparkling?', es: 'Claro. ¿Sin gas o con gas?' } },
  ],
  'Just the bill, please. Can I pay by card?': [
    { label: 'Pedir postre', en: ['Have you got any dessert?', 'Do you have any dessert?'], es: '¿Tienen postre?', reply: { en: 'Yes, we have apple pie and ice cream.', es: 'Sí, tenemos tarta de manzana y helado.' } },
  ],
  "No, that's all. Thank you.": [
    { label: 'Preguntar por la puerta', en: ['Yes, where is my gate, please?', 'Could you tell me where my gate is?'], es: '¿Podría decirme dónde está mi puerta de embarque?', reply: { en: "It's gate twelve, on the left.", es: 'Es la puerta doce, a la izquierda.' } },
  ],
};
