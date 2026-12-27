import { examInfo, type Word } from './bank'
import { type Round } from './learning'

// Each plate has a short, word-neutral title for drills where the answer is
// hidden. Selected headwords have a second, more specific caption in context.
const plates = {
  pomegranate: 'Pomegranate in fruit',
  book: 'A ribbon between pages',
  oak: 'The young oak',
  microscope: 'Under the lens',
  compass: 'The compass needle',
  robin: 'A robin at rest',
  peony: 'Peony in bloom',
  balloon: 'A flight at dawn',
  telescope: 'Looking to the stars',
  watch: 'The pocket watch',
  quill: 'Quill and ink',
  bridge: 'A bridge in autumn',
  ship: 'Under full sail',
  shell: 'The chambered nautilus',
  butterfly: 'A butterfly at rest',
  hummingbird: 'A visit in flight',
  quartz: 'A cluster of crystals',
  lighthouse: 'A light on the coast',
  violin: 'Strings and bow',
  globe: 'A terrestrial globe',
  key: 'An iron key',
  coffee: 'A branch of coffee cherries',
  scales: 'A pair of scales',
  tower: 'The college tower',
  letters: 'A bundle of letters',
}
type Plate = keyof typeof plates
const names = Object.keys(plates) as Plate[]
const associations: Record<Plate, string> = {
  pomegranate:
    'abundant harvest plentiful ripe rich fertility fruit agriculture quantity supply autumn produce yield scarce shortage consumption conserve product sufficient seed generous adequate',
  book: 'coherent academic chapter reference book read library literature novel fiction publication publish principle argument theory history historical review scholarship page personal content author narrative essay poetry dictionary vocabulary grammar reading edition relevant text passage paragraph insight learn learning knowledge literary quote cite textbook',
  oak: 'sustainable growth environment environmental nature root plant soil agriculture agricultural oxygen forest carbon photosynthesis ecology ecological thrive develop development absorb generate generation progress preserve mature leaf branch conservation renewable emission resource grow shelter trunk resilient',
  microscope:
    'hypothesis research evidence investigation investigate precise organism specimen scientific biology laboratory lab bacteria microscopic data experiment variable medical medicine observe observation analysis analyze test mineral prove result method chemical chemistry detect examine accurate study',
  compass:
    'direction orient journey approach alternative way determine choose choice strategy travel route north location navigation guide guidance adjust policy lead goal decisions point set turn purpose career major priorities priority',
  robin:
    'bird song sound listen hearing voice house natural wildlife animal nest habitat predator prey migration wing feather sing winter volunteer independent music',
  peony:
    'flower bloom garden spring delicate beauty beautiful art image artistic distinguish diversity diverse appreciation appreciate considerable attractive sensitive visible remarkable contrast decorate',
  balloon:
    'rise increase climb growth innovation innovative peak achievement achieve ambition initiative soar explore potential new high altitude air atmosphere expand pressure demand graduate increasingly upward height aerial',
  telescope:
    'universe star planet orbit astronomy observe distance discovery discover insight perspective distant space solar moon view predict curious curiosity future horizon aim identify vision sight see ancient',
  watch:
    'time clock efficient efficiency schedule delay early late period previously previous subsequent minute century decade frequently regular instant consistently constant continuous duration steady speed past steadily before meanwhile during temporary interval annual briefly occasional daily date',
  quill:
    'write writing paper sign notes record describe term assignment homework author words essay language explain explanation expression express critical style criticism journal critique indicate suggest suggestion distinguish imply infer evaluate argue define definition prepare summarize',
  bridge:
    'community connection connect bring integration integrate architecture infrastructure urban link gap distance local transport transportation traffic congestion cross structure construct construction support span damage repair collapse access reliable bridge path cooperation relationship maintain',
  ship: 'ocean abroad international export import overseas coast sea wave water trade commercial industry harbor marine exploration explorer travel journey transport direction migrate emigrate immigrate vessel voyage wind port navigation sailing boat',
  shell:
    'coast water sea erosion sediment extinct extinction marine fossil pattern specimen ancient shape origin spiral proportion occupy former primitive history structure',
  butterfly:
    'change effect impact consequence emerge species evolution evolve adaptation adapt climate cause crucial stage process transform transformation transition gradually phase shift different vary flexibility flexible',
  hummingbird:
    'insect rapid speed energy efficient active action act difficult competition struggle balance species ecosystem motion move movement survive activity fly flight interaction depend essential participate benefit exchange',
  quartz:
    'crystal rock stone glacier volcanic earth geology geological durable solid substance material formation valuable rare diamond mineral sample surface natural resource form distinct complex discover clear light characteristic precious',
  lighthouse:
    'safe danger signal warning alert avoid prevent risk protect secure security attention protection guidance important essential indicate aware responsible goal adverse obstacle solution insurance visible effective helpful useful',
  violin:
    'culture cultural performance music play listen instrument harmony concert practice practise creative creativity tradition conventional talent technique skill ability efficient diligence diligent sophisticated improve training professional',
  globe:
    'world global international geography area region society social country national political population environment climate pollution change rural urban migration migrate people distribution sector external internal place local map travel nation',
  key: 'open close obstacle key solution solve resolve essential issue goal challenge opportunity require access available accessible career skill ability benefit success important significant advantage potential chance allow enable accommodation',
  coffee:
    'trade market coffee economy economic economical supply price industry export production consumer product quality store manufacture manufacturing consume customer demand goods cost employment income poverty city village community quantity',
  scales:
    'compare comparison equality equal difference contrast balance significant assess assessment amount statistics number statistic proportion figure data budget finance expense afford affordable estimate accurate approximately fluctuate weigh cost respect debate judge fair evaluate average rate percentage policy increase decline expenditure',
  tower:
    'campus college lecture education educator university scholarship major school student course institution staff attend academic career employment volunteer participate facility project building residence available local role sector tuition graduate',
  letters:
    'communicate communication advice advise contact notice recommend invitation remind inform message news information request receive response apply offer letter express arrange send accept emphasize discuss suggestion suggest report formal relationship feedback confidential personal',
}
const subjects = new Map<string, Plate[]>()
for (const name of names) {
  for (const word of associations[name].split(' ')) {
    const topic = subjects.get(word) ?? []
    if (!topic.includes(name)) topic.push(name)
    subjects.set(word, topic)
  }
}
const captions: Record<string, [Plate, string]> = {
  abundant: ['pomegranate', 'An abundant harvest'],
  coherent: ['book', 'A coherent argument'],
  sustainable: ['oak', 'Sustainable growth'],
  hypothesis: ['microscope', 'Testing a hypothesis'],
  acquire: ['book', 'To acquire knowledge'],
  evidence: ['microscope', 'Scientific evidence'],
  accurate: ['watch', 'Keeping accurate time'],
  achieve: ['balloon', 'Achieve a new height'],
  diligent: ['quill', 'A diligent writer'],
  innovation: ['balloon', 'An age of innovation'],
  adapt: ['butterfly', 'Adapt to change'],
  contribute: ['letters', 'Contribute an idea'],
  perspective: ['telescope', 'A new perspective'],
  consensus: ['scales', 'Reach a consensus'],
  biodiversity: ['hummingbird', 'Rich biodiversity'],
  efficient: ['watch', 'An efficient use of time'],
  opportunity: ['key', 'A new opportunity'],
  concentrate: ['microscope', 'Concentrate on detail'],
  significant: ['scales', 'A significant difference'],
  diverse: ['butterfly', 'Diverse species'],
  approach: ['compass', 'A different approach'],
  impact: ['globe', 'Global impact'],
  essential: ['key', 'An essential tool'],
  thrive: ['oak', 'Thrive in fertile soil'],
  academic: ['tower', 'Academic life'],
  resilient: ['oak', 'A resilient seedling'],
  evolve: ['butterfly', 'How species evolve'],
  access: ['key', 'Access to knowledge'],
  maintain: ['bridge', 'Maintain a bridge'],
  strategy: ['compass', 'A long-term strategy'],
  curious: ['telescope', 'A curious observer'],
  facilitate: ['bridge', 'Facilitate travel'],
  analyze: ['microscope', 'Analyze a sample'],
  appreciate: ['violin', 'Appreciate music'],
  environment: ['oak', 'A natural environment'],
  atmosphere: ['balloon', 'The upper atmosphere'],
  climate: ['globe', 'A changing climate'],
  geology: ['quartz', 'A study in geology'],
  vocabulary: ['book', 'Build a vocabulary'],
  campus: ['tower', 'Life on campus'],
  assignment: ['quill', 'A writing assignment'],
  scholarship: ['letters', 'A scholarship offer'],
  career: ['compass', 'A career path'],
  lecture: ['tower', 'The lecture hall'],
  delay: ['watch', 'A brief delay'],
  compare: ['scales', 'Compare the results'],
  budget: ['scales', 'A balanced budget'],
  available: ['book', 'Available to readers'],
  urban: ['tower', 'An urban landscape'],
  infrastructure: ['bridge', 'Transport infrastructure'],
  renewable: ['ship', 'Renewable wind energy'],
  distribution: ['globe', 'Global distribution'],
  habitat: ['robin', 'A natural habitat'],
  species: ['butterfly', 'A rare species'],
  ecosystem: ['hummingbird', 'A fragile ecosystem'],
  fossil: ['shell', 'A fossil record'],
  mineral: ['quartz', 'A mineral specimen'],
  orbit: ['telescope', 'A planet in orbit'],
  marine: ['shell', 'Marine life'],
  observe: ['telescope', 'Observe the night sky'],
  sensitive: ['microscope', 'A sensitive instrument'],
  fragile: ['peony', 'A fragile bloom'],
  growth: ['oak', 'Early growth'],
  personal: ['letters', 'Personal correspondence'],
  historic: ['tower', 'A historic building'],
  practice: ['violin', 'Daily practice'],
  advice: ['letters', 'A letter of advice'],
  reserve: ['book', 'Reserve a book'],
  gradual: ['oak', 'Gradual growth'],
  rise: ['balloon', 'Rise above the clouds'],
  stationery: ['letters', 'Writing stationery'],
  export: ['ship', 'Export by sea'],
  quantity: ['coffee', 'A large quantity'],
  principle: ['scales', 'A guiding principle'],
  device: ['watch', 'A mechanical device'],
}

