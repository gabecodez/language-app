export const courses = {
  es: {
    name: 'Spanish', flag: 'es', locale: 'es-ES',
    word: ['sobremesa', 'soh-breh-MEH-sah', 'Time spent chatting at the table after a meal.', 'La sobremesa duró una hora.', 'The after-meal conversation lasted an hour.'],
    units: [
      ['First steps', 'Greet people and introduce yourself.', [
        ['Basic greetings', 'hand', ['hola|hello', 'buenos días|good morning', 'adiós|goodbye', 'buenas noches|good night']],
        ['Polite phrases', 'heart-handshake', ['gracias|thank you', 'por favor|please', 'de nada|you’re welcome', 'lo siento|I’m sorry']],
        ['Introduce yourself', 'messages-square', ['me llamo Ana|my name is Ana', 'mucho gusto|nice to meet you', '¿cómo te llamas?|what is your name?', 'soy de España|I’m from Spain']],
        ['Unit checkpoint', 'flag'],
      ]],
      ['At the café', 'Order something to eat and drink.', [
        ['Drinks', 'cup-soda', ['agua|water', 'café|coffee', 'té|tea', 'leche|milk']],
        ['Food', 'utensils', ['pan|bread', 'manzana|apple', 'queso|cheese', 'arroz|rice']],
        ['Place an order', 'messages-square', ['un café, por favor|a coffee, please', 'quiero agua|I want water', 'la cuenta, por favor|the bill, please', 'con leche|with milk']],
        ['Unit checkpoint', 'flag'],
      ]],
      ['Around town', 'Find your way and ask for directions.', [
        ['Places', 'map-pin', ['estación|station', 'museo|museum', 'banco|bank', 'farmacia|pharmacy']],
        ['Directions', 'compass', ['a la izquierda|to the left', 'a la derecha|to the right', 'todo recto|straight ahead', 'cerca|near']],
        ['Ask for help', 'messages-square', ['¿dónde está el museo?|where is the museum?', '¿está lejos?|is it far?', 'no entiendo|I don’t understand', '¿puede ayudarme?|can you help me?']],
        ['Unit checkpoint', 'flag'],
      ]],
    ],
  },
  fr: {
    name: 'French', flag: 'fr', locale: 'fr-FR',
    word: ['flâner', 'flah-NAY', 'To stroll without a particular destination.', 'J’aime flâner dans Paris.', 'I like strolling around Paris.'],
    units: [
      ['First steps', 'Greet people and introduce yourself.', [
        ['Basic greetings', 'hand', ['salut|hi', 'bonjour|hello', 'au revoir|goodbye', 'bonne nuit|good night']],
        ['Polite phrases', 'heart-handshake', ['merci|thank you', 's’il vous plaît|please', 'de rien|you’re welcome', 'désolé|sorry']],
        ['Introduce yourself', 'messages-square', ['je m’appelle Anne|my name is Anne', 'enchanté|nice to meet you', 'comment tu t’appelles ?|what is your name?', 'je viens de France|I’m from France']],
        ['Unit checkpoint', 'flag'],
      ]],
      ['At the café', 'Order something to eat and drink.', [
        ['Drinks', 'cup-soda', ['eau|water', 'café|coffee', 'thé|tea', 'lait|milk']],
        ['Food', 'utensils', ['pain|bread', 'pomme|apple', 'fromage|cheese', 'riz|rice']],
        ['Place an order', 'messages-square', ['un café, s’il vous plaît|a coffee, please', 'je voudrais de l’eau|I would like water', 'l’addition, s’il vous plaît|the bill, please', 'avec du lait|with milk']],
        ['Unit checkpoint', 'flag'],
      ]],
      ['Around town', 'Find your way and ask for directions.', [
        ['Places', 'map-pin', ['gare|station', 'musée|museum', 'banque|bank', 'pharmacie|pharmacy']],
        ['Directions', 'compass', ['à gauche|to the left', 'à droite|to the right', 'tout droit|straight ahead', 'près|near']],
        ['Ask for help', 'messages-square', ['où est le musée ?|where is the museum?', 'c’est loin ?|is it far?', 'je ne comprends pas|I don’t understand', 'pouvez-vous m’aider ?|can you help me?']],
        ['Unit checkpoint', 'flag'],
      ]],
    ],
  },
};

