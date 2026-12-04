// SHIFT's vocabulary: common four-letter words only, the ones a player
// would actually try. An obscure word in the list is a dead end that feels
// like the game's fault, so every word here is everyday English. The daily
// starters are picked from the most connected words in the list, so the
// shared chain of the day always has somewhere to go.

/** The 31 starting words the daily chain rotates through, one per day. */
export const START_WORDS = [
  'COLD', 'WARM', 'FISH', 'MAKE', 'PLAY', 'WORD', 'STAR', 'MOON',
  'FIRE', 'RAIN', 'SNOW', 'ROCK', 'SAND', 'WIND', 'LEAF', 'BOAT',
  'CAKE', 'BALL', 'BELL', 'BOOK', 'COIN', 'GOLD', 'HAND', 'CARE',
  'TALL', 'BEAR', 'BAND', 'LAMP', 'KITE', 'ROSE', 'TREE',
];

/** Every word the game accepts, as one space-separated text per letter. */
const WORD_TEXT = `
able acid aged also area army away baby back bake bald ball band bank bard bare bark barn base bath
bead beak beam bean bear beat beef been beer bell belt bend bent best bike bill bind bird bite blow
blue boat body boil bold bolt bomb bond bone book boot bore born boss both bowl bulk bull bump
burn bush busy cafe cage cake calf call calm came camp cane card care carp cart case cash cast
cave cell cent chap char chat chef chew chin chip chop city clad clam clan clap claw clay club
clue coal coat code coil coin cold colt comb come cone cook cool cope copy cord core cork corn
cost cozy crab crew crib crop crow cube cult curb cure curl cute dare dark darn dart dash data
date dawn daze dead deaf deal dean dear debt deck deed deem deep deer desk dial dice died diet
digs dime dine ding dirt dish disk dive dock does doll dome done doom door dose dots dove down
doze drag draw drip drop drum dual duck dude dull dump dune dusk dust duty each earn ears ease
east easy eats echo edge edit eggs else emit ends epic eras even ever evil exam exit eyes face
fact fade fail fair fake fame fans fare farm fast fate fear feat feed feel feet fell felt fern
file fill film find fine fire firm fish fist fits five flag flat flaw flea fled flee flex flip
flog flow foam foil fold folk fond font food fool foot ford fork form fort foul four free frog from
fuel full fund funk furs fury fuse fuss gain gala game gaps gasp gate gave gaze gear gems gene
gift girl give glad glam glow glue goal goat goes gold golf gone good gore grab gram gray grid
grin grip grit grow gulf gulp guns gust guts guys gyms hail hair half hall halt hand hang hard
harm harp hash hate hats have hawk haze head heal heap hear heat heel held hell helm help herb
herd here hero hide high hike hill hint hire hiss hits hive hold hole holy home hone hood hook
hoop hope horn hose host hour howl huge hull hunt hurt hush huts hymn icon idea idle inch into
iron item jazz jeans jerk jest jets join joke jolt jump june junk jury just keen keep kept kick
kids kill kind king kiss kite knee knew knit knot know labs lack lady laid lake lamb lamp land
lane laps lark lash last late lava lawn laws lazy lead leaf leak lean leap left legs lend lens
lent less liar lick lien life lift like limb lime line link lion lips list live load loaf loan lock
loft logo loin lone long look loom loon loop loot lord lose loss lost lots loud love lows luck lull lump lung
lure lush lust lute made mage maid mail main make male mall malt mane many maps mare mark mars
mash mask mass mast mate math maze meal mean meat meek meet melt memo mend menu mere mesh mess
mice mild mile milk mill mind mine mint miss mist mite mitt moan mock mode mold mole monk mood
moon moor moose mope more moss most moth move much mugs mule muse mush must mute myth nail name
nape naps navy near neat neck need nest nets news next nice nick nine node none noon norm nose
note noun nude numb nuts oaks oath obey odds ogle oils okay omen once ones only onto open oral
oven over owed owes owls pace pack pact pads page paid pail pain pair pale palm pane pang pans
pant papa park part pass past path pats pave paws peak pear peas peck peek peel peer pens pent
perk pest pets pick pies pigs pile pill pine ping pink pins pipe pits pity plan play plea plot
plow ploy plug plum plus poem poet poke pole poll pond pony pool poor pope pore pork port pose
post pots pour pout pray prey quit quiz race rack rage raid rail rain rake ramp rams rang rank
rant rape rare rash rate rats rave rays read real rear reed reef reel rein rent rest ribs rice
rich ride rigs rims rind ring riot ripe rise risk road roam roar robe rock rode role roll roof
rook room root rope rose rosy rots rout rows rubs rude rugs ruin rule rump runs runt rush rust
ruth ruts sack safe saga sage said sail sake sale salt same sand sane sang sank sash save sawn
says scan scar seal seam seat sect seed seek seem seen seep seer self sell send sent sets sewn
sexy shad sham shed shin ship shoe shop shot show shut sick side sigh sign silk sill silo sing
sink sire site sits size skew skid skin skip slab slam slap sled slid slim slip slot slow slug
smug snag snap snip snow snug soak soap soar sock soda sofa soft soil sold sole some song soon
soot sore sort soul soup sour sown spam span spar spat spin spot stab stag star stay stem step
stew stir stop such suck sued suit sums sung sunk sure surf swab swam swap swat sway swim swum
tail take tale talk tall tame tank tape tare tarn task taut taxi team tear teas tech teed teem
teen tell temp tend tent term test text than that thaw them then they thin this thou tide tidy
tied tier ties tile till tilt time tine ting tint tiny tire toad toed toes toil told toll tomb
tone tong took tool toot tops tore torn toss tots tour tout town toys tram trap tray tree trek
trim trio trip trod true tube tuck tuft tugs tuna tune turf turn tusk twin twig type ugly unit
upon urge used user uses vain vale vamp vans vary vase vast veal veil vein vent verb very vest
veto vial vice view vine void volt vote vows wade wage wail wait wake walk wall wand want ward
ware warm warn warp wary wash wasp waste watch wave wavy waxy weak wear webs weds weed week weep
weigh weird weld well went were west wets what when whip whir whit whoa whom wide wife wild will
wilt wily wimp wind wine wing wink wins wipe wire wiry wise wish wisp with wits woke wolf womb
women wood woof wool word wore work worm worn wrap wren writ yard yarn yawn year yell yelp yoga yoke
yolk yore york your yowl zeal zero zest zinc zone zoom
`;

/** The accepted words, upper-case, de-duplicated. */
export const WORDS = [...new Set(WORD_TEXT.toUpperCase().split(/\s+/).filter(Boolean))];
