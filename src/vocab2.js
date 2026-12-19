// ===== More vocabulary (Dec 2026): English and Afrikaans; isiZulu, isiXhosa and Sesotho come through Language review =====
const MORE_TOPICS={
 morefeel:{e:'💗',n:['More feelings','Meer gevoelens'],items:reg('morefeel',`
🥰|loved|geliefd|d
😬|nervous|senuweeagtig|d
😳|embarrassed|skaam|d
😒|jealous|jaloers|d
😕|confused|deurmekaar|d
🦁|brave|dapper|d
😾|grumpy|knorrig|d
🤯|overwhelmed|oorweldig|d
🛡️|safe|veilig|d
😞|disappointed|teleurgesteld|d
😊|relaxed|ontspanne|d
🤗|grateful|dankbaar|d
😖|annoyed|geïrriteerd|d`)},
 calm:{e:'🧘',n:['Calm down','Kalmeer'],items:reg('calm',`
🌬️|Deep breath|Diep asem|v
🔇|I need quiet|Ek het stilte nodig|v
🎧|Headphones, please|Oorfone, asseblief|v
🫂|I need a hug|Ek het ’n drukkie nodig|v
🚶|I want to walk|Ek wil loop|v
🪑|Quiet place|Stil plek|n
🔟|Count to ten|Tel tot tien|v
🤲|Squeeze my hands|Druk my hande|v
🎵|Calm music|Rustige musiek|n
💧|Drink of water|Slukkie water|n
🧸|My comfort toy|My troosspeelding|n
⏸️|Give me a minute|Gee my ’n minuut|v
🙅|Too loud|Te raserig|d
👥|Too many people|Te veel mense|d`)},
 mysay:{e:'🙋',n:['My say','My sê'],items:reg('mysay',`
🫵|Ask me|Vra my|v
🗣️|Talk to me, not about me|Praat met my, nie oor my nie|v
⏳|Give me time|Gee my tyd|v
💪|I can do it|Ek kan dit doen|v
🤝|Help me with that|Help my daarmee|v
☝️|I want to choose|Ek wil kies|v
🙅|I don’t want to|Ek wil nie|v
🔒|That’s private|Dis privaat|s
🙏|No, thank you|Nee, dankie|s
❓|Why?|Hoekom?|q
🔁|Say it again|Sê dit weer|v
👂|Listen to me|Luister na my|v
✋|I need a turn|Ek wil ’n beurt hê|v
🙆|Yes, I agree|Ja, ek stem saam|s
🚫|That’s not fair|Dis nie regverdig nie|s`)},
 opinions:{e:'💭',n:['What I think','Wat ek dink'],items:reg('opinions',`
🤔|I think|Ek dink|v
👍|I agree|Ek stem saam|v
👎|I disagree|Ek stem nie saam nie|v
🤷|Maybe|Miskien|s
⭐|My favourite|My gunsteling|d
🏆|The best|Die beste|d
🗑️|The worst|Die slegste|d
❔|I’m not sure|Ek is nie seker nie|s
💡|Good idea|Goeie idee|s
🙃|Bad idea|Slegte idee|s
😍|I love it|Ek is mal daaroor|s
😐|It’s okay|Dis okay|s
🤢|Yuck|Sies|s
😋|Yum|Lekker|s
🔄|I changed my mind|Ek het van plan verander|s`)},
 teen:{e:'😎',n:['Teen talk','Tienerpraatjies'],items:reg('teen',`
🤙|What’s up?|Hoe gaan dit?|q
😂|That’s hilarious|Dis te snaaks|s
😮|No way!|Nooit!|s
🙄|Whatever|Wat ook al|s
🤨|Seriously?|Regtig?|q
😴|I’m so bored|Ek is so verveeld|s
🚪|I want some privacy|Ek wil privaatheid hê|v
🫂|Let’s hang out|Kom ons kuier|v
📱|Text me|Stuur vir my ’n boodskap|v
📞|Call me|Bel my|v
👥|Who’s coming?|Wie kom?|q
🕐|What time?|Hoe laat?|q
⏰|I’m busy|Ek is besig|s
🍀|Good luck|Sterkte|s
🎉|Congrats|Veels geluk|s
😅|My bad|My fout|s
👌|Sounds good|Klink goed|s
✌️|See you|Sien jou|s
💯|For real|Regtig waar|s`)},
 questions:{e:'❓',n:['Questions','Vrae'],items:reg('questions',`
🙋|Can I?|Mag ek?|q
📍|Where is it?|Waar is dit?|q
👀|What is that?|Wat is dit?|q
🚶|Where are we going?|Waarheen gaan ons?|q
⏰|When are we going?|Wanneer gaan ons?|q
🧍|Who is coming?|Wie kom?|q
🔢|How many?|Hoeveel?|q
🤝|Can you help me?|Kan jy my help?|q
☝️|Is it my turn?|Is dit my beurt?|q
🍽️|What’s for dinner?|Wat eet ons vanaand?|q
🏠|When are we going home?|Wanneer gaan ons huis toe?|q
🤔|What happened?|Wat het gebeur?|q
🤷|Why not?|Hoekom nie?|q
🎮|Can we play?|Kan ons speel?|q`)},
 wild:{e:'🦏',n:['Wild animals','Wilde diere'],items:reg('wild',`
🦏|rhino|renoster|n
🐃|buffalo|buffel|n
🐆|leopard|luiperd|n
🦛|hippo|seekoei|n
🦒|giraffe|kameelperd|n
🦓|zebra|sebra|n
🐘|elephant|olifant|n
🦁|lion|leeu|n
🐒|baboon|bobbejaan|n
🦌|springbok|springbok|n
🐗|warthog|vlakvark|n
🦩|flamingo|flamink|n
🐊|crocodile|krokodil|n
🐍|snake|slang|n
🦅|eagle|arend|n
🐧|penguin|pikkewyn|n
🦦|meerkat|meerkat|n
🐢|tortoise|skilpad|n`)},
 town:{e:'🏙️',n:['Around town','In die dorp'],items:reg('town',`
🚕|taxi|taxi|n
🏪|spaza shop|spazawinkel|n
🛍️|mall|winkelsentrum|n
🏥|clinic|kliniek|n
⛪|church|kerk|n
🕌|mosque|moskee|n
🏞️|park|park|n
🏖️|beach|strand|n
🏊|swimming pool|swembad|n
🏦|bank|bank|n
⛽|garage|garage|n
📮|post office|poskantoor|n
💈|hairdresser|haarkapper|n
📚|library|biblioteek|n
🍔|takeaway|wegneemete|n
👵|Gogo’s house|Ouma se huis|n
🏟️|stadium|stadion|n
🎡|fun fair|kermis|n`)},
 games:{e:'🎲',n:['Games','Speletjies'],items:reg('games',`
🧩|puzzle|legkaart|n
🃏|cards|kaarte|n
🙈|hide and seek|wegkruipertjie|n
🏃|tag|aan-aan|n
🧱|blocks|blokke|n
🎲|board game|bordspeletjie|n
🫧|bubbles|borrels|n
🪀|yo-yo|jojo|n
🎨|colouring in|inkleur|n
🎭|pretend play|kamma-speel|n
🏐|ball game|balspeletjie|n
🎳|skittles|keëls|n
🪁|kite|vlieër|n
🛝|slide|glyplank|n
🎠|swing|swaai|n
🎮|video game|videospeletjie|n
🏁|race|resies|n
🤹|tricks|toertjies|n`)}
};
const MORE_ORDER=Object.keys(MORE_TOPICS);
Object.assign(TOPICS,MORE_TOPICS); MORE_ORDER.forEach(id=>{ if(!TOPIC_ORDER.includes(id)) TOPIC_ORDER.push(id); });
const TEEN_TOPICS=['teen','opinions','mysay','questions'];

