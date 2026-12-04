// Biblioteca educativa. "pages" indica de qué páginas sale cada tema.
// Las frases son originales: no se copian textos ni ilustraciones de los libros.
const w = (word, icon) => ({ word, icon })
const q = (prompt, icon, answer, options, say) => ({ prompt, icon, answer, options, say: say || prompt })
const yn = (prompt, icon, yes) => q(prompt, icon, yes ? 'yes' : 'no', ['yes', 'no'])

const toys = [w('doll','🪆'),w('ball','⚽'),w('kite','🪁'),w('game','🎲'),w('car','🚗'),w('scooter','🛴'),w('bike','🚲'),w('robot','🤖'),w('alien','👽'),w('balloon','🎈')]
const classroom = [w('cupboard','🗄️'),w('desk','svg:desk'),w('computer','💻'),w('pen','🖊️'),w('pencil','✏️'),w('book','📕'),w('rubber','svg:rubber'),w('crayon','🖍️'),w('chair','🪑'),w('ruler','📏')]
const feelings = [w('happy','😄'),w('sad','😢'),w('angry','😠'),w('sleepy','😴'),w('scary','👹'),w('funny','🤪')]
const body = [w('head','👤'),w('ears','👂'),w('hands','🙌'),w('arms','💪'),w('legs','🦵'),w('face','🙂'),w('eyes','👀'),w('nose','👃'),w('mouth','👄'),w('feet','🦶')]
const family = [w('mum','👩'),w('dad','👨'),w('brother','👦'),w('sister','👧'),w('grandma','👵'),w('grandpa','👴')]
const colours = ['green','white','blue','orange','red','yellow','purple','brown','pink','black'].map(c => w(c, 'color:' + c))
const numbers = ['one','two','three','four','five','six','seven','eight','nine','ten'].map((n, i) => w(n, 'num:' + (i + 1)))
const days = ['Monday','Tuesday','Wednesday','Thursday','Friday','Saturday','Sunday']

const listen = (id, title, words) => ({ id, type: 'listen', title, words })
const pick = (id, title, words) => ({ id, type: 'pick', title, words })
const match = (id, title, words) => ({ id, type: 'match', title, words })
const spell = (id, title, words) => ({ id, type: 'spell', title, words })
const quiz = (id, title, questions) => ({ id, type: 'quiz', title, questions })
const sort = (id, title, bins, items) => ({ id, type: 'sort', title, bins, items })
const order = (id, title, sequence) => ({ id, type: 'order', title, sequence })
const vocab = (id, words, spellWords) => [
  listen(id + '-l', 'Escucha y observa', words),
  pick(id + '-p', 'Escucha y elige', words),
  match(id + '-m', 'Relaciona', words),
  ...(spellWords ? [spell(id + '-s', 'Completa la palabra', words.filter(x => spellWords.includes(x.word)))] : [])
]

