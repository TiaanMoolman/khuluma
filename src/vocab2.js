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
