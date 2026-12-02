// The dictionary and the letter pool. Every word the game accepts lives in WORD_TEXT
// below: common English words, 3 to 8 letters. A typed word that is not in this list
// is refused with "Not in the dictionary", so the list is generous on purpose.
const WORD_TEXT = `
ace act add age ago aid aim air ale all and ant ape apt arc are arm art ash ask ate awe axe
bad bag ban bar bat bay bed bee beg bet bid big bin bit bow box boy bud bug bun bus but buy
cab can cap car cat cod cog con cow coy cry cup cut dab dad dam day den dew did die dig dim
din dip dog dot dry due dug ear eat eel egg ego elf elk elm end era eve eye fan far fat fee
few fig fin fir fit fix flu fly fog for fun fur gag gal gap gas gem get gig gin got gum gun
gut guy ham has hat hay hen her hey hid him hip his hit hog hot how hub hue hug hum hut ice
ill ink inn ion jam jar jaw jay jet job jog joy jug jut keg ken key kid kin kit lab lad lag
lam lap law lay leg let lid lie lip lit log lot low mad man map mat may men met mix mob mom
mud mug nap net new nil nod nor not now nut oak oar oat odd off oil old one opt orb ore our
out owl own pad pan par pat paw pay pea pen per pet pie pig pin pit pod pop pot pro pry pub
pun pup put rag ram ran rap rat raw ray red rib rid rig rim rip rob rod rot row rub rug rum
run rut sad sag sap sat saw say sea see set sew she shy sin sip sir sit six ski sky sly sob
son sow soy spa spy sty sub sun tab tag tan tap tar tea ten the tie tin tip toe ton top tot
tow toy try tub tug two use van vat vet via vow war was wax way web wed wet who why wig win
wit wok won yak yam yap yaw yep yes yet you zip zoo
able acid aged also area army aunt away baby back bail bait bake bald ball band bank bare bark
barn base bash bath beam bean bear beat beef beer bell belt bend bent best beta bill bind bird
bite blow blue blur boar boat body boil bold bolt bomb bond bone book boom boot born boss both
bout bowl bulk bull bump burn bury bush busy butt buzz cafe cage cake call calm came camp cane
cape card care carp cart case cash cast cave cell cent chap char chat chef chew chin chip chop
city clad clam clan clap claw clay clip club clue coal coat code coil coin cold colt comb come
cone cook cool cope copy cord core cork corn cost cozy crab crew crib crop crow cube cuff cult
cure curl cute damn damp dare dark dart dash data date dawn dead deaf deal dear debt deck deed
deep deer defy demo dent deny desk dial dice died diet dime dine ding dirt dish dive dock does
dog... doll dome done door dose dot... dove down drag draw drew drip drop drum dual duck dude
duel dull dumb dump dune dust duty each eager eagle early earn earth ease east easy eat... echo
edge edit eel... eight elbow elder elect elite elm... else ember emit empty end... enemy enjoy
enter entry envy epic era... error essay even ever every evil exact exam exile exit face fact
fade fail fair faith fall false fame fancy far... farm fast fate fault fear feast feat feed feel
fellow fence fever few... fiber field fierce fifth fifty fight file fill film final find fine
finger finish fire firm first fish fit... five fix... flag flame flash flat flavor flee fleet
flesh flex flight float flock flood floor flour flow fluent fluid fly... foam focus fog... foil
fold folk follow food fool foot for... force ford forest forget fork form fort forth forty
forum forward found four frame free freeze fresh friend frog from front frost fruit fuel full
fun... fund funny fur... gain gala game gap... garden gas... gate gather gave gear gem... gene
general genius gentle gift girl give glad glance glass glide global glory glove glow goal goat
god... gold golf gone good got... govern grab grace grade grain grand grant grape graph grasp
grass grateful grave gray great green greet grid grief grin grip grocery ground group grow
growth guard guess guest guide guilt guitar gun... habit hair half hall hand handle hang happen
happy hard harm harvest hat... hate have hawk head heal health hear heart heat heavy hedge heel
height hello help hence her... hero hers herself hey... hidden high hill hint hip... hire his...
history hit... hobby hold hole holiday hollow holy home honest honor hope horn horse host hotel
hour house how... however huge human humor hundred hunt hurry hurt husband ice... icon idea
ideal idle if... ignore ill... image imagine impact import in... inch income indeed index
indoor industry infant info... initial injury inner input inquiry insect inside insist inspire
install instance instead instrument intact intake integer intend intense interest internal
into... invent invite involve iron island issue it... item its... itself jacket jan... jazz
jeans jet... jewel job... join joint joke journal journey joy... judge juice july... jump
june... junior just... keen keep key... kick kid... kill kind king kiss kit... kitchen knee
knife knock know... lab... label labor lack ladder lady lake lamp land lane language lap...
large last late laugh law... lawn lay... layer lead leaf league lean learn least leather
leave lecture left leg... legal lemon lend length lens less lesson let... letter level liar
liberal liberty library lid... lie... life lift light like... likely limb limit line link
lion lip... liquid list listen little live... load loan local lock log... logic lonely long
look loose lose loss lot... loud love low... luck lunch lung machine mad... magic mail main
major make male mall man... manage manner many map... march margin mark market marriage
marry mask mass master match mate math matter may... maybe mayor meal mean measure meat
media meet melt member memory men... mental mention menu mercy mere merit mess metal
method middle might mild mile milk mind mine minor minute mirror miss mission mix... mode
model modern modest mom... moment money month mood moon moral more... morning most mother
motion motor mount mouse mouth move movie much mud... music must my... nail name narrow
nation native nature near neat neck need needle neighbor neither nerve net... network never
new... news next nice night nine no... noble nod... noise none nor... normal north nose
note nothing notice notion novel now... number nurse nut... oak... object obtain obvious
occasion ocean odd... of... off... offer office often oh... oil... old... on... once one...
only onto open opera opinion oppose option or... oral orange orbit order organ origin other
ought our... out... outer output outside over... own... owner pace pack page pain paint pair
pale pan... panel paper parent park part party pass past path patient pattern pay... peace
peak pen... pencil people pepper per... perfect perform perhaps period permanent person
pet... phone photo phrase pick picture piece pig... pile pilot pin... pink pipe pitch place
plain plan plane planet plant plate play please plenty plot plus pocket poem poet point
pole police policy polite pool poor pop... port pose post pot... pound pour power praise
pray precise predict prefer prepare present press pretty prevent price pride priest prime
print prior prison private prize probably problem proceed process produce product profile
profit program progress project promise prompt proof proper property propose protect proud
prove provide public pull pulse pump punch pure purpose push put... quality quarter queen
question quick quiet quit quite quiz quote race radio rail rain raise range rank rapid rare
rate rather raw... reach react read ready real realm reason recall receive recent recipe
record red... reduce refer reflect reform refuse regard region regret regular relate relax
release relief rely remain remember remind remote remove rent repair repeat replace reply
report represent require rescue research reserve resist resolve resort resource respect
respond rest result return reveal revenue review reward rice rich ride right ring rise risk
river road rock role roll roof room root rope rose rough round route row... royal rub... rude
rule run... rural rush sad... safe sail salad sale salt same sand save say... scale scan
scare scene school science scope score sea... search season seat second secret section
secure see... seed seek seem segment select self sell send sense sent series serious serve
set... settle seven several shade shadow shake shall shame shape share sharp she... sheep
sheet shelf shell shift shine ship shirt shock shoe shoot shop shore short shot should
shoulder shout show shower shut shy... sick... side sigh sight sign silent silk silly silver
similar simple since sing single sink sir... sister sit... site six... size skill skin sky...
sleep slice slide slight slim slip slope slow small smart smell smile smoke smooth snake snap
snow so... soap social sock soda soft soil solar sold sole solid solve some... son... song
soon sore sorry sort soul sound soup source south space spare speak special speed spell spend
spill spin spirit split spoke sport spot spray spread spring square stable staff stage stair
stand star start state station stay steady steak steal steam steel steep stem step stick
still sting stir stock stomach stone stop store storm story stove straight strange strap
straw stream street stress stretch strict strike string strip stroke strong struggle student
study stuff stupid style subject submit success such sudden suffer sugar suggest suit sum...
summer sun... super supply support sure surface surge surprise surround survey survive sweet
swim swing switch symbol system table tail take tale talk tall tank tap... tape target task
taste tax... tea... teach team tear tech tell ten... tend term test text than thank that the...
their them then theory there these they... thick thin thing think third this those though
thought thousand threat three throat through throw thumb thus ticket tie... tight till time
tin... tiny tip... tire title to... today toe... together toilet tomato tomorrow ton... tone
tongue tonight too... tool tooth top... topic total touch tough tour toward towel tower town
toy... trace track trade train transfer trap travel tray treat tree trend trial tribe trick
trip troop trouble truck true trust truth try... tube tune turn twice twin two... type
ugly ultimate unable uncle under unit united unless until up... upon upper upset urban urge
us... use... used useful usual valley value van... various vary vast vegetable vehicle
vendor venture verb very... via... victim video view village vine virgin virtual virus
visible visit visual vital voice volume vote voyage wage wait wake walk wall want war... warm
warn wash waste watch water wave way... weak wealth wear weather web... week weigh weight
welcome well... west wet... what... wheel when where which while white who... whole whose
why... wide wife wild will... win... wind window wine wing winter wipe wire wise wish with...
within without witness wolf woman wonder wood wool word work world worry worth would wound
wrap wrist write wrong yard year yell yellow yes... yet... you... young your... youth zero
zone zoom
xray xenon
`;
export const WORDS = [...new Set(WORD_TEXT.split(/\s+/).map((w) => w.replace(/[^a-z]/g, '')).filter((w) => w.length >= 3 && w.length <= 8))];
export const WORD_SET = new Set(WORDS);
export function isWord(word) { return WORD_SET.has(word.toLowerCase()); }

/** Rare letters pay a bonus when a played word uses one. */
export const RARE_LETTERS = new Set(['Q', 'Z', 'X', 'J']);

/**
 * The letter pool the bank refills from: weighted like English, with extra vowels so
 * a 14-tile bank almost always holds a word. drawLetter returns one letter.
 */
const POOL = 'EEEEEEEEEAAAAAAAIIIIIIOOOOOONNNNNNRRRRRRTTTTTTLLLLLSSSSSUUUUUDDDDGGGGBBCCMMPPFFHHVVWWYYKJXQZ';
export function drawLetter(random) {
  return POOL[Math.floor(random() * POOL.length)];
}