export const subjects = [
  { id: 'ingles', name: 'Inglés', icon: '🇬🇧', color: '#cfe6ff', lang: 'en', units: [
    { id: 'en-w', title: 'Welcome', pages: 'Activity Book pp. 4–7', activities: [
      ...vocab('en-w-fam', family),
      pick('en-w-col', 'Colores', colours), pick('en-w-num', 'Números 1–10', numbers),
      { id: 'en-w-days', type: 'order', title: 'Ordena los días', sequence: days } ] },
    { id: 'en-1', title: 'Unit 1 · Fantastic toys', pages: 'Activity Book pp. 8–19', activities: [
      ...vocab('en-1', toys, ['doll','ball','kite','game','car','bike']),
      quiz('en-1-q', 'Yes or no?', [yn('Is it a kite?','🪁',true), yn('Is it a robot?','🚗',false), yn('Is it a ball?','🎈',false), yn('Is it a scooter?','🛴',true), yn('Is it an alien?','👽',true)]),
      sort('en-1-b', 'Palabras con b', ['con b','sin b'], [['ball',0],['bike',0],['kite',1],['game',1],['brother',0],['doll',1]]) ] },
    { id: 'en-2', title: 'Unit 2 · Happy classrooms', pages: 'Activity Book pp. 20–31', activities: [
      ...vocab('en-2', classroom, ['desk','pen','book','chair','ruler']),
      ...vocab('en-2-f', feelings, ['sad','happy','angry']),
      { id: 'en-2-pos', type: 'quiz', title: "Where's the ball?", questions: ['in','on','under'].flatMap(p => [q("Where's the ball?", 'pos:' + p, p, ['in','on','under'])]) },
      quiz('en-2-q', 'Are they…?', [yn('Is she happy?','😄',true), yn('Is he angry?','😴',false), yn('Is she sleepy?','😴',true), yn('Is he sad?','😄',false)]),
      sort('en-2-rb', 'Letras r y b', ['r','b'], [['red',0],['ruler',0],['blue',1],['book',1],['big',1],['robot',0]]) ] },
    { id: 'en-3', title: 'Unit 3 · Forest faces', pages: 'Activity Book pp. 32–43', activities: [
      ...vocab('en-3', body, ['face','eyes','nose','feet','hands','legs']),
      { id: 'en-3-who', type: 'who', title: 'Which is the girl or boy with…?', kids: [
        { say: "She's got long blonde hair and blue eyes.", icon: 'kid:blonde:blue:long' },
        { say: "He's got short black hair and brown eyes.", icon: 'kid:black:brown:short' },
        { say: "She's got long red hair and green eyes.", icon: 'kid:red:green:long' },
        { say: "He's got short brown hair and blue eyes.", icon: 'kid:brown:blue:short' } ] },
      sort('en-3-hr', 'Letras h y r', ['h','r'], [['hand',0],['head',0],['happy',0],['red',1],['ruler',1],['rubber',1]]),
      sort('en-3-pl', 'Uno o varios', ['uno','varios'], [['nose',0],['mouth',0],['eyes',1],['ears',1],['legs',1],['head',0]]) ] }
  ] },
  { id: 'lengua', name: 'Lengua', icon: '📖', color: '#ffd9d6', lang: 'es-ES', note: 'Hecho a partir del índice (p. 4). Faltan las lecciones del libro: las palabras de ejemplo son de la app.', units: [
    { id: 'le-0', title: 'Comenzamos: vocales y P, M, L', pages: 'Índice p. 4', activities: [
      sort('le-0-v', 'Vocal o consonante', ['vocal','consonante'], [['A',0],['P',1],['E',0],['M',1],['I',0],['L',1]]),
      quiz('le-0-q', '¿Con qué letra empieza?', [...[['pato','🦆','P'],['mano','✋','M'],['luna','🌙','L'],['pera','🍐','P']].map(([word, icon, a]) => q('¿Con qué letra empieza?', icon, a, ['L','M','P'], word))]) ] },
    ...[['le-1','Un tesoro bajo el mar',[['sol','☀️','S'],['taza','☕','T'],['dado','🎲','D'],['nube','☁️','N'],['foca','🦭','F']]],
        ['le-2','El puerto de los Esqueletos',[['rana','🐸','R'],['huevo','🥚','H'],['casa','🏠','C'],['queso','🧀','Q'],['gato','🐱','G']]],
        ['le-3','En busca del pez de plata',[['barco','⛵','B'],['vaca','🐮','V'],['zapato','👞','Z'],['jirafa','🦒','J'],['llave','🔑','LL']]]
    ].map(([id, title, list], i) => ({ id, title: `Unidad ${i + 1} · ${title}`, pages: 'Índice p. 4', activities: [
      quiz(id + '-q', '¿Con qué letra empieza?', list.map(([word, icon, a], k) => q('¿Con qué letra empieza?', icon, a, [a, list[(k + 1) % 5][2], list[(k + 3) % 5][2]].sort(), word))),
      match(id + '-m', 'Une palabra y dibujo', list.map(([word, icon]) => w(word, icon))) ] }))
  ] },
  { id: 'mates', name: 'Matemáticas', icon: '🔢', color: '#d9d6ff', lang: 'es-ES', note: 'Objetivos de las pp. 15, 35 y 57. Los ejercicios son de la app: faltan las lecciones del libro.', units: [
    { id: 'ma-1', title: 'Unidad 1 · Los números del 0 al 10', pages: 'pp. 4, 15', activities: [
      { id: 'ma-1-c', type: 'math', title: 'Cuenta', kind: 'count' },
      { id: 'ma-1-g', type: 'math', title: '¿Cuál es mayor?', kind: 'greater' },
      pick('ma-1-f', 'Formas', [w('círculo','🔵'),w('cuadrado','🟦'),w('triángulo','🔺')]) ] },
    { id: 'ma-2', title: 'Unidad 2 · La suma y la resta', pages: 'pp. 4, 34–35', activities: [
      { id: 'ma-2-s', type: 'math', title: 'Sumar hasta 10', kind: 'add' },
      { id: 'ma-2-r', type: 'math', title: 'Restar hasta 10', kind: 'sub' },
      sort('ma-2-sr', '¿Suma o resta?', ['suma','resta'], [['3 + 4',0],['5 − 2',1],['6 + 1',0],['8 − 3',1]]) ] },
    { id: 'ma-3', title: 'Unidad 3 · Los números hasta el 19', pages: 'pp. 4, 56–57', activities: [
      { id: 'ma-3-d', type: 'math', title: 'Decena y unidades', kind: 'tens' },
      { id: 'ma-3-a', type: 'math', title: 'Anterior y posterior', kind: 'neighbour' },
      { id: 'ma-3-o', type: 'order', title: 'Ordena del 11 al 16', sequence: ['11','12','13','14','15','16'], lang: 'es-ES' } ] }
  ] },
  { id: 'natural', name: 'Natural Science', icon: '🌱', color: '#d5f2d0', lang: 'en', note: 'Vocabulario de las portadas de unidad. Faltan las lecciones.', units: [
    { id: 'ns-1', title: 'Unit 1 · We are all special', pages: 'pp. 8–9', activities: vocab('ns-1', [w('boy','👦'),w('girl','👧'),w('short','svg:short'),w('tall','svg:tall'),w('grow','🌱'),w('happy','😄')], ['boy','girl','grow']) },
    { id: 'ns-2', title: 'Unit 2 · A healthy life', pages: 'pp. 24–25', activities: vocab('ns-2', [w('swim','🏊'),w('swimsuit','🩱'),w('goggles','🥽'),w('exercise','🤸'),w('swimming pool','svg:pool'),w('cap','🧢')], ['swim','cap']) },
    { id: 'ns-3', title: 'Unit 3 · Plants', pages: 'pp. 42–45', activities: vocab('ns-3', [w('plants','🪴'),w('leaves','🍃'),w('grass','🌾'),w('flowers','🌸'),w('stem','svg:stem'),w('soil','svg:soil')], ['stem','soil','grass']) }
  ] },
  { id: 'social', name: 'Social Science', icon: '🏘️', color: '#f0d9f7', lang: 'en', note: 'Vocabulario de las portadas de unidad. Faltan las lecciones.', units: [
    { id: 'ss-1', title: 'Unit 1 · My family and my school', pages: 'pp. 8–9', activities: vocab('ss-1', [w('house','🏠'),w('family','👪'),w('son','👦'),w('father','👨'),w('play','🪁'),w('laugh','😂')], ['son','play']) },
    { id: 'ss-2', title: 'Unit 2 · My home', pages: 'pp. 24–25', activities: vocab('ss-2', [w('eat','🍽️'),w('home','🏡'),w('flat','🏢'),w('table','svg:desk'),w('window','🪟'),w('kitchen','🍳')], ['eat','home','flat']) },
    { id: 'ss-3', title: 'Unit 3 · My neighbourhood', pages: 'pp. 42–45', activities: vocab('ss-3', [w('trees','🌳'),w('road','🛣️'),w('street','🏙️'),w('pavement','🚶'),w('neighbourhood','🏘️')], ['road','trees']) }
  ] }
]

