const prompts=[
 {cat:'WORLD',q:'Name a country that contains the letter Z.',common:['new zealand','switzerland'],mid:['brazil','belize','venezuela'],rare:['kazakhstan','azerbaijan','mozambique','zambia','zimbabwe','tanzania','uzbekistan']},
 {cat:'SCREEN',q:'Name a movie with a one-word title.',common:['jaws','frozen','cars','up','alien','rocky'],mid:['titanic','gladiator','psycho','gravity','coco'],rare:['stalker','moonlight','arrival','memento','parasite','whiplash']},
 {cat:'NATURE',q:'Name an animal that can live in a desert.',common:['camel','snake','lizard','scorpion'],mid:['fox','coyote','meerkat','tortoise'],rare:['jerboa','oryx','addax','sandgrouse','bilby']},
 {cat:'MUSIC',q:'Name an instrument you play without blowing into it.',common:['piano','guitar','drums','violin'],mid:['cello','harp','bass','xylophone'],rare:['theremin','hurdy gurdy','kalimba','dulcimer','marimba']},
 {cat:'PLATE',q:'Name a food commonly eaten with chopsticks.',common:['sushi','noodles','rice'],mid:['dumplings','ramen','tofu','kimchi'],rare:['natto','tteokbokki','sashimi','gyoza','okonomiyaki']},
 {cat:'HISTORY',q:'Name an ancient civilization.',common:['roman','rome','egyptian','egypt','greek','greece'],mid:['maya','aztec','inca','persian'],rare:['sumerian','akkadian','olmec','minoans','hittites','nabataean']},
 {cat:'GAMES',q:'Name a game played with a standard deck of cards.',common:['poker','blackjack','solitaire','go fish'],mid:['hearts','spades','bridge','war'],rare:['euchre','cribbage','canasta','pinochle','whist']},
 {cat:'SPACE',q:'Name something found in our solar system besides a planet.',common:['sun','moon','asteroid','comet'],mid:['meteor','satellite','dwarf planet'],rare:['kuiper belt','oort cloud','heliopause','centaur']},
 {cat:'WORDS',q:'Name a word that begins and ends with the same letter.',common:['area','else','eye'],mid:['radar','level','stats'],rare:['treatment','underground','reviver','remember']},
 {cat:'SPORT',q:'Name a sport that does not use a ball.',common:['swimming','boxing','running'],mid:['fencing','skiing','wrestling'],rare:['skeleton','dressage','biathlon','luge','bouldering']}
];
const $=s=>document.querySelector(s);let set=[],round=0,total=0,tick,seconds=25,history=[];
function screen(id){if(id!=='game')document.body.classList.remove('panic');document.querySelectorAll('.screen').forEach(x=>x.classList.toggle('active',x.id===id))}
prompts.push(
  {"cat":"WORLD","q":"Name a country bordering Germany.","common":["france","poland","austria"],"mid":["switzerland","netherlands","denmark"],"rare":["belgium","luxembourg","czechia","czech republic"]},
  {"cat":"WORLD","q":"Name a country on the Iberian Peninsula.","common":["spain"],"mid":["portugal"],"rare":["andorra"]},
  {"cat":"FOOD","q":"Name a fruit that usually has one large pit.","common":["peach","mango","cherry"],"mid":["plum","apricot","nectarine"],"rare":["avocado","olive","date","lychee","rambutan"]},
  {"cat":"WORLD","q":"Name a Great Lake.","common":["lake michigan","lake superior"],"mid":["lake erie","lake ontario"],"rare":["lake huron"]},
  {"cat":"WORLD","q":"Name a Canadian province on the Atlantic coast.","common":["nova scotia"],"mid":["new brunswick","prince edward island"],"rare":["newfoundland and labrador","quebec"]},
  {"cat":"WORLD","q":"Name a mainland Central American country.","common":["costa rica","panama"],"mid":["guatemala","honduras","el salvador"],"rare":["belize","nicaragua"]},
  {"cat":"WORLD","q":"Name one of the six Australian states.","common":["queensland","victoria"],"mid":["new south wales","western australia"],"rare":["tasmania","south australia"]},
  {"cat":"WORLD","q":"Name a country that borders both Germany and Italy.","common":["austria"],"mid":["switzerland"],"rare":[]},
  {"cat":"SCIENCE","q":"Name a noble gas.","common":["helium","neon"],"mid":["argon","krypton"],"rare":["xenon","radon","oganesson"]},
  {"cat":"SCIENCE","q":"Name a chemical element whose symbol is a single letter.","common":["oxygen","carbon","hydrogen"],"mid":["nitrogen","sulfur","phosphorus","potassium"],"rare":["boron","fluorine","iodine","uranium","vanadium","tungsten","yttrium"]},
  {"cat":"SPACE","q":"Name one of the eight planets in our solar system.","common":["earth","mars","jupiter"],"mid":["saturn","venus","mercury"],"rare":["uranus","neptune"]},
  {"cat":"SPACE","q":"Name a planet with rings in our solar system.","common":["saturn"],"mid":["jupiter"],"rare":["uranus","neptune"]},
  {"cat":"SPACE","q":"Name a planet with no moons.","common":["mercury"],"mid":["venus"],"rare":[]},
  {"cat":"NATURE","q":"Name a living species of bear.","common":["polar bear","grizzly bear","brown bear"],"mid":["american black bear","giant panda"],"rare":["sloth bear","sun bear","spectacled bear","asiatic black bear"]},
  {"cat":"NATURE","q":"Name a dog breed.","common":["golden retriever","labrador retriever","poodle","bulldog","german shepherd"],"mid":["beagle","pug","chihuahua","boxer","dachshund","french bulldog","siberian husky","border collie","dalmatian","shih tzu","rottweiler"],"rare":["akita","basenji","bichon frise","whippet","greyhound","irish setter","shiba inu","samoyed","great dane","basset hound","corgi","pembroke welsh corgi","cardigan welsh corgi","labrador","husky"]},
  {"cat":"FOOD","q":"Name a flavor of ice cream.","common":["vanilla","chocolate","strawberry"],"mid":["mint chocolate chip","cookies and cream","rocky road","butter pecan","chocolate chip","cookie dough","chocolate chip cookie dough","coffee","pistachio"],"rare":["ube","green tea","matcha","black sesame","rum raisin","salted caramel","coconut","mango","banana","peach","raspberry","lemon"]},
  {"cat":"MUSIC","q":"Name a string instrument in a standard string quartet.","common":["violin"],"mid":["cello"],"rare":["viola"]},
  {"cat":"SPORT","q":"Name a position on a soccer team.","common":["goalkeeper","striker","defender"],"mid":["midfielder","forward","winger","center back","fullback"],"rare":["sweeper","wing back","wingback","attacking midfielder","defensive midfielder","center midfielder","left back","right back","centre back","keeper","goalie"]},
  {"cat":"GAMES","q":"Name a type of chess piece.","common":["king","queen","pawn"],"mid":["rook","bishop"],"rare":["knight"]},
  {"cat":"GAMES","q":"Name one of the original three Kanto starter Pokemon.","common":["charmander","squirtle"],"mid":["bulbasaur"],"rare":[]},
  {"cat":"FOOD","q":"Name a cheese you might put on a sandwich.","common":["cheddar","swiss","american","american cheese"],"mid":["provolone","mozzarella","pepper jack","monterey jack","gouda","brie","colby","colby jack","cream cheese"],"rare":["havarti","gruyere","emmental","muenster","fontina","manchego","asiago","edam","goat cheese","smoked gouda","blue cheese","feta"]},
  {"cat":"WORDS","q":"Name a month with exactly 30 days.","common":["april","june"],"mid":["september"],"rare":["november"]},
  {"cat":"WORDS","q":"Name a month whose English name starts with J.","common":["january","july"],"mid":["june"],"rare":[]},
  {"cat":"HISTORY","q":"Name one of the original thirteen American colonies.","common":["virginia","massachusetts","new york"],"mid":["pennsylvania","maryland","georgia","north carolina","south carolina"],"rare":["delaware","new jersey","connecticut","rhode island","new hampshire"]}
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

function newDive(){set=drawQuestions(prompts.length, 7, 'deepcut-question-deck').map(id => prompts[id]);round=0;total=0;history=[];showPrompt()}
function showPrompt(){document.body.classList.remove('panic');screen('game');const p=set[round];$('#roundLabel').textContent=`PROMPT ${round+1} / 7`;$('#scoreLabel').textContent=`${total} PTS`;$('#progressBar').style.width=`${(round+1)/7*100}%`;$('#depthLabel').textContent=`— ${(round+1)*100}m —`;$('#category').textContent=p.cat;$('#prompt').textContent=p.q;$('#answer').value='';$('#answer').setCustomValidity('');$('#answer').focus();seconds=25;$('#timer').textContent=seconds;clearInterval(tick);tick=setInterval(()=>{seconds--;$('#timer').textContent=seconds;document.body.classList.toggle('panic',seconds<=5&&!$('#answer').value.trim());if(seconds<=0)submit('')},1000)}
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

for (const prompt of prompts) {
  for (const tier of ['common', 'mid', 'rare']) {
    prompt[tier] = [...new Set(prompt[tier].map(normalize))];
  }
  const existing = [...prompt.common, ...prompt.mid, ...prompt.rare];
  prompt.mid.push(...expandedAnswers(prompt.q).map(normalize).filter(answer => !existing.includes(answer)));
}

function submit(raw){clearInterval(tick);const p=set[round],ans=normalize(raw);let pts=0,tier='NO ANSWER',copy='The deep went quiet this time.';if(ans){if(p.common.includes(ans)){pts=25+Math.floor(Math.random()*11);tier='FAMILIAR FIND';copy='A solid answer—but plenty of minds went there too.'}else if(p.mid.includes(ans)){pts=52+Math.floor(Math.random()*14);tier='UNCOMMON FIND';copy='A less common pick. Nice pull.'}else if(p.rare.includes(ans)){pts=82+Math.floor(Math.random()*19);tier='DEEPCUT!';copy='That answer lives well below the surface.'}else{tier='NOT ON THE LIST';copy='This answer is outside the curated list for this prompt.'}}total+=pts;history.push({answer:raw.trim()||'—',pts});$('#resultKicker').textContent=tier;$('#answerDisplay').textContent=raw.trim()||'NO ANSWER';$('#pointsEarned').textContent=pts;$('#rarityFill').style.width=`${pts}%`;$('#resultCopy').textContent=copy;$('#nextBtn').innerHTML=round===6?'SEE RESULTS <span>→</span>':'NEXT PROMPT <span>→</span>';screen('result')}
function next(){round++;if(round<7)showPrompt();else summary()}
function summary(){screen('summary');$('#finalScore').textContent=total;let rank=total>520?'ABYSSAL MIND':total>390?'DEEP THINKER':total>250?'CURIOUS DIVER':'SURFACE SCOUT';$('#rankText').textContent=rank;$('#rankCopy').textContent=total>390?'You consistently looked beyond the obvious.':'Every dive trains you to think past the first answer.';$('#answersList').innerHTML=history.map((h,i)=>`<div class="answer-row"><span>${i+1}</span><span>${escapeHtml(h.answer)}</span><b>+${h.pts}</b></div>`).join('');localStorage.setItem('deepcut-best',Math.max(total,+localStorage.getItem('deepcut-best')||0))}
function escapeHtml(s){const d=document.createElement('div');d.textContent=s;return d.innerHTML}
$('#playBtn').onclick=newDive;$('#againBtn').onclick=newDive;$('#nextBtn').onclick=next;$('#homeBtn').onclick=()=>{clearInterval(tick);screen('start')};
$('#answerForm').onsubmit = event => {
  event.preventDefault();
  const input = $('#answer');
  const candidate = input.value.trim();
  if (!([...set[round].common, ...set[round].mid, ...set[round].rare].includes(normalize(candidate)))) {
    input.setCustomValidity(answerFeedback(candidate, [...set[round].common, ...set[round].mid, ...set[round].rare]));
    input.reportValidity();
    return;
  }
  submit(candidate);
};
$('#answer').addEventListener('input', event => event.target.setCustomValidity(''));
function modal(html){$('#modalBody').innerHTML=html;$('#modal').showModal()}$('#helpBtn').onclick=()=>modal('<h2>How to dive</h2><ol><li>Answer seven broad trivia prompts.</li><li>You have 25 seconds for each.</li><li>Recognized uncommon answers earn the most points.</li></ol><p>Each prompt has a fixed answer list. Unlisted answers score zero.</p>');$('#statsBtn').onclick=()=>modal(`<h2>Your stats</h2><p>Personal best: <strong>${localStorage.getItem('deepcut-best')||0} points</strong></p><p>Your score stays on this device.</p>`);$('#closeModal').onclick=()=>$('#modal').close();
