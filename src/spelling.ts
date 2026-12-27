// Only documented regional spellings belong here. A broad suffix rewrite would
// accept errors such as "surprize", "exercize", or "sise".
const variants = new Map<string, string>()
function pair(us: string, uk: string) {
  variants.set(us, uk)
  variants.set(uk, us)
}
const pairs = `
analyze analyse
paralyze paralyse
catalyze catalyse
neighbor neighbour
neighborhood neighbourhood
color colour
colorful colourful
colorless colourless
favorite favourite
favor favour
favorable favourable
unfavorable unfavourable
labor labour
laborer labourer
endeavor endeavour
behavior behaviour
behavioral behavioural
misbehavior misbehaviour
honor honour
honorable honourable
dishonor dishonour
armor armour
ardor ardour
clamor clamour
flavor flavour
harbor harbour
humor humour
odor odour
rumor rumour
tumor tumour
vapor vapour
vigor vigour
mold mould
defense defence
license licence
offense offence
pretense pretence
center centre
liter litre
meter metre
theater theatre
fiber fibre
centimeter centimetre
millimeter millimetre
kilometer kilometre
catalog catalogue
dialog dialogue
analog analogue
monolog monologue
prolog prologue
counselor counsellor
traveler traveller
traveling travelling
traveled travelled
skillful skilful
fulfill fulfil
fulfillment fulfilment
enroll enrol
enrollment enrolment
gray grey
airplane aeroplane
aging ageing
judgment judgement
acknowledgment acknowledgement
canceled cancelled
canceling cancelling
aluminum aluminium
jewelry jewellery
caliber calibre
checkered chequered
mustache moustache
pajamas pyjamas
plow plough
specialty speciality
skeptical sceptical
skepticism scepticism
maneuver manoeuvre
`
for (const row of pairs.trim().split('\n')) {
  const [us, uk] = row.split(' ')
  pair(us, uk)
}
const flexibleZ = `
agonize antagonize apologize atomization authorize categorize centralize characterize
civilization civilize colonize commercialize criticize crystallization crystallize crystallized
demagnetize demobilize disorganize dramatize economize emphasize energize familiarize fertilize
formalized fossilize fossilized galvanization galvanize generalization generalize harmonize
homogenize hypothesize immobilize industrialization industrialize industrialized institutionalize
jeopardize legalize magnetize mechanized memorize mesmerize minimize mobilize monopolize neutralize
normalization organization organize oxidize patronizing plagiarize polarize publicize realization
realize recognize revolutionize scrutinize sentimentalize specialize specialized stabilize standardize
standardized sterilize stylized subsidize suburbanization summarize symbolize sympathize synchronize
synthesize systematize tantalize temporize unfertilized urbanization urbanize utilization utilize
vaporization vaporize visualize
`
for (const us of flexibleZ.trim().split(/\s+/)) pair(us, us.replace(/iz(?=e|a|i)/, 'is'))

// UK "practise" is a verb. A prompt for the noun "practice" requires the c.
variants.set('practise', 'practice')
export const alternative = (word: string) => variants.get(word)
export const spellingMatches = (word: string, given: string | null) =>
  word === given || alternative(word) === given
export const equivalentSpellings = (a: string, b: string) => spellingMatches(a, b) || spellingMatches(b, a)