// Módulo permanente de vocales. Palabras propias de la app (no proceden de los libros).
const es = [['A','abeja','🐝'],['E','elefante','🐘'],['I','isla','🏝️'],['O','oso','🐻'],['U','uvas','🍇']]
const en = [['A','apple','🍎'],['E','egg','🥚'],['I','igloo','svg:igloo'],['O','orange','🍊'],['U','umbrella','☂️']]
const vowelSet = (id, list, lang, title) => ({ id, title, pages: 'Material de la app', lang, activities: [
  listen(id + '-l', 'Escucha las vocales', list.map(([l, word, icon]) => ({ word, icon, label: `${l} · ${word}` }))),
  quiz(id + '-q', '¿Con qué vocal empieza?', list.map(([l, word, icon], k) => q(lang === 'en' ? 'What does it start with?' : '¿Con qué vocal empieza?', icon, l, [l, list[(k + 1) % 5][0], list[(k + 2) % 5][0]].sort(), word))),
  match(id + '-m', 'Relaciona', list.map(([, word, icon]) => ({ word, icon }))),
  spell(id + '-s', 'Completa la palabra', list.slice(1).map(([, word, icon]) => ({ word, icon })).filter(x => x.word.length < 7))
] })
export const vowels = { id: 'vocales', name: 'Vocales', icon: '🔤', color: '#fff0b8', units: [
  vowelSet('vo-es', es, 'es-ES', 'Vocales en español'), vowelSet('vo-en', en, 'en', 'Vowels in English') ] }