// ===== 1 500 words (Dec 2026): more standard topics, and more advanced topics; English and Afrikaans =====
const MORE_TOPICS2={
 doing:{e:'🏃',n:['Doing words','Doenwoorde'],items:reg('doing',`
🧽|wipe|afvee|v
🧺|fold|vou|v
🪣|pour|gooi|v
🔍|look for|soek|v
🙋|ask|vra|v
🗣️|answer|antwoord|v
📌|stick|plak|v
🎒|pack|pak|v
🏃|chase|jaag|v
⬆️|lift|optel|v
🫳|drop|laat val|v
🔄|swap|ruil|v
🛌|lie down|lê|v
🔛|turn on|aansit|v
📴|turn off|afsit|v
🚪|knock|klop|v
🔑|lock|sluit|v
🖍️|colour|inkleur|v`)},
 household:{e:'🏡',n:['Things at home','Dinge by die huis'],items:reg('household',`
🪞|mirror|spieël|n
🧻|toilet paper|toiletpapier|n
🧴|lotion|room|n
🪮|comb|kam|n
🧺|washing|wasgoed|n
🧹|broom|besem|n
🗑️|dustbin|vullisdrom|n
🔌|plug|prop|n
🕯️|candle|kers|n
🔦|torch|flits|n
🔑|key|sleutel|n
🫖|kettle|ketel|n`)},
 salife:{e:'🇿🇦',n:['South African life','Suid-Afrikaanse lewe'],items:reg('salife',`
⚡|load-shedding|beurtkrag|n
💵|rand|rand|n
🌽|mielie|mielie|n
🍪|rusk|beskuit|n
🏠|stoep|stoep|n
🌾|veld|veld|n
🦁|Big Five|Groot Vyf|n
🏉|Springboks|Springbokke|n
⚽|Bafana Bafana|Bafana Bafana|n
🏏|Proteas|Proteas|n
🏔️|Table Mountain|Tafelberg|n
🦒|Kruger Park|Krugerpark|n
🗳️|Freedom Day|Vryheidsdag|n
☀️|sunshine|sonskyn|n
🐕|neighbour’s dog|buurman se hond|n
👋|Howzit|Howzit|s
😄|Lekker!|Lekker!|s
👌|Sharp sharp|Sharp sharp|s
😮|Eish!|Eish!|s
🙌|Ayoba!|Ayoba!|s
🕐|Just now|Netnou|s
⏱️|Now now|Nou-nou|s`)},
 verbs3:{e:'🔁',n:['Even more actions','Nog meer aksies'],items:reg('verbs3',`
🍰|bake|bak|v
🫕|boil|kook|v
🍳|fry|braai in die pan|v
🥣|mix|meng|v
🍌|peel|skil|v
🔪|chop|kap|v
😋|taste|proe|v
👃|smell|ruik|v
🫳|touch|raak|v
✋|hold|hou vas|v
🙈|hide|wegkruip|v
🔢|count|tel|v
➕|add|bymekaartel|v
🔠|spell|spel|v
📏|measure|meet|v
⚖️|weigh|weeg|v
🌱|grow|groei|v
🐕|feed|voer|v
🐈|pet|streel|v
🚗|drive|bestuur|v
🔧|fix|regmaak|v
💔|break|breek|v
📤|send|stuur|v
📥|bring|bring|v
🏃|fetch|gaan haal|v
🧑‍🏫|teach|leer gee|v
🧠|learn|leer|v
💭|remember|onthou|v
🤷|forget|vergeet|v
🤔|guess|raai|v
✅|decide|besluit|v
😊|smile|glimlag|v
😠|frown|frons|v
🥱|yawn|gaap|v
🤚|scratch|krap|v
🤭|tickle|kielie|v
😉|wink|knipoog|v
👍|nod|knik|v
🙅|shake my head|skud my kop|v
🏀|bounce|bons|v
🌀|spin|draai|v
🐇|hop|huppel|v
🦶|tiptoe|op tone loop|v
🛟|float|dryf|v
⚓|sink|sink|v
💦|splash|spat|v
🤿|dive|duik|v
🫠|melt|smelt|v
🧊|freeze|vries|v
🥛|spill|mors|v
🧸|tidy up|opruim|v
🎁|wrap|toedraai|v
📜|tear|skeur|v
🪡|sew|naaldwerk doen|v
💌|invite|nooi|v
🏡|visit|kuier|v
🎊|celebrate|vier|v
📣|cheer|toejuig|v
🔁|practise|oefen|v
🎭|act|toneelspeel|v
🎥|film|verfilm|v
🎙️|record|opneem|v
🤝|meet|ontmoet|v
🤲|borrow|leen|v
🫶|care|omgee|v
🙇|apologise|verskoning vra|v
🤞|hope|hoop|v
🧐|wonder|wonder|v
💤|dream|droom|v
🏋️|lift weights|gewigte optel|v
🚣|row|roei|v`)}
};
Object.assign(TOPICS,MORE_TOPICS2); Object.keys(MORE_TOPICS2).forEach(id=>{ if(!TOPIC_ORDER.includes(id)) TOPIC_ORDER.push(id); MORE_ORDER.push(id); });
const MORE_ADV={
 instruments:{e:'🎻',n:['Instruments','Instrumente'],items:reg('instruments',`
🎺|trumpet|trompet|n
🎻|violin|viool|n
🪈|flute|fluit|n
🎷|saxophone|saxofoon|n
🪇|shaker|skud-ding|n
🪘|djembe|djembe|n
🔔|bell|klok|n
🎤|microphone|mikrofoon|n
🎶|singing|sing|n
📻|radio|radio|n
🪗|accordion|trekklavier|n
🎼|music notes|musieknote|n`)},
 birds:{e:'🐦',n:['Birds','Voëls'],items:reg('birds',`
🦉|owl|uil|n
🦢|swan|swaan|n
🕊️|dove|duif|n
🦜|parrot|papegaai|n
🦚|peacock|pou|n
🐦‍⬛|crow|kraai|n
🪶|feather|veer|n
🪺|nest|nes|n
🦤|ostrich|volstruis|n`)},
 plants:{e:'🌻',n:['Plants & flowers','Plante & blomme'],items:reg('plants',`
🌹|rose|roos|n
🌻|sunflower|sonneblom|n
🌷|tulip|tulp|n
🌸|blossom|bloeisel|n
🌺|hibiscus|hibiskus|n
🌼|daisy|madeliefie|n
🪷|protea|protea|n
🌵|cactus|kaktus|n
🌴|palm tree|palmboom|n
🌲|pine tree|denneboom|n
🍀|clover|klawer|n
🌿|herbs|kruie|n
🍂|autumn leaves|herfsblare|n
🌱|seedling|saailing|n
🪴|pot plant|potplant|n
🍄|mushroom|sampioen|n
🪵|log|stomp|n`)},
 buildings:{e:'🏛️',n:['Buildings & rooms','Geboue & kamers'],items:reg('buildings',`
🏠|house|huis|n
🏢|office|kantoor|n
🏫|school building|skoolgebou|n
🏨|hotel|hotel|n
🏰|castle|kasteel|n
⛺|tent|tent|n
🛖|hut|hut|n
🏚️|old house|ou huis|n
🛋️|lounge|sitkamer|n
🍽️|dining room|eetkamer|n
🪜|stairs|trappe|n
🚪|front door|voordeur|n
🚧|gate|hek|n
🧱|wall|muur|n
🏗️|building site|bouterrein|n`)},
 fantasy:{e:'🐉',n:['Stories & make-believe','Stories & fantasie'],items:reg('fantasy',`
🐉|dragon|draak|n
🦄|unicorn|eenhoring|n
🧚|fairy|feetjie|n
🧙|wizard|towenaar|n
👸|princess|prinses|n
🤴|prince|prins|n
👑|king|koning|n
👸|queen|koningin|n
🦸|superhero|superheld|n
🦹|villain|skurk|n
🤖|robot|robot|n
👻|ghost|spook|n
🧛|vampire|vampier|n
🧜|mermaid|meermin|n
🏴‍☠️|pirate|seerower|n
🗺️|treasure map|skatkaart|n
💎|treasure|skat|n
🪄|magic wand|towerstaf|n
📜|once upon a time|eendag lank gelede|s
🔚|happily ever after|lank en gelukkig|s`)},
 opposites:{e:'↔️',n:['Opposites','Teenoorgesteldes'],items:reg('opposites',`
↩️|in|in|d
🔒|closed|toe|d
🌞|day|dag|n
👈|left|links|d
👉|right side|regs|d
🔝|top|bo|d
🔽|bottom|onder|d`)},
 where:{e:'📍',n:['Where is it?','Waar is dit?'],items:reg('where',`
📦|in the box|in die boks|d
🔝|on top|bo-op|d
↔️|between|tussen|d
🏠|inside|binne|d
🔭|far away|ver weg|d
⬆️|upstairs|bo|d
⬇️|downstairs|onder|d`)},
 clothes2:{e:'🧥',n:['More clothes','Meer klere'],items:reg('clothes2',`
🧣|scarf|serp|n
🧢|cap|pet|n
👒|sun hat|sonhoed|n
👖|jeans|jeans|n
👚|blouse|bloes|n
🩱|swimsuit|baaikostuum|n
🩲|underpants|onderbroek|n
👟|sneakers|tekkies|n
🥾|boots|stewels|n
🩴|slops|plakkies|n
🕶️|sunglasses|sonbril|n
🎀|ribbon|lint|n
👜|handbag|handsak|n
🎒|backpack|rugsak|n
🥼|uniform|uniform|n
👔|tie|das|n
👗|gown|japon|n`)},
 school2:{e:'✏️',n:['In the classroom','In die klas'],items:reg('school2',`
🖊️|pen|pen|n
📓|exercise book|oefeningboek|n
📚|textbook|handboek|n
🗂️|file|lêer|n
🧮|counters|tellers|n
🖌️|paintbrush|verfkwas|n
🧽|eraser|uitveër|n
📎|paper clip|skuifspeld|n
🪑|desk|lessenaar|n
🧑‍🎓|classmate|klasmaat|n
🔔|school bell|skoolklok|n
🏅|merit|meriete|n
📖|reading book|leesboek|n
🖥️|smartboard|slimbord|n
🙋|put up my hand|steek my hand op|v
🤫|be quiet|wees stil|v`)},
 sport2:{e:'🏅',n:['More sport','Meer sport'],items:reg('sport2',`
🏑|hockey|hokkie|n
🎾|tennis|tennis|n
🏸|badminton|pluimbal|n
⛳|golf|gholf|n
🥋|karate|karate|n
🤸|gymnastics|gimnastiek|n
🚴|cycling|fietsry|n
🛹|skateboard|skaatsplank|n
🛼|roller skates|rolskaatse|n
🏃|running race|hardloopwedloop|n
🏆|trophy|trofee|n
🥇|gold medal|goue medalje|n
⏱️|stopwatch|stophorlosie|n
🏟️|match|wedstryd|n
🙌|we won|ons het gewen|s
😞|we lost|ons het verloor|s
🦽|wheelchair racing|rolstoelresies|n`)},
 techwords:{e:'💻',n:['Phone & computer','Foon & rekenaar'],items:reg('techwords',`
📱|cellphone|selfoon|n
💻|laptop|skootrekenaar|n
⌨️|keyboard|sleutelbord|n
🖱️|mouse|muis|n
🖨️|printer|drukker|n
🔋|charge|laai|v
📸|photo|foto|n
🎬|video|video|n
🤳|selfie|selfie|n
💬|message|boodskap|n
📧|email|e-pos|n
🔐|password|wagwoord|n
⬇️|download|aflaai|v
🕹️|controller|beheerder|n
🔌|charger|laaier|n`)},
 describe3:{e:'✨',n:['Even more describing','Nog meer beskrywing'],items:reg('describe3',`
🪨|bumpy|hobbelrig|d
🐑|fluffy|donserig|d
🐻|furry|harig|d
🐌|slimy|slymerig|d
💎|shiny|blink|d
✨|sparkly|glinsterend|d
🥨|crunchy|krakerig|d
🍬|chewy|taai|d
🥓|crispy|bros|d
🍦|creamy|romerig|d
🍑|juicy|sappig|d
🥬|fresh|vars|d
🤢|rotten|vrot|d
☕|bitter|bitter|d
🥶|freezing|yskoud|d
♨️|boiling|kookwarm|d
🐋|enormous|reusagtig|d
🛤️|narrow|smal|d
↔️|wide|wyd|d
🕳️|deep|diep|d
🏖️|shallow|vlak|d
⚪|round|rond|d
🥞|flat|plat|d
📍|pointy|puntig|d
➰|curly|krullerig|d
📏|straight|reguit|d
〰️|wavy|golwend|d
🦓|striped|gestreep|d
🐞|spotty|gespikkel|d
🌈|colourful|kleurvol|d
💖|kind|vriendelik|d
😾|mean|gemeen|d
🙂|friendly|vriendelik met almal|d
🙇|polite|beleefd|d
😛|rude|onbeskof|d
😈|naughty|stout|d
🧠|clever|slim|d
⚠️|careful|versigtig|d
🌸|gentle|saggies|d
🪵|rough|grof|d
💪|strong|sterk|d
🫠|weak|swak|d
🥦|healthy|gesond|d
⏰|busy|besig|d
🆓|free|gratis|d
👍|ready|gereed|d
🍀|lucky|gelukkig|d
⭐|famous|beroemd|d
🌟|special|spesiaal|d
✔️|real|eg|d
🎭|pretend|kamma|d
🤫|secret|geheim|d
🔒|stuck|vas|d
😎|easy-peasy|maklik-maklik|d`)},
 fruitveg:{e:'🍋',n:['Fruit & veg','Vrugte & groente'],items:reg('fruitveg',`
🍋|lemon|suurlemoen|n
🍈|melon|spanspek|n
🍒|cherries|kersies|n
🍑|apricot|appelkoos|n
🫐|blueberries|bloubessies|n
🥝|kiwi|kiwi|n
🥥|coconut|klapper|n
🍈|guava|koejawel|n
🟣|granadilla|grenadella|n
🍒|litchi|lietsjie|n
🟠|naartjie|nartjie|n
🍇|raisins|rosyne|n
🥜|peanuts|grondboontjies|n
🌰|nuts|neute|n
🎃|butternut|botterskorsie|n
🥬|spinach|spinasie|n
🥬|cabbage|kool|n
🥗|lettuce|blaarslaai|n
🟥|beetroot|beet|n
🍠|sweet potato|patat|n
🧄|garlic|knoffel|n
🫘|beans|bone|n
🌽|corn|mielies|n
🫑|green pepper|soetrissie|n
🥦|cauliflower|blomkool|n
🫛|lentils|lensies|n`)},
 meals:{e:'🍲',n:['Meals & treats','Maaltye & lekkernye'],items:reg('meals',`
🧁|muffin|muffin|n
🍩|doughnut|oliebol|n
🧇|waffle|wafel|n
🍮|custard|vla|n
🍪|cookie|koekie|n
🍘|crackers|kraakbeskuitjies|n
🍯|honey|heuning|n
🍅|tomato sauce|tamatiesous|n
🥫|baked beans|gebakte boontjies|n
🍛|curry|kerrie|n
🍲|stew|bredie|n
🌭|viennas|worsies|n
🥓|bacon|spek|n
🐟|fish fingers|visvingers|n
🥩|steak|steak|n
🍖|chops|tjops|n
🥣|oats|hawermout|n
🍝|spaghetti|spaghetti|n
🍗|chicken wings|hoendervlerkies|n
🍦|soft serve|sagte roomys|n
🧃|fruit juice box|sappie|n
🍫|sweets jar|lekkergoedfles|n`)},
 animals3:{e:'🦊',n:['More animals','Meer diere'],items:reg('animals3',`
🐹|hamster|hamster|n
🐀|rat|rot|n
🐿️|squirrel|eekhoring|n
🦊|fox|jakkals|n
🐺|wolf|wolf|n
🐻|bear|beer|n
🐼|panda|panda|n
🦘|kangaroo|kangaroe|n
🐨|koala|koala|n
🐪|camel|kameel|n
🦌|deer|takbok|n
🦔|hedgehog|krimpvarkie|n
🦇|bat|vlermuis|n
🦎|lizard|akkedis|n
🦎|chameleon|verkleurmannetjie|n
🐝|wasp|perdeby|n
🪲|beetle|kewer|n
🐛|caterpillar|ruspe|n
🦂|scorpion|skerpioen|n
🦞|lobster|kreef|n
🌊|seahorse|seeperdjie|n
🦭|walrus|walrus|n
🦥|sloth|luiaard|n
🦦|otter|otter|n
🐾|paw|poot|n
🦴|bone|been|n`)},
 body3:{e:'🦴',n:['More body','Meer liggaam'],items:reg('body3',`
💪|elbow|elmboog|n
⌚|wrist|pols|n
🦶|ankle|enkel|n
👍|thumb|duim|n
💅|nails|naels|n
🧔|chin|ken|n
😊|cheek|wang|n
🤨|eyebrows|wenkbroue|n
👄|lips|lippe|n
🫁|chest|bors|n
🤚|skin|vel|n
🧠|brain|brein|n
🫁|lungs|longe|n
💪|muscles|spiere|n
🦷|tooth|tand|n
🩸|blood|bloed|n
👂|ear|oor|n
👁️|eye|oog|n`)},
 people3:{e:'👪',n:['More people','Meer mense'],items:reg('people3',`
👶|baby brother|boetie|n
👧|baby sister|sussie|n
👩|stepmom|stiefma|n
👨|stepdad|stiefpa|n
🧒|nephew|nefie|n
👧|niece|niggie|n
🏘️|neighbour|buurman|n
🧑‍🍼|babysitter|kinderoppasser|n
👵|great-gran|oumagrootjie|n
🧑‍🤝‍🧑|best friend|beste maat|n
👥|everyone|almal|n
🙅|nobody|niemand|n
🧑|someone|iemand|n
👨‍✈️|pilot|vlieënier|n
🧑‍⚕️|vet|veearts|n
🔧|plumber|loodgieter|n
💡|electrician|elektrisiën|n
🪖|soldier|soldaat|n
🎨|artist|kunstenaar|n
🎤|singer|sanger|n
🕺|dancer|danser|n
🧑‍🍳|waiter|kelner|n
💳|cashier|kassier|n
👩‍🌾|gardener|tuinier|n
👷|builder|bouer|n
⚖️|judge|regter|n`)},
 time3:{e:'⏰',n:['More time words','Meer tydwoorde'],items:reg('time3',`
⏱️|second|sekonde|n
⏲️|minute|minuut|n
🕐|hour|uur|n
🕛|midday|middag|n
🌃|midnight|middernag|n
🌆|evening|aand|n
🌅|sunrise|sonsopkoms|n
🌇|sunset|sononder|n
📆|year|jaar|n
🔁|every day|elke dag|d
🔜|in a minute|oor ’n minuut|d
⏮️|a long time ago|lank gelede|d
🕰️|always|altyd|d
🚫|never|nooit|d
🔂|sometimes|soms|d
⏩|hurry|maak gou|v
🐌|slowly|stadig|d
⌛|almost|amper|d`)}
};
Object.entries(MORE_ADV).forEach(([id,t])=>{ t.adv=true; ADV_TOPICS[id]=t; TOPICS[id]=t; if(!ADV_ORDER.includes(id)) ADV_ORDER.push(id); MORE_ORDER.push(id); });