// A picture tied to a particular word always takes precedence. Only rotate
// among plausible alternatives when the entry has no authored illustration.
const studyPlates: Plate[] = ['book', 'quill', 'letters', 'watch']
const parts: Record<string, string> = {
  'n.': 'Noun',
  'v.': 'Verb',
  'adj.': 'Adjective',
  'adv.': 'Adverb',
  'conj.': 'Conjunction',
  'prep.': 'Preposition',
  'num.': 'Numeral',
  'pron.': 'Pronoun',
  'interj.': 'Interjection',
}

function subject(round: Round): Plate {
  const recent: Plate[] = []
  let name: Plate = 'book'
  for (let i = 0; i <= round.index; i++) {
    const word = round.ids[i]
    const authored = captions[word]?.[0]
    const matches = subjects.get(word)
    if (authored) {
      name = authored
    } else if (matches?.length) {
      name = matches.find((p) => !recent.includes(p)) ?? matches[0]
    } else {
      const available = studyPlates.filter((p) => !recent.includes(p))
      name = available[(round.seed + i) % available.length]
    }
    recent.push(name)
    if (recent.length >= studyPlates.length) recent.shift()
  }
  return name
}

export function plateFor(entry: Word, round: Round, conceal: boolean) {
  const name = subject(round)
  const authored = captions[entry.word]
  const relevant = !!authored || subjects.has(entry.word)
  const exam = entry.books.includes(round.book) ? round.book : entry.books[0]
  const note = examInfo[exam].code + ' · ' + (parts[entry.pos] ?? entry.pos)
  // The phrase field combines an English collocation with its Chinese gloss.
  // Keep the caption short and leave the gloss for the answer explanation.
  const english = entry.phrase.split(/[\u4e00-\u9fff]/, 1)[0].trim()
  const phrase =
    english && english.length <= 26 && english.toLowerCase().includes(entry.word)
      ? english[0].toUpperCase() + english.slice(1)
      : undefined
  let label = relevant ? plates[name] : note
  if (!conceal) label = authored?.[1] ?? phrase ?? label
  else if (label.toLowerCase().includes(entry.word)) label = note
  if (conceal && label.toLowerCase().includes(entry.word)) label = 'Study plate ' + (round.index + 1)
  return { name, label }
}

export function Engraving({ name }: { name: Plate }) {
  return (
    <img
      className="engraving"
      alt=""
      draggable="false"
      width="437"
      height="546"
      src={'/art/' + name + '.webp'}
    />
  )
}
export function PlateArt({ entry, round, conceal }: { entry: Word; round: Round; conceal: boolean }) {
  const { name, label } = plateFor(entry, round, conceal)
  return (
    <figure className="plate" lang="en">
      <Engraving name={name} />
      <figcaption>
        <span>FIG. {round.index + 1}</span>
        <i />
        {label}
      </figcaption>
    </figure>
  )
}