// Unidad 3 ampliada a partir de las capturas aportadas por la familia (Lengua, pp. 70–103).
// Actividades originales basadas en los objetivos visibles; no reproducen páginas ni ilustraciones.
const lenguaU3 = (() => {
  const groups = [
    ['Ñ', [['leña','🪵'],['niño','👦'],['piña','🍍'],['muñeca','🪆'],['montaña','🏔️']]],
    ['LL', [['llave','🔑'],['lluvia','🌧️'],['llama','🦙'],['caballo','🐴'],['botella','🍼']]],
    ['Y', [['yate','⛵'],['yema','🥚'],['yogur','🥣'],['yoyo','🪀'],['payaso','🤡']]],
    ['J', [['jaula','🪺'],['jirafa','🦒'],['jabón','🧼'],['joya','💎'],['jefe','🧑‍✈️']]],
    ['Z', [['zanahoria','🥕'],['zueco','👞'],['taza','☕'],['lazo','🎀'],['cereza','🍒']]],
    ['V', [['volcán','🌋'],['vela','🕯️'],['vaca','🐮'],['vestido','👗'],['avión','✈️']]],
    ['B', [['ballena','🐋'],['billete','💶'],['balón','⚽'],['abeja','🐝'],['bañera','🛁']]]
  ];
  const activities = groups.flatMap(([letter, pairs]) => {
    const words = pairs.map(([word, icon]) => w(word, icon));
    return [
      listen('le-u3-'+letter+'-l','Escucha palabras con '+letter,words),
      pick('le-u3-'+letter+'-p','Encuentra el sonido '+letter,words),
      match('le-u3-'+letter+'-m','Relaciona palabra y dibujo',words),
      spell('le-u3-'+letter+'-s','Completa las palabras',words)
    ];
  });
  const syllables = [
    q('¿Cuántas sílabas tiene «lata»?','🥫','2',['1','2','3']),
    q('¿Cuántas sílabas tiene «comida»?','🍽️','3',['1','2','3']),
    q('¿Qué palabra tiene tres sílabas?','🖼️','comida',['lata','pez','comida']),
    q('¿Qué palabra tiene dos sílabas?','🖼️','lata',['comida','mariposa','lata'])
  ];
  activities.push(
    quiz('le-u3-silabas','Palabras y sílabas',syllables),
    sort('le-u3-tipo','Palabras cortas y largas',['2 sílabas','3 sílabas'],[['lata',0],['comida',1],['casa',0],['zanahoria',1]]),
    quiz('le-u3-frases','Construye oraciones',[
      q('¿Cuál es una oración completa?','🧒','La niña juega.',['La niña juega.','Niña la.','Juega niña la.']),
      q('¿Qué necesita una oración al final?','✏️','Punto',['Coma','Punto','Guion'])
    ]),
    quiz('le-u3-menu','Comprende un menú',[
      q('¿Qué plato contiene verduras?','🥗','Ensalada verde',['Compota','Ensalada verde','Yogur']),
      q('¿Qué puede terminar con una fruta?','🍓','Un menú',['Una letra','Un menú','Una sílaba'])
    ]),
    order('le-u3-orden','Ordena las palabras de la frase',['La','niña','lee'])
  );
  return {id:'le-u3',title:'Unidad 3 · Letras, sílabas y textos',pages:'Capturas aportadas: pp. 70–103',lang:'es-ES',activities};
})();
subjects.find(s => s.id === 'lengua').units.push(lenguaU3);