// ===== Speech activities (Dec 2026): ready-made sentence boards, e.g. "horse says neigh" =====
// Each row is laid out exactly as written (cells split by " ; ", "-" is an empty space), so frame words line up
// with the pictures. English and Afrikaans; other languages come through Language review.
const ACTIVITIES=[
 {id:'sounds',e:'🐮',n:['Animal sounds','Diereklanke'],tip:['Model: “cow says moo”. Wait, then let the child find the sound.','Wys: “koei sê boe”. Wag, en laat die kind die klank vind.'],rows:`
❓|What is it?|Wat is dit?|q ; 🐄|cow|koei|n ; 💬|moo|boe|s ; 🐱|cat|kat|n ; 💬|meow|miaau|s ; 🗣️|says|sê|v
👦|my|my|p ; 🐴|horse|perd|n ; 💬|neigh|runnik|s ; 🐶|dog|hond|n ; 💬|woof|woef|s ; 🅰️|a|’n|w
👉|it|dit|p ; 🐷|pig|vark|n ; 💬|oink|oink|s ; 🦆|duck|eend|n ; 💬|quack|kwaak|s ; 👆|the|die|w
👂|I hear|Ek hoor|v ; 🐑|sheep|skaap|n ; 💬|baa|mê|s ; 🐔|chicken|hoender|n ; 💬|cluck|kloek|s ; ➕|and|en|w
📢|loud|hard|d ; 🦁|lion|leeu|n ; 💬|roar|brul|s ; 🦉|owl|uil|n ; 💬|hoot|hoe-hoe|s ; 🔁|again|weer|s
🤫|quiet|sag|d ; 🐸|frog|padda|n ; 💬|ribbit|kwaak-kwaak|s ; 🐦|bird|voël|n ; 💬|tweet|tjirp|s ; 🎉|my turn|my beurt|s`},
 {id:'vroom',e:'🚗',n:['Vehicle sounds','Voertuigklanke'],tip:['Push a toy car and model: “car goes vroom”.','Stoot ’n speelgoedkar en wys: “kar maak vroem”.'],rows:`
👂|Listen!|Luister!|v ; 🚗|car|kar|n ; 💬|vroom|vroem|s ; 🚂|train|trein|n ; 💬|choo choo|tjoe-tjoe|s ; ➡️|goes|maak|v
👦|my|my|p ; 🚌|bus|bus|n ; 💬|beep beep|biep-biep|s ; ✈️|plane|vliegtuig|n ; 💬|zoom|zoem|s ; 👆|the|die|w
🐘|big|groot|d ; 🚒|fire engine|brandweerwa|n ; 💬|nee-naw|nie-naa|s ; ⛵|boat|boot|n ; 💬|toot toot|toet-toet|s ; 🏎️|fast|vinnig|d
🐭|little|klein|d ; 🚲|bike|fiets|n ; 💬|ring ring|tring-tring|s ; 🚁|helicopter|helikopter|n ; 💬|whirr|woer|s ; 🐢|slow|stadig|d
🛑|stop|stop|v ; 🚑|ambulance|ambulans|n ; 💬|wee-woo|wie-woe|s ; 🚜|tractor|trekker|n ; 💬|putt putt|pot-pot|s ; ▶️|go|ry|v`},
 {id:'colours',e:'🎨',n:['Colours','Kleure'],tip:['Point to things around you: “I see a red ball”.','Wys na dinge om julle: “Ek sien ’n rooi bal”.'],rows:`
👀|I see|Ek sien|v ; 🔴|red|rooi|d ; 🔵|blue|blou|d ; 🟡|yellow|geel|d ; 🟢|green|groen|d ; 🅰️|a|’n|w
😍|I like|Ek hou van|v ; 🟠|orange|oranje|d ; 🟣|purple|pers|d ; 🩷|pink|pienk|d ; ⚫|black|swart|d ; 👆|the|die|w
🫴|I want|Ek wil hê|v ; ⚪|white|wit|d ; 🟤|brown|bruin|d ; 🌈|colourful|kleurvol|d ; ❓|What colour?|Watter kleur?|q ; ➕|and|en|w
⚽|ball|bal|n ; 🚗|car|kar|n ; 🍎|apple|appel|n ; 🌸|flower|blom|n ; 🎈|balloon|ballon|n ; 🐟|fish|vis|n
🎩|hat|hoed|n ; 👕|shirt|hemp|n ; 🖍️|crayon|kryt|n ; 🧱|block|blok|n ; 🏠|house|huis|n ; ☀️|sun|son|n`},
 {id:'feel',e:'😊',n:['How I feel','Hoe ek voel'],tip:['Name your own feelings too: “I feel tired because …”.','Noem ook jou eie gevoelens: “Ek voel moeg want …”.'],rows:`
🙋|I|ek|p ; 💭|feel|voel|v ; 😀|happy|bly|d ; 😢|sad|hartseer|d ; 😠|angry|kwaad|d
🫵|you|jy|p ; 👀|look|lyk|v ; 😨|scared|bang|d ; 😴|tired|moeg|d ; 🤩|excited|opgewonde|d
👧|she|sy|p ; 🟰|is|is|v ; 🤒|sick|siek|d ; 🤪|silly|laf|d ; 😌|calm|kalm|d
👦|he|hy|p ; 🚫|not|nie|w ; 😟|worried|bekommerd|d ; 🥱|bored|verveeld|d ; 😎|proud|trots|d
❓|because|want|w ; 🔝|very|baie|d ; 🤏|a little|’n bietjie|d ; 👍|better|beter|d ; 🤗|I need a hug|Ek het ’n drukkie nodig|s`},
 {id:'doing',e:'🏃',n:['What is happening?','Wat gebeur?'],tip:['Use books, toys or photos: “The dog is running”.','Gebruik boeke, speelgoed of foto’s: “Die hond hardloop”.'],rows:`
👆|the|die|w ; 🐕|dog|hond|n ; 🟰|is|is|v ; 🏃|running|hardloop|v ; 🦘|jumping|spring|v ; 🍽️|eating|eet|v
🙋|I|ek|p ; 🐈|cat|kat|n ; 🟰|am|is|v ; 😴|sleeping|slaap|v ; 🏊|swimming|swem|v ; 🕊️|flying|vlieg|v
👫|we|ons|p ; 👶|baby|baba|n ; 🟰|are|is|v ; 🧸|playing|speel|v ; 🥤|drinking|drink|v ; 📖|reading|lees|v
🫵|you|jy|p ; 🐦|bird|voël|n ; 🚫|not|nie|w ; 😭|crying|huil|v ; 😂|laughing|lag|v ; 💃|dancing|dans|v
❓|What is it doing?|Wat doen dit?|q ; 👧|girl|meisie|n ; 👦|boy|seun|n ; 🧑‍🏫|teacher|juffrou|n ; 🍳|cooking|kook|v ; 🎨|painting|verf|v`},
 {id:'touch',e:'👃',n:['Touch your …','Raak aan jou …'],tip:['Play “Simon says”: the child gives the instructions too.','Speel “Simon sê”: die kind gee ook die opdragte.'],rows:`
👆|touch|raak|v ; 🫵|your|jou|p ; 👃|nose|neus|n ; 👀|eyes|oë|n ; 👂|ears|ore|n
👉|show me|wys my|v ; 🙋|my|my|p ; 👄|mouth|mond|n ; 🙆|head|kop|n ; 🫃|tummy|maag|n
〰️|wiggle|wikkel|v ; 👏|clap|klap|v ; 🙌|hands|hande|n ; 🦶|feet|voete|n ; 🦶|toes|tone|n
⬆️|up|op|d ; ⬇️|down|af|d ; 🦵|knees|knieë|n ; 💇|hair|hare|n ; 🤷|shoulders|skouers|n`}];
ACTIVITIES.forEach(a=>{ const lines=a.rows.trim().split('\n'), cells=lines.map(l=>l.split(' ; ').map(c=>c.trim()));
  const keys=reg('act_'+a.id,cells.flat().filter(c=>c!=='-').join('\n')); let i=0;
  a.cols=Math.max(...cells.map(r=>r.length)); a.grid=cells.map(r=>r.map(c=>c==='-'?null:keys[i++])); });
