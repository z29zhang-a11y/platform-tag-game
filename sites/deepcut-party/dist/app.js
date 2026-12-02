const Q=[['WORLD','Name a country containing the letter Z.'],['GAMES','Name a game played with a standard deck of cards.'],['NATURE','Name an animal that can live in a desert.'],['MUSIC','Name an instrument you play without blowing into it.'],['SCREEN','Name a movie with a one-word title.'],['FOOD','Name a food commonly eaten with chopsticks.'],['HISTORY','Name an ancient civilization.']];
const acceptedAnswers = [["new zealand","switzerland","brazil","belize","venezuela","kazakhstan","azerbaijan","mozambique","zambia","zimbabwe","tanzania","uzbekistan"],["poker","blackjack","solitaire","go fish","hearts","spades","bridge","war","euchre","cribbage","canasta","pinochle","whist"],["camel","snake","lizard","scorpion","fox","coyote","meerkat","tortoise","jerboa","oryx","addax","sandgrouse","bilby"],["piano","guitar","drums","violin","cello","harp","bass","xylophone","theremin","hurdy gurdy","kalimba","dulcimer","marimba"],["jaws","frozen","cars","up","alien","rocky","titanic","gladiator","psycho","gravity","coco","stalker","moonlight","arrival","memento","parasite","whiplash"],["sushi","noodles","rice","dumplings","ramen","tofu","kimchi","natto","tteokbokki","sashimi","gyoza","okonomiyaki"],["roman","rome","egyptian","egypt","greek","greece","maya","aztec","inca","persian","sumerian","akkadian","olmec","minoans","hittites","nabataean"]];
Q.push(
  ["WORLD","Name a country bordering Germany."],
  ["WORLD","Name a country on the Iberian Peninsula."],
  ["FOOD","Name a fruit that usually has one large pit."],
  ["WORLD","Name a Great Lake."],
  ["WORLD","Name a Canadian province on the Atlantic coast."],
  ["WORLD","Name a mainland Central American country."],
  ["WORLD","Name one of the six Australian states."],
  ["WORLD","Name a country that borders both Germany and Italy."],
  ["SCIENCE","Name a noble gas."],
  ["SCIENCE","Name a chemical element whose symbol is a single letter."],
  ["SPACE","Name one of the eight planets in our solar system."],
  ["SPACE","Name a planet with rings in our solar system."],
  ["SPACE","Name a planet with no moons."],
  ["NATURE","Name a living species of bear."],
  ["NATURE","Name a dog breed."],
  ["FOOD","Name a flavor of ice cream."],
  ["MUSIC","Name a string instrument in a standard string quartet."],
  ["SPORT","Name a position on a soccer team."],
  ["GAMES","Name a type of chess piece."],
  ["GAMES","Name one of the original three Kanto starter Pokemon."],
  ["FOOD","Name a cheese you might put on a sandwich."],
  ["WORDS","Name a month with exactly 30 days."],
  ["WORDS","Name a month whose English name starts with J."],
  ["HISTORY","Name one of the original thirteen American colonies."]
);
acceptedAnswers.push(
  ["france","poland","austria","switzerland","netherlands","denmark","belgium","luxembourg","czechia","czech republic"],
  ["spain","portugal","andorra"],
  ["peach","mango","cherry","plum","apricot","nectarine","avocado","olive","date","lychee","rambutan"],
  ["lake michigan","lake superior","lake erie","lake ontario","lake huron"],
  ["nova scotia","new brunswick","prince edward island","newfoundland and labrador","quebec"],
  ["costa rica","panama","guatemala","honduras","el salvador","belize","nicaragua"],
  ["queensland","victoria","new south wales","western australia","tasmania","south australia"],
  ["austria","switzerland"],
  ["helium","neon","argon","krypton","xenon","radon","oganesson"],
  ["oxygen","carbon","hydrogen","nitrogen","sulfur","phosphorus","potassium","boron","fluorine","iodine","uranium","vanadium","tungsten","yttrium"],
  ["earth","mars","jupiter","saturn","venus","mercury","uranus","neptune"],
  ["saturn","jupiter","uranus","neptune"],
  ["mercury","venus"],
  ["polar bear","grizzly bear","brown bear","american black bear","giant panda","sloth bear","sun bear","spectacled bear","asiatic black bear"],
  ["golden retriever","labrador retriever","poodle","bulldog","german shepherd","beagle","pug","chihuahua","boxer","dachshund","french bulldog","siberian husky","border collie","dalmatian","shih tzu","rottweiler","akita","basenji","bichon frise","whippet","greyhound","irish setter","shiba inu","samoyed","great dane","basset hound","corgi","pembroke welsh corgi","cardigan welsh corgi","labrador","husky"],
  ["vanilla","chocolate","strawberry","mint chocolate chip","cookies and cream","rocky road","butter pecan","chocolate chip","cookie dough","chocolate chip cookie dough","coffee","pistachio","ube","green tea","matcha","black sesame","rum raisin","salted caramel","coconut","mango","banana","peach","raspberry","lemon"],
  ["violin","cello","viola"],
  ["goalkeeper","striker","defender","midfielder","forward","winger","center back","fullback","sweeper","wing back","wingback","attacking midfielder","defensive midfielder","center midfielder","left back","right back","centre back","keeper","goalie"],
  ["king","queen","pawn","rook","bishop","knight"],
  ["charmander","squirtle","bulbasaur"],
  ["cheddar","swiss","american","american cheese","provolone","mozzarella","pepper jack","monterey jack","gouda","brie","colby","colby jack","cream cheese","havarti","gruyere","emmental","muenster","fontina","manchego","asiago","edam","goat cheese","smoked gouda","blue cheese","feta"],
  ["april","june","september","november"],
  ["january","july","june"],
  ["virginia","massachusetts","new york","pennsylvania","maryland","georgia","north carolina","south carolina","delaware","new jersey","connecticut","rhode island","new hampshire"]
);