// Unidad 3 de Matemáticas a partir de las capturas aportadas (pp. 57–81).
const matesU3 = {
  id:'ma-u3', title:'Unidad 3 · Números hasta el 19, formas y problemas',
  pages:'Capturas aportadas: pp. 57–81', lang:'es-ES',
  activities:[
    {id:'ma-u3-count',type:'math',title:'Cuenta hasta el 19',kind:'count19'},
    {id:'ma-u3-tens',type:'math',title:'Decenas y unidades',kind:'tens'},
    {id:'ma-u3-neighbour',type:'math',title:'Número anterior y posterior',kind:'neighbour'},
    {id:'ma-u3-add',type:'math',title:'Sumas hasta el 19',kind:'add19'},
    {id:'ma-u3-sub',type:'math',title:'Restas hasta el 19',kind:'sub19'},
    order('ma-u3-order','Ordena los números del 0 al 19',Array.from({length:20},(_,i)=>String(i))),
    sort('ma-u3-lines','Tipos de líneas',['curvas','rectas','poligonales'],[['onda curva',0],['línea recta',1],['zigzag',2],['círculo',0],['segmento',1],['hexágono',2]]),
    match('ma-u3-shapes','Relaciona las formas',[
      w('círculo','⚪'),w('cuadrado','🟦'),w('triángulo','🔺')
    ]),
    quiz('ma-u3-equal','El signo igual',[
      q('¿Qué significa el signo igual?','⚖️','Tiene el mismo valor',['Es mayor','Tiene el mismo valor','Es menor']),
      q('¿Qué suma vale 8?','🍊','4 + 4',['4 + 3','4 + 4','5 + 4']),
      q('¿Qué resta vale 5?','🧮','8 − 3',['8 − 2','8 − 3','9 − 3'])
    ]),
    quiz('ma-u3-problems','Piensa y resuelve problemas',[
      q('Hay 3 bicis azules y 2 rojas. ¿Cuántas hay en total?','🚲','5',['4','5','6']),
      q('Hay 6 coches y se van 2. ¿Cuántos quedan?','🚗','4',['3','4','8']),
      q('Hay 3 pelotas y llegan 2 más. ¿Cuántas hay?','⚽','5',['1','5','6'])
    ]),
    quiz('ma-u3-pictograms','Lee un pictograma',[
      q('Si cada dibujo representa 1 globo, ¿qué indica contar 4 dibujos?','🎈','4 globos',['3 globos','4 globos','5 globos']),
      q('¿Qué hacemos para comparar dos grupos?','📊','Contar los elementos',['Ignorarlos','Contar los elementos','Cambiar los dibujos'])
    ])
  ]
};
subjects.find(s => s.id === 'mates').units.push(matesU3);

export const allSubjects = [vowels, ...subjects]
export const allActivities = allSubjects.flatMap(s => s.units.flatMap(u => u.activities.map(a => ({ ...a, subject: s, unit: u }))))