// A sentence, its missing text, its English meaning, then three distractors.
const cloze = {
  es: [
    ['___, Ana. ¿Cómo estás?', 'Hola', 'Hello, Ana. How are you?', 'Gracias', 'Adiós', 'Buenas noches'],
    ['Un vaso de agua, ___.', 'por favor', 'A glass of water, please.', 'lo siento', 'de nada', 'hasta luego'],
    ['Me ___ Ana.', 'llamo', 'My name is Ana.', 'gusta', 'tengo', 'voy'],
    ['—Gracias. —___.', 'De nada', '“Thank you.” “You’re welcome.”', 'Lo siento', 'Adiós', 'Me llamo Ana'],
    ['El té lleva ___ y limón.', 'agua', 'The tea has water and lemon in it.', 'leche', 'café', 'pan'],
    ['Como una ___ roja.', 'manzana', 'I’m eating a red apple.', 'queso', 'pan', 'arroz'],
    ['—¿Con leche? —No, ___.', 'sin leche', '“With milk?” “No, without milk.”', 'con leche', 'con agua', 'la cuenta'],
    ['¿Me trae la ___, por favor?', 'cuenta', 'Could you bring me the bill, please?', 'leche', 'manzana', 'taza'],
    ['El tren sale de la ___.', 'estación', 'The train leaves from the station.', 'farmacia', 'tienda', 'panadería'],
    ['El museo está a la ___.', 'izquierda', 'The museum is on the left.', 'estación', 'farmacia', 'esquina'],
    ['Perdón, ¿___ está el museo?', 'dónde', 'Excuse me, where is the museum?', 'cómo', 'cuándo', 'quién'],
    ['¿Está ___ o lejos?', 'cerca', 'Is it near or far?', 'recto', 'bien', 'aquí'],
  ],
  fr: [
    ['___, Anne ! Comment ça va ?', 'Salut', 'Hi, Anne! How are you?', 'Merci', 'Au revoir', 'Bonne nuit'],
    ['Un verre d’eau, ___.', 's’il vous plaît', 'A glass of water, please.', 'de rien', 'désolé', 'au revoir'],
    ['Je m’___ Anne.', 'appelle', 'My name is Anne.', 'écoute', 'écris', 'aide'],
    ['—Merci ! —___.', 'De rien', '“Thank you!” “You’re welcome.”', 'Au revoir', 'Bonne nuit', 'Enchanté'],
    ['Un café au ___, s’il vous plaît.', 'lait', 'A coffee with milk, please.', 'thé', 'eau', 'jus'],
    ['Je mange une ___ rouge.', 'pomme', 'I’m eating a red apple.', 'pain', 'riz', 'fromage'],
    ['Je ___ un café, s’il vous plaît.', 'voudrais', 'I would like a coffee, please.', 'cherche', 'vois', 'prépare'],
    ['L’___, s’il vous plaît.', 'addition', 'The bill, please.', 'eau', 'orange', 'assiette'],
    ['Le train part de la ___.', 'gare', 'The train leaves from the station.', 'pharmacie', 'banque', 'mairie'],
    ['Tournez à ___ après la banque.', 'gauche', 'Turn left after the bank.', 'droite', 'côté', 'loin'],
    ['Excusez-moi, ___ est le musée ?', 'où', 'Excuse me, where is the museum?', 'qui', 'quand', 'combien'],
    ['Le musée est ___ de la gare.', 'près', 'The museum is near the station.', 'tout droit', 'à gauche', 'loin'],
  ],
};

// IDs are stored with progress. Keep existing unit and lesson positions stable when editing the course.
for (const [code, course] of Object.entries(courses)) {
  course.units = course.units.map(([title, description, lessons], unit) => ({
    title, description,
    lessons: lessons.map(([name, icon, phrases], lesson) => ({
      id: '' + (unit + 1) + '-' + (lesson + 1), name, icon,
      phrases: (phrases || [lessons[0][2][0], lessons[1][2][2], lessons[2][2][0], lessons[2][2][2]]).map((phrase) => phrase.split('|')),
      cloze: cloze[code][unit * lessons.length + lesson],
    })),
  }));
}

export function getLessons(course) {
  return course.units.flatMap((unit) => unit.lessons);
}

export function makeQuestions(lesson, review, questionSet = 2) {
  // Question set 1 keeps compatibility with older clients. Set 2 ends with the lesson's cloze exercise.
  return lesson.phrases.map(([phrase, meaning], index) => {
    if (index === 3 && questionSet === 2) {
      const [prompt, answer, hint, ...distractors] = lesson.cloze;
      return { type: 'cloze', prompt, answer, hint, options: [answer, ...distractors] };
    }
    const type = review ? ['translate', 'listen', 'choice', 'choice'][index] : ['choice', 'listen', 'translate', 'choice'][index];
    return {
      type, phrase, meaning,
      prompt: type === 'translate' ? meaning : phrase,
      answer: type === 'translate' ? phrase : meaning,
      options: type === 'translate' ? [] : lesson.phrases.map((pair) => pair[1]),
    };
  });
}

export function normalize(answer) {
  return answer.toLowerCase().normalize('NFD').replace(/\p{M}/gu, '').replace(/[^\p{L}\p{N}\s]/gu, '').trim().replace(/\s+/g, ' ');
}
