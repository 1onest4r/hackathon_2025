// Question bank for demo gameplay (static content)
// The structure covers both Classic (Kahoot-style) and Jeopardy modes.
window.KAHOOLITE_QUESTION_BANK = {
  classic: {
    Mathematics: [
      {
        id: 'math-1',
        prompt: 'What is the slope of the line passing through (2, 3) and (6, 11)?',
        options: ['1', '2', '4', '8'],
        answer: 1,
        explanation: 'Slope = (11 - 3) / (6 - 2) = 8 / 4 = 2.'
      },
      {
        id: 'math-2',
        prompt: 'Factor the quadratic expression x² + 6x + 9.',
        options: ['(x + 3)(x + 3)', '(x + 2)(x + 4)', '(x + 1)(x + 9)', '(x - 3)(x - 3)'],
        answer: 0,
        explanation: 'x² + 6x + 9 is a perfect square trinomial: (x + 3)².'
      },
      {
        id: 'math-3',
        prompt: 'Which graph represents a function with a negative slope?',
        options: ['Line rising left to right', 'Line falling left to right', 'Horizontal line', 'Vertical line'],
        answer: 1,
        explanation: 'Negative slope means the line falls as x increases.'
      }
    ],
    Science: [
      {
        id: 'science-1',
        prompt: 'What organelle is known as the powerhouse of the cell?',
        options: ['Nucleus', 'Mitochondria', 'Ribosome', 'Golgi apparatus'],
        answer: 1,
        explanation: "Mitochondria produce ATP, the cell's energy currency."
      },
      {
        id: 'science-2',
        prompt: 'Which gas do plants absorb during photosynthesis?',
        options: ['Oxygen', 'Carbon dioxide', 'Nitrogen', 'Hydrogen'],
        answer: 1,
        explanation: 'Plants absorb CO2 and release O2.'
      },
      {
        id: 'science-3',
        prompt: 'What is the primary source of energy in most food chains?',
        options: ['The sun', 'Producers', 'Consumers', 'Decomposers'],
        answer: 0,
        explanation: 'Sunlight drives photosynthesis at the base of food chains.'
      }
    ],
    History: [
      {
        id: 'history-1',
        prompt: 'In which year did World War II end?',
        options: ['1939', '1945', '1950', '1961'],
        answer: 1,
        explanation: 'World War II ended in 1945.'
      },
      {
        id: 'history-2',
        prompt: 'Who wrote the Declaration of Independence?',
        options: ['George Washington', 'Thomas Jefferson', 'Benjamin Franklin', 'John Adams'],
        answer: 1,
        explanation: 'Thomas Jefferson was the primary author.'
      },
      {
        id: 'history-3',
        prompt: 'The Renaissance began in which country?',
        options: ['France', 'England', 'Italy', 'Spain'],
        answer: 2,
        explanation: 'The Renaissance began in Italy, particularly Florence.'
      }
    ],
    Languages: [
      {
        id: 'lang-1',
        prompt: 'What is the synonym of "rapid"?',
        options: ['Slow', 'Quick', 'Careful', 'Quiet'],
        answer: 1,
        explanation: '"Rapid" means fast or quick.'
      },
      {
        id: 'lang-2',
        prompt: 'Identify the correct sentence.',
        options: ["She don't like apples.", "She doesn't likes apples.", "She doesn't like apples.", 'She not like apples.'],
        answer: 2,
        explanation: 'Subject-verb agreement: "She does not like apples."'
      },
      {
        id: 'lang-3',
        prompt: 'What does the idiom "break the ice" mean?',
        options: ['Shatter something cold', 'Start a conversation', 'Cause trouble', 'Escape quickly'],
        answer: 1,
        explanation: '"Break the ice" means to start a conversation in a friendly way.'
      }
    ],
    Geography: [
      {
        id: 'geo-1',
        prompt: 'Which river flows through Egypt and is vital to its agriculture?',
        options: ['Amazon', 'Nile', 'Yangtze', 'Mississippi'],
        answer: 1,
        explanation: 'The Nile River is essential to Egypt.'
      },
      {
        id: 'geo-2',
        prompt: 'What is the capital city of Canada?',
        options: ['Toronto', 'Vancouver', 'Ottawa', 'Montreal'],
        answer: 2,
        explanation: "Ottawa is Canada's capital."
      },
      {
        id: 'geo-3',
        prompt: 'Which continent has the largest desert?',
        options: ['Asia', 'Africa', 'Australia', 'Antarctica'],
        answer: 3,
        explanation: 'Antarctica is the largest desert by area.'
      }
    ],
    Technology: [
      {
        id: 'tech-1',
        prompt: 'Which data structure follows First-In, First-Out ordering?',
        options: ['Stack', 'Queue', 'Tree', 'Graph'],
        answer: 1,
        explanation: 'Queues follow FIFO ordering.'
      },
      {
        id: 'tech-2',
        prompt: 'Which part of a computer performs calculations and tasks?',
        options: ['Hard Drive', 'CPU', 'GPU', 'RAM'],
        answer: 1,
        explanation: 'The Central Processing Unit performs calculations.'
      },
      {
        id: 'tech-3',
        prompt: 'What does HTML stand for?',
        options: ['Hyper Trainer Marking Language', 'Hyper Text Markup Language', 'Hyper Tool Multi Language', 'Hyperlinks and Text Mark Language'],
        answer: 1,
        explanation: 'HTML stands for Hyper Text Markup Language.'
      }
    ]
  },
  jeopardy: {
    Mathematics: [
      {
        label: 'Algebra',
        questions: [
          { value: 20, prompt: 'Solve for x: 2x + 6 = 14.', options: ['2', '3', '4', '5'], answer: 2 },
          { value: 40, prompt: 'What is the vertex of y = (x - 2)² + 3?', options: ['(2, 3)', '(3, 2)', '(-2, 3)', '(2, -3)'], answer: 0 },
          { value: 60, prompt: 'If f(x) = 3x - 2, what is f⁻¹(x)?', options: ['(x + 2)/3', '(x - 2)/3', '3x + 2', 'x/3 - 2'], answer: 1 },
          { value: 80, prompt: 'Simplify: (x² - 9)/(x - 3) for x ≠ 3.', options: ['x + 3', 'x - 3', 'x² + 3', 'x + 9'], answer: 0 },
          { value: 100, prompt: 'What are the solutions to x² - 5x + 6 = 0?', options: ['x = 2 or 3', 'x = -2 or -3', 'x = 1 or 6', 'x = -1 or -6'], answer: 0 }
        ]
      },
      {
        label: 'Geometry',
        questions: [
          { value: 20, prompt: 'Sum of angles in a triangle equals…', options: ['90°', '180°', '270°', '360°'], answer: 1 },
          { value: 40, prompt: 'The area of a circle formula is…', options: ['πr', 'πr²', '2πr', 'r²/π'], answer: 1 },
          { value: 60, prompt: 'A right triangle with legs 3 and 4 has hypotenuse…', options: ['5', '6', '7', '8'], answer: 0 },
          { value: 80, prompt: 'Interior angles of a pentagon sum to…', options: ['360°', '450°', '540°', '720°'], answer: 2 },
          { value: 100, prompt: 'Circumference of a circle with diameter 10?', options: ['10π', '5π', '20π', 'π/10'], answer: 0 }
        ]
      }
    ],
    Science: [
      {
        label: 'Biomes',
        questions: [
          { value: 20, prompt: 'Which biome has the highest biodiversity?', options: ['Tundra', 'Desert', 'Rainforest', 'Taiga'], answer: 2 },
          { value: 40, prompt: 'Which biome is characterized by permafrost?', options: ['Savanna', 'Tundra', 'Grassland', 'Temperate forest'], answer: 1 },
          { value: 60, prompt: 'What is the top layer of a rainforest called?', options: ['Canopy', 'Understory', 'Emergent', 'Forest floor'], answer: 2 },
          { value: 80, prompt: 'Which biome is dominated by coniferous trees?', options: ['Taiga', 'Desert', 'Chaparral', 'Wetlands'], answer: 0 },
          { value: 100, prompt: 'Which ocean zone has the least sunlight?', options: ['Photic', 'Aphotic', 'Neritic', 'Intertidal'], answer: 1 }
        ]
      },
      {
        label: 'Food Webs',
        questions: [
          { value: 20, prompt: 'Producers obtain energy from…', options: ['Sunlight', 'Other animals', 'Decomposition', 'Fungi'], answer: 0 },
          { value: 40, prompt: 'Which is a secondary consumer?', options: ['Grass', 'Rabbit', 'Fox', 'Mushroom'], answer: 2 },
          { value: 60, prompt: 'Energy transfer between trophic levels averages…', options: ['10%', '25%', '50%', '90%'], answer: 0 },
          { value: 80, prompt: 'What happens if apex predators disappear?', options: ['Population keeps balance', 'Herbivores explode', 'No change', 'Producers vanish'], answer: 1 },
          { value: 100, prompt: 'In a food web, decomposers…', options: ['Start the chain', 'Recycle nutrients', 'Are primary consumers', 'Provide energy to sun'], answer: 1 }
        ]
      }
    ],
    History: [
      {
        label: 'Timelines',
        questions: [
          { value: 20, prompt: 'American Revolution began in…', options: ['1775', '1783', '1812', '1861'], answer: 0 },
          { value: 40, prompt: 'The French Revolution started in…', options: ['1765', '1789', '1804', '1848'], answer: 1 },
          { value: 60, prompt: 'The Magna Carta signed in…', options: ['1066', '1215', '1492', '1776'], answer: 1 },
          { value: 80, prompt: 'World War I began in…', options: ['1914', '1917', '1919', '1939'], answer: 0 },
          { value: 100, prompt: 'Fall of the Berlin Wall occurred in…', options: ['1987', '1989', '1991', '1993'], answer: 1 }
        ]
      },
      {
        label: 'Leaders',
        questions: [
          { value: 20, prompt: 'Who was the first US President?', options: ['Jefferson', 'Washington', 'Lincoln', 'Franklin'], answer: 1 },
          { value: 40, prompt: 'Nelson Mandela fought apartheid in…', options: ['South Africa', 'Ghana', 'Kenya', 'Nigeria'], answer: 0 },
          { value: 60, prompt: "Who led India's nonviolent independence?", options: ['Nehru', 'Gandhi', 'Patel', 'Bose'], answer: 1 },
          { value: 80, prompt: 'Which leader started the New Deal?', options: ['Theodore Roosevelt', 'Franklin D. Roosevelt', 'Truman', 'Eisenhower'], answer: 1 },
          { value: 100, prompt: 'Who was the UK Prime Minister during WWII?', options: ['Churchill', 'Attlee', 'Chamberlain', 'Macmillan'], answer: 0 }
        ]
      }
    ],
    Languages: [
      {
        label: 'Grammar',
        questions: [
          { value: 20, prompt: 'Identify the verb in "She quickly ran home."', options: ['She', 'quickly', 'ran', 'home'], answer: 2 },
          { value: 40, prompt: 'Choose the correct article: "I saw ___ elephant."', options: ['a', 'an', 'the', 'no article'], answer: 1 },
          { value: 60, prompt: 'Which is a subordinating conjunction?', options: ['And', 'But', 'Because', 'For'], answer: 2 },
          { value: 80, prompt: 'Select the sentence with correct punctuation.', options: ["It's raining outside.", "Its raining outside.", "Its raining, outside.", "Its' raining outside."], answer: 0 },
          { value: 100, prompt: 'Which tense describes "will have finished"?', options: ['Future simple', 'Future perfect', 'Future progressive', 'Present perfect'], answer: 1 }
        ]
      },
      {
        label: 'Vocabulary',
        questions: [
          { value: 20, prompt: 'Meaning of "benevolent"?', options: ['Kind', 'Mean', 'Lazy', 'Loud'], answer: 0 },
          { value: 40, prompt: 'Opposite of "scarce"?', options: ['Rare', 'Plentiful', 'Limited', 'Short'], answer: 1 },
          { value: 60, prompt: 'Which word is an adjective?', options: ['Jump', 'Happiness', 'Blue', 'Swiftly'], answer: 2 },
          { value: 80, prompt: 'Choose the idiom meaning "avoid the main topic."', options: ['Hit the sack', 'Break a leg', 'Beat around the bush', 'Hit the nail on the head'], answer: 2 },
          { value: 100, prompt: 'Synonym for "meticulous"?', options: ['Careless', 'Thorough', 'Quick', 'Casual'], answer: 1 }
        ]
      }
    ],
    Geography: [
      {
        label: 'World Capitals',
        questions: [
          { value: 20, prompt: 'Capital of Japan?', options: ['Seoul', 'Tokyo', 'Kyoto', 'Beijing'], answer: 1 },
          { value: 40, prompt: 'Capital of Australia?', options: ['Sydney', 'Melbourne', 'Canberra', 'Perth'], answer: 2 },
          { value: 60, prompt: 'Capital of Brazil?', options: ['Rio', 'Brasília', 'São Paulo', 'Recife'], answer: 1 },
          { value: 80, prompt: 'Capital of Kenya?', options: ['Mombasa', 'Kampala', 'Nairobi', 'Dar es Salaam'], answer: 2 },
          { value: 100, prompt: 'Capital of Iceland?', options: ['Reykjavík', 'Oslo', 'Helsinki', 'Copenhagen'], answer: 0 }
        ]
      },
      {
        label: 'Landforms',
        questions: [
          { value: 20, prompt: 'Largest desert in the world?', options: ['Sahara', 'Gobi', 'Antarctic', 'Kalahari'], answer: 2 },
          { value: 40, prompt: 'Which is a peninsula?', options: ['Great Plains', 'Florida', 'Andes', 'Ganges'], answer: 1 },
          { value: 60, prompt: 'A valley formed by glaciers is called…', options: ['V-shaped', 'U-shaped', 'Plateau', 'Delta'], answer: 1 },
          { value: 80, prompt: 'Which is an archipelago?', options: ['Himalayas', 'Caribbean Islands', 'Amazon Basin', 'Rocky Mountains'], answer: 1 },
          { value: 100, prompt: 'The deepest ocean trench is…', options: ['Puerto Rico Trench', 'Tonga Trench', 'Mariana Trench', 'Java Trench'], answer: 2 }
        ]
      }
    ],
    Technology: [
      {
        label: 'Computing Basics',
        questions: [
          { value: 20, prompt: 'What does CPU stand for?', options: ['Central Processing Unit', 'Central Power Unit', 'Control Processing Utility', 'Core Program Unit'], answer: 0 },
          { value: 40, prompt: 'RAM is used for…', options: ['Permanent storage', 'Temporary working memory', 'Graphics rendering', 'Network access'], answer: 1 },
          { value: 60, prompt: 'Binary is composed of…', options: ['0 and 1', 'A to Z', '0-9', '1-9'], answer: 0 },
          { value: 80, prompt: 'Which device converts digital signals to analog?', options: ['Router', 'Modem', 'Switch', 'Firewall'], answer: 1 },
          { value: 100, prompt: 'Which protocol secures web traffic?', options: ['HTTP', 'FTP', 'HTTPS', 'SMTP'], answer: 2 }
        ]
      },
      {
        label: 'Coding & Logic',
        questions: [
          { value: 20, prompt: 'A loop that never ends is called…', options: ['Infinite loop', 'Finite loop', 'While loop', 'For loop'], answer: 0 },
          { value: 40, prompt: 'What symbol starts a comment in JavaScript?', options: ['//', '##', '--', '/*'], answer: 0 },
          { value: 60, prompt: 'Which boolean operator returns true only if both conditions are true?', options: ['OR', 'AND', 'NOT', 'XOR'], answer: 1 },
          { value: 80, prompt: 'What structure is best for "true/false" branching?', options: ['For loop', 'If statement', 'Array', 'Class'], answer: 1 },
          { value: 100, prompt: 'Big O notation describes…', options: ['Algorithm efficiency', 'User interface design', 'Memory color coding', 'Hardware layout'], answer: 0 }
        ]
      }
    ]
  }
};