// Keep the unused deck and the previous game's picks across reloads.
function drawQuestions(poolSize, count, storageKey) {
  let saved;
  try { saved = JSON.parse(localStorage.getItem(storageKey)); } catch {}
  const state = saved?.poolSize === poolSize ? saved : { unused: [], previous: [] };
  const selected = [];
  while (selected.length < count) {
    if (!state.unused.length) {
      state.unused = Array.from({ length: poolSize }, (_, index) => index);
      for (let i = poolSize - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [state.unused[i], state.unused[j]] = [state.unused[j], state.unused[i]];
      }
    }
    const fresh = state.unused.findIndex(id => !selected.includes(id) && !state.previous.includes(id));
    const next = fresh >= 0 ? fresh : state.unused.findIndex(id => !selected.includes(id));
    selected.push(state.unused.splice(next, 1)[0]);
  }
  state.previous = selected;
  state.poolSize = poolSize;
  try { localStorage.setItem(storageKey, JSON.stringify(state)); } catch {}
  return selected;
}

let partyDeck = [];
let activeAnswers = [];

const extraAnswers = {
  "letter Z": [
    "czechia",
    "eswatini",
    "kyrgyzstan",
    "bosnia and herzegovina"
  ],
  "one-word title": [
    "shrek",
    "ratatouille",
    "brave",
    "tangled",
    "moana",
    "encanto",
    "barbie",
    "oppenheimer",
    "inception",
    "interstellar",
    "dunkirk",
    "tenet",
    "dune",
    "goodfellas",
    "scarface",
    "heat",
    "speed",
    "se7en",
    "wanted",
    "her",
    "babe",
    "mulan",
    "pinocchio",
    "bambi",
    "dumbo",
    "casablanca",
    "amadeus",
    "predator",
    "robocop"
  ],
  "live in a desert": [
    "fennec fox",
    "kangaroo rat",
    "roadrunner",
    "gila monster",
    "desert tortoise",
    "thorny devil",
    "dromedary",
    "bactrian camel",
    "sidewinder",
    "horned lizard",
    "desert hedgehog",
    "fennec",
    "sand cat",
    "dingo"
  ],
  "without blowing": [
    "ukulele",
    "banjo",
    "mandolin",
    "viola",
    "double bass",
    "sitar",
    "tabla",
    "tambourine",
    "triangle",
    "gong",
    "timpani",
    "snare drum",
    "electric guitar",
    "accordion",
    "organ",
    "castanets",
    "claves",
    "steelpan",
    "glockenspiel",
    "vibraphone",
    "lyre"
  ],
  "eaten with chopsticks": [
    "udon",
    "soba",
    "pho",
    "hot pot",
    "spring rolls",
    "tempura",
    "pad thai",
    "bibimbap",
    "japchae",
    "yakisoba",
    "edamame",
    "dim sum",
    "bao",
    "wontons",
    "onigiri",
    "sukiyaki",
    "chow mein",
    "mapo tofu"
  ],
  "ancient civilization": [
    "babylonian",
    "assyrian",
    "phoenician",
    "carthaginian",
    "etruscan",
    "mycenaean",
    "indus valley civilization",
    "harappan",
    "ancient china",
    "shang dynasty",
    "zhou dynasty",
    "achaemenid empire",
    "ancient nubia",
    "kingdom of kush",
    "moche",
    "nazca",
    "zapotec",
    "toltec"
  ],
  "standard deck": [
    "rummy",
    "gin rummy",
    "crazy eights",
    "old maid",
    "snap",
    "slapjack",
    "speed",
    "spit",
    "president",
    "kemps",
    "cheat",
    "beggar my neighbour",
    "klondike",
    "freecell",
    "golf",
    "egyptian ratscrew",
    "oh hell",
    "schnapsen"
  ],
  "besides a planet": [
    "earths moon",
    "pluto",
    "ceres",
    "eris",
    "haumea",
    "makemake",
    "europa",
    "io",
    "ganymede",
    "callisto",
    "titan",
    "enceladus",
    "triton",
    "phobos",
    "deimos",
    "asteroid belt",
    "halleys comet",
    "solar wind",
    "interplanetary dust"
  ],
  "does not use a ball": [
    "archery",
    "cycling",
    "rowing",
    "sailing",
    "surfing",
    "snowboarding",
    "skateboarding",
    "karate",
    "judo",
    "taekwondo",
    "weightlifting",
    "gymnastics",
    "diving",
    "speed skating",
    "figure skating",
    "canoeing",
    "kayaking",
    "hurdles",
    "marathon",
    "track and field",
    "ice hockey",
    "badminton",
    "curling"
  ],
  "Atlantic coast": [
    "quebec"
  ],
  "living species of bear": [
    "andean bear",
    "asian black bear",
    "american black bear",
    "panda bear"
  ],
  "living species of rhinoceros": [
    "indian rhino",
    "greater one horned rhino",
    "one horned rhino"
  ],
  "French mother sauce": [
    "sauce tomate",
    "sauce espagnole",
    "sauce veloute",
    "sauce hollandaise",
    "sauce bechamel"
  ],
  "begins and ends": [
    "civic",
    "kayak",
    "madam",
    "refer",
    "rotor",
    "racecar",
    "redder",
    "noon",
    "peep",
    "pop",
    "did",
    "wow",
    "mum",
    "dad",
    "bib",
    "deed",
    "nun",
    "tot",
    "gig",
    "tent",
    "test",
    "success",
    "stress",
    "serious",
    "socks",
    "science"
  ]
};
const answerAliases = new Map(Object.entries({
  "21": "blackjack",
  "czech republic": "czechia",
  "nz": "new zealand",
  "holland": "netherlands",
  "the netherlands": "netherlands",
  "pei": "prince edward island",
  "newfoundland": "newfoundland and labrador",
  "nsw": "new south wales",
  "wa": "western australia",
  "michigan": "lake michigan",
  "superior": "lake superior",
  "erie": "lake erie",
  "ontario": "lake ontario",
  "huron": "lake huron",
  "bongo drums": "drums",
  "bass guitar": "bass",
  "drum kit": "drums",
  "hurdygurdy": "hurdy gurdy",
  "ancient egypt": "egypt",
  "ancient greece": "greece",
  "ancient rome": "rome",
  "mayans": "maya",
  "aztecs": "aztec",
  "incas": "inca",
  "sumer": "sumerian",
  "sumerians": "sumerian",
  "babylon": "babylonian",
  "blackjack 21": "blackjack",
  "gin": "gin rummy",
  "euchre card game": "euchre",
  "100m": "100 metres",
  "400m": "400 metres",
  "1500m": "1500 metres",
  "110m hurdles": "110 metres hurdles",
  "discus throw": "discus",
  "javelin throw": "javelin",
  "tomate": "tomato sauce"
}));

