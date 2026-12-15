// Each story fragment contains display text, a gloss, and an optional usage note separated by tildes.
function line(translation, annotated) {
  return {
    translation,
    parts: annotated.split('|').map((part) => {
      const [text, meaning, note] = part.split('~').map((field) => field.trim());
      return { text, meaning, note };
    }),
  };
}

export const stories = {
  es: [
    {
      id: 'hello', title: 'Hola, vecino', subtitle: 'A new neighbor', unit: 1, character: 'pip',
      lines: [
        line('Pip opens the door.', 'Pip~Pip |abre~opens~From abrir, to open. |la puerta.~the door'),
        line('“Good morning!” says Roux.', '¡Buenos días!~Good morning!~A greeting used before lunchtime. |dice~says~From decir, to say. |Roux.~Roux'),
        line('“My name is Pip. What’s your name?”', 'Me llamo~My name is~Literally “I call myself.” |Pip.~Pip |¿Cómo~how |te llamas?~what’s your name?~Literally “do you call yourself?”'),
        line('“My name is Roux. Nice to meet you!”', 'Me llamo~My name is |Roux.~Roux |¡Mucho gusto!~Nice to meet you!~A set phrase for first introductions.'),
        line('Roux is Pip’s new neighbor.', 'Roux~Roux |es~is~From ser. |el nuevo vecino~the new neighbor |de Pip.~of Pip / Pip’s'),
      ],
    },
    {
      id: 'cafe', title: 'Un café para dos', subtitle: 'A café for two', unit: 2, character: 'roux',
      lines: [
        line('Pip and Roux go to the café.', 'Pip~Pip |y~and |Roux~Roux |van~go~From ir, to go, with a plural subject. |al café.~to the café~Al combines a + el.'),
        line('Roux wants a coffee with milk.', 'Roux~Roux |quiere~wants~From querer, to want. |un café~a coffee |con leche.~with milk'),
        line('Pip wants tea and a piece of bread.', 'Pip~Pip |quiere~wants |té~tea |y~and |un trozo de pan.~a piece of bread~Un trozo de means “a piece of.”'),
        line('“The bill, please,” says Pip.', 'La cuenta,~the bill |por favor,~please |dice~says |Pip.~Pip'),
        line('“I’m paying today,” says Roux.', 'Hoy~today |pago~I pay~First-person form of pagar. |yo,~I~Placed after the verb here for emphasis. |dice~says |Roux.~Roux'),
      ],
    },
    {
      id: 'museum', title: '¿Dónde está el museo?', subtitle: 'A detour on the way to the museum', unit: 3, character: 'pip',
      lines: [
        line('Pip looks for the museum near the station.', 'Pip~Pip |busca~looks for~From buscar, to look for. |el museo~the museum |cerca de~near |la estación.~the station'),
        line('“Is it to the left?” asks Pip.', '¿Está~is it~From estar, used here to talk about location. |a la izquierda?~to the left |pregunta~asks |Pip.~Pip'),
        line('“No, go straight,” says Roux.', 'No,~no |sigue~keep going~An informal command from seguir. |todo recto,~straight ahead |dice~says |Roux.~Roux'),
        line('The museum is next to the pharmacy.', 'El museo~the museum |está~is |al lado de~next to |la farmacia.~the pharmacy'),
        line('But the museum is closed. They go to the café.', 'Pero~but |el museo~the museum |está cerrado.~is closed |Van~they go |al café.~to the café'),
      ],
    },
  ],
  fr: [
    {
      id: 'hello', title: 'Bonjour, voisin', subtitle: 'A new neighbor', unit: 1, character: 'pip',
      lines: [
        line('Pip opens the door.', 'Pip~Pip |ouvre~opens~From ouvrir, to open. |la porte.~the door'),
        line('“Hello!” says Roux.', 'Bonjour !~Hello!~A polite daytime greeting. |dit~says~From dire, to say. |Roux.~Roux'),
        line('“My name is Pip. What’s your name?”', 'Je m’appelle~my name is~Literally “I call myself.” |Pip.~Pip |Comment~how |tu t’appelles ?~what’s your name?~An informal way to ask someone’s name.'),
        line('“My name is Roux. Nice to meet you!”', 'Je m’appelle~my name is |Roux.~Roux |Enchanté !~Nice to meet you!~The speaker uses the masculine form. The feminine is enchantée.'),
        line('Roux is Pip’s new neighbor.', 'Roux~Roux |est~is~From être, to be. |le nouveau voisin~the new neighbor |de Pip.~of Pip / Pip’s'),
      ],
    },
    {
      id: 'cafe', title: 'Un café pour deux', subtitle: 'A café for two', unit: 2, character: 'roux',
      lines: [
        line('Pip and Roux go to the café.', 'Pip~Pip |et~and |Roux~Roux |vont~go~From aller, to go, with a plural subject. |au café.~to the café~Au combines à + le.'),
        line('Roux orders a coffee with milk.', 'Roux~Roux |commande~orders~From commander, to order. |un café au lait.~a coffee with milk'),
        line('Pip wants tea and an apple.', 'Pip~Pip |veut~wants~From vouloir, to want. |du thé~some tea~Du expresses an unspecified amount. |et~and |une pomme.~an apple'),
        line('“The bill, please,” says Pip.', 'L’addition,~the bill~L’ replaces la before a vowel. |s’il vous plaît,~please~A polite expression used with vous. |dit~says |Pip.~Pip'),
        line('“It’s my treat today,” says Roux.', 'Aujourd’hui,~today |c’est moi qui paie,~I’m the one paying~C’est moi qui emphasizes who is doing the action. |dit~says |Roux.~Roux'),
      ],
    },
    {
      id: 'museum', title: 'Où est le musée ?', subtitle: 'A detour on the way to the museum', unit: 3, character: 'pip',
      lines: [
        line('Pip looks for the museum near the station.', 'Pip~Pip |cherche~looks for~Chercher takes a direct object. |le musée~the museum |près de~near |la gare.~the train station'),
        line('“Is it to the left?” asks Pip.', 'C’est~is it~A yes/no question can be formed with rising intonation. |à gauche ?~to the left |demande~asks |Pip.~Pip'),
        line('“No, go straight ahead,” says Roux.', 'Non,~no |continue~keep going~An informal command from continuer. |tout droit,~straight ahead |dit~says |Roux.~Roux'),
        line('The museum is next to the pharmacy.', 'Le musée~the museum |est~is |à côté de~next to |la pharmacie.~the pharmacy'),
        line('But the museum is closed. They go to the café.', 'Mais~but |le musée~the museum |est fermé.~is closed |Ils vont~they go |au café.~to the café'),
      ],
    },
  ],
};
