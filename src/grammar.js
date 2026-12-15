// Each quiz item is [prompt, options, correct option index, explanation]. Indexes start at zero.
export const grammar = {
  es: [
    {
      id: 'introductions', title: 'Names and introductions', topic: 'Subject pronouns and present tense',
      explanation: 'Spanish often leaves out a subject pronoun when the verb already makes the subject clear. To give your name, use me llamo. To ask a friend their name, use ¿cómo te llamas? The small words me and te tell you who is doing the naming.',
      examples: [
        ['Me llamo Ana.', 'My name is Ana.'],
        ['¿Cómo te llamas?', 'What’s your name? (informal)'],
        ['Soy de España.', 'I’m from Spain.'],
      ],
      note: 'In ¿cómo se llama?, se can refer to someone else or to the person you are addressing formally. Te is the informal “you” form here.',
      checks: [
        ['Which phrase gives your own name?', ['Me llamo Ana.', '¿Cómo te llamas?', 'Te llamas Ana.'], 0, 'Me refers to the speaker, and llamo is the first-person form.'],
        ['Which question would you ask a new friend?', ['¿Cómo me llamo?', '¿Cómo te llamas?', '¿Cómo se llama usted?'], 1, 'Te llamas is the informal second-person form.'],
      ],
    },
    {
      id: 'articles', title: 'A coffee, the bill', topic: 'Definite and indefinite articles',
      explanation: 'Use un or una when introducing one item, and el or la when pointing to a specific one. Articles agree with the gender of the noun. Café is masculine, cuenta and manzana are feminine.',
      examples: [
        ['Un café, por favor.', 'A coffee, please.'],
        ['Una manzana, por favor.', 'An apple, please.'],
        ['La cuenta, por favor.', 'The bill, please.'],
      ],
      note: 'Learn nouns with their articles. A word’s ending is often a clue to its gender, but it has exceptions.',
      checks: [
        ['Pick the article for “an apple.”', ['Una manzana', 'Un manzana', 'La manzana'], 0, 'Manzana is feminine. Una introduces one apple.'],
        ['Which phrase refers to the bill for your table?', ['Una cuenta', 'El cuenta', 'La cuenta'], 2, 'La is the definite article for the feminine noun cuenta.'],
      ],
    },
    {
      id: 'location', title: 'Where things are', topic: 'Estar and prepositions of place',
      explanation: 'Use estar for the location of a person, object or place. Ask ¿dónde está…? and answer with phrases such as cerca de (near) or al lado de (next to). De combines with the masculine article el to form del.',
      examples: [
        ['¿Dónde está el museo?', 'Where is the museum?'],
        ['Está cerca de la estación.', 'It’s near the station.'],
        ['Está al lado del banco.', 'It’s next to the bank.'],
      ],
      note: 'De la stays as two words. Write del only when de comes before el.',
      checks: [
        ['Fill in the blank. El museo ___ cerca.', ['es', 'está', 'son'], 1, 'Use está for the location of one place.'],
        ['Fill in the blank. Estamos al lado ___ banco.', ['de la', 'de el', 'del'], 2, 'De and el contract to del. Banco is masculine.'],
      ],
    },
  ],
  fr: [
    {
      id: 'introductions', title: 'Names and introductions', topic: 'Subject and reflexive pronouns',
      explanation: 'French normally keeps its subject pronoun. To give your name, use je m’appelle. To ask one person informally, use tu t’appelles. The pronouns me and te lose their final e before appelle or appelles.',
      examples: [
        ['Je m’appelle Anne.', 'My name is Anne.'],
        ['Comment tu t’appelles ?', 'What’s your name? (informal)'],
        ['Comment vous vous appelez ?', 'What’s your name? (polite or plural)'],
      ],
      note: 'In vous vous appelez, the first vous is the subject and the second is the reflexive pronoun. Both belong in the sentence.',
      checks: [
        ['Which phrase means “My name is Anne”?', ['Tu t’appelles Anne.', 'Je m’appelle Anne.', 'Vous vous appelez Anne.'], 1, 'Je refers to the speaker and pairs with m’appelle.'],
        ['Which question is suitable for someone you’ve just met in a formal setting?', ['Comment je m’appelle ?', 'Comment tu t’appelles ?', 'Comment vous vous appelez ?'], 2, 'Use vous for politeness and when addressing several people.'],
      ],
    },
    {
      id: 'articles', title: 'Some tea, an apple', topic: 'Indefinite and partitive articles',
      explanation: 'Use un or une for one countable item. Use du, de la or de l’ for an unspecified amount of something. The form depends on the noun’s gender and its initial sound.',
      examples: [
        ['Je voudrais une pomme.', 'I’d like an apple.'],
        ['Je voudrais du thé.', 'I’d like some tea.'],
        ['Je voudrais de l’eau.', 'I’d like some water.'],
      ],
      note: 'Un thé is also possible at a café. It means one serving of tea. Du thé means some tea without specifying a serving.',
      checks: [
        ['Which phrase means “some water”?', ['du eau', 'de la eau', 'de l’eau'], 2, 'Use de l’ before the vowel sound in eau.'],
        ['Which phrase means “an apple”?', ['une pomme', 'un pomme', 'du pomme'], 0, 'Pomme is feminine and countable, so use une.'],
      ],
    },
    {
      id: 'location', title: 'Near the station', topic: 'Prepositions and contractions',
      explanation: 'Use près de for “near” and à côté de for “next to.” De combines with le to make du, and with les to make des. The forms de la and de l’ stay separate.',
      examples: [
        ['Le musée est près de la gare.', 'The museum is near the station.'],
        ['Le café est à côté du musée.', 'The café is next to the museum.'],
        ['La gare est près de l’hôtel.', 'The station is near the hotel.'],
      ],
      note: 'À can contract too. À + le gives au, as in on va au café (we’re going to the café).',
      checks: [
        ['Fill in the blank. Le café est à côté ___ musée.', ['de le', 'du', 'de la'], 1, 'Musée is masculine, and de + le becomes du.'],
        ['Fill in the blank. Le musée est près ___ gare.', ['du', 'des', 'de la'], 2, 'Gare is feminine, so use de la.'],
      ],
    },
  ],
};