function expandedAnswers(question) {
  return Object.entries(extraAnswers)
    .filter(([fragment]) => question.includes(fragment))
    .flatMap(([, answers]) => answers);
}

function normalize(value) {
  if (typeof value !== 'string') return '';
  const text = value.toLowerCase().normalize('NFD').replace(/\p{M}/gu, '')
    .replace(/['’]/g, '').replace(/[^a-z0-9]+/g, ' ').trim();
  return answerAliases.get(text) ?? text;
}

function spellingDistance(left, right) {
  const rows = [[...Array(right.length + 1).keys()]];
  for (let i = 1; i <= left.length; i++) {
    rows[i] = [i];
    for (let j = 1; j <= right.length; j++) {
      rows[i][j] = Math.min(
        rows[i - 1][j] + 1,
        rows[i][j - 1] + 1,
        rows[i - 1][j - 1] + Number(left[i - 1] !== right[j - 1])
      );
      if (i > 1 && j > 1 && left[i - 1] === right[j - 2] && left[i - 2] === right[j - 1]) {
        rows[i][j] = Math.min(rows[i][j], rows[i - 2][j - 2] + 1);
      }
    }
  }
  return rows[left.length][right.length];
}

function answerFeedback(candidate, answers) {
  const typed = normalize(candidate).replaceAll(' ', '');
  if (!typed) return 'Enter an answer to lock it in.';
  const matches = [...new Set(answers)].map(answer => {
    const compact = normalize(answer).replaceAll(' ', '');
    const distance = spellingDistance(typed, compact);
    const partial = typed.length >= 3 && compact.startsWith(typed);
    return { answer, distance, partial };
  }).filter(({ distance, partial }) => partial || (typed.length >= 3 && distance <= (typed.length >= 7 ? 2 : 1)))
    .sort((a, b) => a.distance - b.distance).slice(0, 3).map(match => match.answer);
  return matches.length ? 'Did you mean ' + matches.join(' or ') + '? Edit your answer and try again.'
    : 'That answer is not on the list. Try another.';
}

const normalizeAnswer = normalize;
Q.forEach((prompt, index) => {
  acceptedAnswers[index] = [...new Set([...acceptedAnswers[index], ...expandedAnswers(prompt[1])].map(normalize))];
});

const $=s=>document.querySelector(s);let peer,host=false,conns=[],conn,people={},idx=0,time=25,tick,answer='';const code=()=>Math.random().toString(36).slice(2,8).toUpperCase();const id=c=>'deepcut-'+c.toLowerCase();
function show(n){['lobby','room','game'].forEach(x=>$('#'+x).hidden=x!==n)}function send(c,m){c&&c.open&&c.send(m)}function all(m){conns.forEach(c=>send(c,m))}function renderPlayers(){const h=Object.values(people).map(p=>`<div class="player"><span>${safe(p.name)}</span><b>${race ? `${p.wins || 0} / 7 WINS` : `${p.score || 0} PTS`}</b></div>`).join('');$('#players').innerHTML=h;$('#board').innerHTML=h}function safe(s){let d=document.createElement('div');d.textContent=s;return d.innerHTML}
function setup(c){c.on('data',m=>receive(m,c));c.on('close',()=>{delete people[c.peer];conns=conns.filter(x=>x!==c);renderPlayers()})}function receive(m,c){if(host&&m.t==='hello'){people[c.peer]={name:m.name||'Diver',score:0};renderPlayers();all({t:'people',people})}if(host&&m.t==='answer'&&time>0&&m.round===idx&&people[c.peer]&&!people[c.peer].answer&&activeAnswers.includes(normalizeAnswer(m.answer))){people[c.peer].answer=m.answer;people[c.peer].answeredAt=performance.now()}if(!host){if(m.t==='people'){people=m.people;renderPlayers()}if(m.t==='round'){race=!!m.race;begin(m.i,m.q,m.time)}if(m.t==='result')$('#locked').textContent=m.message;if(m.t==='end')end(m.people,m.winner)}}
function hostRoom(){const c=code();host=true;peer=new Peer(id(c));peer.on('open',()=>{people[peer.id]={name:$('#name').value||'Host',score:0};$('#roomcode').textContent=c;$('#status').textContent='HOSTING';$('#start').hidden=false;raceButton.hidden=false;show('room');renderPlayers()});peer.on('connection',c=>{conns.push(c);setup(c)})}
function joinRoom(){const c=$('#code').value.trim().toUpperCase();if(c.length!==6)return alert('Enter a six-letter room code.');peer=new Peer();peer.on('open',()=>{conn=peer.connect(id(c));setup(conn);conn.on('open',()=>{send(conn,{t:'hello',name:$('#name').value||'Diver'});$('#roomcode').textContent=c;$('#status').textContent='CONNECTED';show('room')})});peer.on('error',()=>alert('Room not found. Check the code and try again.'))}
function begin(i,q,left=25){idx=i;activeAnswers=acceptedAnswers[Q.findIndex(prompt => prompt[1] === q[1])] ?? [];time=left;answer='';show('game');$('#round').textContent=`${race ? 'FIRST TO 7 · ' : ''}ROUND ${i+1}${race ? '' : ' / 5'}`;$('#cat').textContent=q[0];$('#prompt').textContent=q[1];$('#answer').value='';$('#answer').setCustomValidity('');$('#answer').disabled=false;$('#locked').textContent='';clearInterval(tick);$('#timer').textContent=time;tick=setInterval(()=>{time--;$('#timer').textContent=time;document.body.classList.toggle('panic',time<=5&&!answer);if(time<=0){clearInterval(tick);document.body.classList.remove('panic');if(host)scoreRound()}},1000)}
let race = false;
const raceButton = document.createElement('button');
raceButton.textContent = 'FIRST TO 7';
raceButton.hidden = true;
$('#start').after(raceButton);

function scoreRound() {
  const players = Object.values(people);
  const answers = players.map(player => normalizeAnswer(player.answer));
  const scores = players.map((player, index) => {
    const submitted = answers[index];
    player.answer = '';
    if (!activeAnswers.includes(submitted)) return 0;
    const matches = answers.filter(value => value === submitted).length;
    const points = Math.max(20, 100 - matches * 15) + (race ? 0 : Math.floor(Math.random() * 10));
    player.score += points;
    return points;
  });
  const best = Math.max(0, ...scores);
  const leaders = players.filter((_, index) => best > 0 && scores[index] === best);
  leaders.sort((a, b) => a.answeredAt - b.answeredAt);
  const leader = leaders.length === 1 ||
    (leaders.length > 1 && leaders[0].answeredAt < leaders[1].answeredAt)
    ? leaders[0] : null;
  if (race && leader) leader.wins = (leader.wins || 0) + 1;
  all({t:'people', people});
  renderPlayers();

  if (race && leader?.wins === 7 || !race && idx === 4) {
    const winner = race ? leader.name : '';
    all({t:'end', people, winner});
    end(people, winner);
    return;
  }
  if (race) {
    const message = leader ? leader.name + ' wins the round.' : best ? 'Tie. No round win awarded.' : 'No valid answers this round.';
    $('#locked').textContent = message;
    all({t:'result', message});
  }
  setTimeout(() => nextPartyRound(idx + 1), 2500);
}

function nextPartyRound(index) {
  if (!partyDeck.length) partyDeck = drawQuestions(Q.length, race ? 7 : 5, 'deepcut-party-question-deck');
  const q = Q[partyDeck.shift()];
  all({t:'round', i:index, q, time:25, race});
  begin(index, q);
}

function end(players, winner) {
  clearInterval(tick);
  time = 0;
  people = players;
  renderPlayers();
  $('#prompt').textContent = winner ? winner + ' wins!' : 'DIVE COMPLETE';
  $('#cat').textContent = 'FINAL SCORES';
  $('#form').hidden = true;
  $('#locked').textContent = winner ? 'Seven round wins.' : 'The deepest thinker wins.';
}

function startParty(firstToSeven) {
  if (firstToSeven && Object.keys(people).length < 2) {
    $('#waiting').textContent = 'First to 7 needs at least two players.';
    return;
  }
  race = firstToSeven;
  partyDeck = [];
  nextPartyRound(0);
}

$('#host').onclick = hostRoom;
$('#join').onclick = joinRoom;
$('#start').onclick = () => startParty(false);
raceButton.onclick = () => startParty(true);
$('#form').onsubmit = event => {
  event.preventDefault();
  if (time <= 0 || answer) return;
  const input = $('#answer');
  const candidate = input.value.trim();
  if (!(activeAnswers.includes(normalizeAnswer(candidate)))) {
    input.setCustomValidity(answerFeedback(candidate, activeAnswers));
    input.reportValidity();
    return;
  }
  answer = candidate;
  input.disabled = true;
  $('#locked').textContent = 'ANSWER LOCKED';
  if (host) {
    people[peer.id].answer = answer;
    people[peer.id].answeredAt = performance.now();
    renderPlayers();
  } else {
    send(conn, {t: 'answer', answer, round: idx});
  }
};
$('#answer').addEventListener('input', event => event.target.setCustomValidity(''));
