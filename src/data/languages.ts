// Languages offered in the picker: codes of language editions of Wikipedia, so
// each one can have free reading material. Baked in because browsers only know
// the names of some of them. Format: code|English name|own name|speech tag.
// A language that is missing here can still be typed in by name.
const TABLE = `
en|English||en-US
es|Spanish|español|es-ES
fr|French|français|fr-FR
de|German|Deutsch|de-DE
it|Italian|italiano|it-IT
pt|Portuguese|português|pt-BR
nl|Dutch|Nederlands|nl-NL
sv|Swedish|svenska|sv-SE
da|Danish|dansk|da-DK
no|Norwegian|norsk|nb-NO
fi|Finnish|suomi|fi-FI
pl|Polish|polski|pl-PL
cs|Czech|čeština|cs-CZ
uk|Ukrainian|українська|uk-UA
ru|Russian|русский|ru-RU
ro|Romanian|română|ro-RO
hu|Hungarian|magyar|hu-HU
el|Greek|Ελληνικά|el-GR
tr|Turkish|Türkçe|tr-TR
ar|Arabic|العربية|ar-SA
he|Hebrew|עברית|he-IL
fa|Persian|فارسی|fa-IR
hi|Hindi|हिन्दी|hi-IN
bn|Bangla|বাংলা|bn-BD
id|Indonesian|Indonesia|id-ID
tl|Filipino (Tagalog)|Filipino|fil-PH
vi|Vietnamese|Tiếng Việt|vi-VN
th|Thai|ไทย|th-TH
zh|Chinese (Mandarin)|中文|zh-CN
ja|Japanese|日本語|ja-JP
ko|Korean|한국어|ko-KR
sw|Swahili|Kiswahili|sw-KE
ab|Abkhazian
ace|Acehnese
ady|Adyghe
af|Afrikaans||af-ZA
ak|Akan
als|Alemannic German
alt|Southern Altai
am|Amharic|አማርኛ|am-ET
ami|Amis
an|Aragonese
ang|Old English
anp|Angika
arc|Aramaic
ary|Moroccan Arabic
arz|Egyptian Arabic
as|Assamese|অসমীয়া
ast|Asturian|asturianu
atj|Atikamekw
av|Avaric
avk|Kotava
awa|Awadhi
ay|Aymara
az|Azerbaijani|azərbaycan|az-AZ
azb|South Azerbaijani
ba|Bashkir|башҡорт
ban|Balinese
bar|Bavarian
bbc|Batak Toba
bcl|Central Bikol
bdr|West Coast Bajau
be|Belarusian|беларуская
bew|Betawi
bg|Bulgarian|български|bg-BG
bho|Bhojpuri|भोजपुरी
bi|Bislama
bjn|Banjar
blk|Pa'O
bm|Bambara|bamanakan
bo|Tibetan|བོད་སྐད་
bpy|Bishnupriya
br|Breton|brezhoneg
bs|Bosnian|bosanski|bs-BA
btm|Mandailing
bug|Buginese
bxr|Buryat|буряад
ca|Catalan|català|ca-ES
cbk-zam|Chavacano (Zamboanga)
ceb|Cebuano
ch|Chamorro
chr|Cherokee|ᏣᎳᎩ
chy|Cheyenne
ckb|Central Kurdish|کوردیی ناوەندی
co|Corsican
cr|Cree
crh|Crimean Tatar
csb|Kashubian
cu|Old Church Slavonic
cv|Chuvash|чӑваш чӗлхи
cy|Welsh|Cymraeg|cy-GB
dag|Dagbani
dga|Southern Dagaare
din|Dinka
diq|Zazaki
dsb|Lower Sorbian|dolnoserbšćina
dtp|Central Dusun
dty|Doteli
dv|Divehi
dz|Dzongkha|རྫོང་ཁ
ee|Ewe|eʋegbe
eml|Emilian-Romagnol
eo|Esperanto
et|Estonian|eesti|et-EE
eu|Basque|euskara|eu-ES
ext|Extremaduran
fat|Fanti|Akan
ff|Fula|Pulaar
fj|Fijian
fo|Faroese|føroyskt
fon|Fon
frp|Arpitan
frr|Northern Frisian
fur|Friulian|furlan
fy|Western Frisian|Frysk
ga|Irish|Gaeilge|ga-IE
gag|Gagauz
gan|Gan Chinese
gcr|Guianan Creole
gd|Scottish Gaelic|Gàidhlig
gl|Galician|galego|gl-ES
glk|Gilaki
gn|Guarani
gom|Goan Konkani|कोंकणी
gor|Gorontalo
got|Gothic
gpe|Ghanaian Pidgin
gu|Gujarati|ગુજરાતી|gu-IN
guc|Wayuu
gur|Farefare
guw|Gun
gv|Manx|Gaelg
ha|Hausa
hak|Hakka Chinese
haw|Hawaiian|ʻŌlelo Hawaiʻi
hif|Fiji Hindi
hr|Croatian|hrvatski|hr-HR
hsb|Upper Sorbian|hornjoserbšćina
ht|Haitian Creole
hy|Armenian|հայերեն|hy-AM
hyw|Western Armenian
ia|Interlingua|interlingua
iba|Iban
ie|Interlingue
ig|Igbo
igl|Igala
ik|Inupiaq
ilo|Iloko
inh|Ingush
io|Ido
is|Icelandic|íslenska|is-IS
iu|Inuktitut
jam|Jamaican Creole English
jbo|Lojban
jv|Javanese|Jawa|jv-ID
ka|Georgian|ქართული|ka-GE
kaa|Kara-Kalpak
kab|Kabyle|Taqbaylit
kbd|Kabardian
kbp|Kabiye
kcg|Tyap
kg|Kongo
kge|Komering
ki|Kikuyu|Gikuyu
kk|Kazakh|қазақ тілі|kk-KZ
kl|Kalaallisut|kalaallisut
km|Khmer|ខ្មែរ|km-KH
kn|Kannada|ಕನ್ನಡ|kn-IN
knc|Central Kanuri
koi|Komi-Permyak
krc|Karachay-Balkar
ks|Kashmiri|کٲشُر
ksh|Colognian|Kölsch
ku|Kurdish|kurdî (kurmancî)
kus|Kusaal
kv|Komi
kw|Cornish|kernewek
ky|Kyrgyz|кыргызча
la|Latin
lad|Ladino
lb|Luxembourgish|Lëtzebuergesch
lbe|Lak
lez|Lezghian
lfn|Lingua Franca Nova
lg|Ganda|Luganda
li|Limburgish
lij|Ligurian|ligure
lld|Ladin
lmo|Lombard
ln|Lingala|lingála
lo|Lao|ລາວ|lo-LA
lt|Lithuanian|lietuvių|lt-LT
ltg|Latgalian
lv|Latvian|latviešu|lv-LV
mad|Madurese
mai|Maithili|मैथिली
map-bms|Banyumasan
mdf|Moksha
mg|Malagasy
mhr|Meadow Mari
mi|Māori
min|Minangkabau
mk|Macedonian|македонски|mk-MK
ml|Malayalam|മലയാളം|ml-IN
mn|Mongolian|монгол|mn-MN
mni|Manipuri|মৈতৈলোন্
mnw|Mon
mos|Mooré
mr|Marathi|मराठी|mr-IN
mrj|Hill Mari
ms|Malay|Melayu|ms-MY
mt|Maltese|Malti|mt-MT
mwl|Mirandese
my|Burmese|မြန်မာ|my-MM
myv|Erzya
mzn|Mazanderani|مازرونی
nah|Nahuatl
nap|Neapolitan
nds|Low German|Neddersass’sch
nds-nl|Dutch Low Saxon|Neddersass’sch (Nedderlannen)
ne|Nepali|नेपाली|ne-NP
new|Newari
nia|Nias
nn|Norwegian Nynorsk|norsk nynorsk
nov|Novial
nqo|N’Ko|ߒߞߏ
nr|South Ndebele
nrm|Norman
nso|Northern Sotho|Sesotho sa Leboa
nv|Navajo
ny|Nyanja
oc|Occitan|occitan
olo|Livvi-Karelian
om|Oromo|Oromoo
or|Odia|ଓଡ଼ିଆ
os|Ossetic|ирон
pa|Punjabi|ਪੰਜਾਬੀ|pa-IN
pag|Pangasinan
pam|Kapampangan
pap|Papiamento
pcd|Picard
pcm|Nigerian Pidgin|Naijíriá Píjin
pdc|Pennsylvania German
pfl|Palatine German
pi|Pali
pms|Piedmontese|piemontèis
pnb|Western Punjabi
pnt|Pontic Greek
ps|Pashto|پښتو|ps-AF
pwn|Paiwan
qu|Quechua|Runasimi
rm|Romansh|rumantsch
rmy|Vlax Romani
rn|Rundi|Ikirundi
roa-tara|Tarantino
rsk|Pannonian Rusyn
rue|Rusyn
rw|Kinyarwanda|Ikinyarwanda
sa|Sanskrit|संस्कृत भाषा
sah|Yakut|саха тыла
sat|Santali|ᱥᱟᱱᱛᱟᱲᱤ
sc|Sardinian|sardu
scn|Sicilian|sicilianu
sco|Scots
sd|Sindhi|سنڌي
se|Northern Sami|davvisámegiella
sg|Sango|Sängö
sh|Serbo-Croatian
shi|Tachelhit|ⵜⴰⵛⵍⵃⵉⵜ
shn|Shan|တႆး
si|Sinhala|සිංහල|si-LK
sk|Slovak|slovenčina|sk-SK
skr|Saraiki
sl|Slovenian|slovenščina|sl-SI
sm|Samoan
smn|Inari Sami|anarâškielâ
sn|Shona|chiShona
so|Somali|Soomaali|so-SO
sq|Albanian|shqip|sq-AL
sr|Serbian|српски|sr-RS
srn|Sranan Tongo
ss|Swati
st|Southern Sotho|Sesotho
stq|Saterland Frisian
su|Sundanese|Basa Sunda|su-ID
syl|Sylheti
szl|Silesian|ślōnski
szy|Sakizaya
ta|Tamil|தமிழ்|ta-IN
tay|Atayal
tcy|Tulu
tdd|Tai Nuea
te|Telugu|తెలుగు|te-IN
tet|Tetum
tg|Tajik|тоҷикӣ
ti|Tigrinya|ትግርኛ
tig|Tigre
tk|Turkmen|türkmen dili
tly|Talysh
tn|Tswana|Setswana
to|Tongan|lea fakatonga
tpi|Tok Pisin
trv|Seediq
ts|Tsonga
tt|Tatar|татар
tum|Tumbuka
tw|Akan
ty|Tahitian
tyv|Tuvinian|Тыва
udm|Udmurt
ug|Uyghur|ئۇيغۇرچە
ur|Urdu|اردو|ur-PK
uz|Uzbek|o‘zbek|uz-UZ
ve|Venda
vec|Venetian|veneto
vep|Veps
vls|West Flemish
vo|Volapük
wa|Walloon
war|Waray
wo|Wolof
wuu|Wu Chinese
xal|Kalmyk
xh|Xhosa|IsiXhosa
xmf|Mingrelian
yi|Yiddish|ייִדיש
yo|Yoruba|Èdè Yorùbá
za|Zhuang|Vahcuengh
zea|Zeelandic
zgh|Standard Moroccan Tamazight|ⵜⴰⵎⴰⵣⵉⵖⵜ
zh-yue|Cantonese|粵語|yue-HK
zh-min-nan|Min Nan Chinese
zh-classical|Classical Chinese
zu|Zulu|isiZulu|zu-ZA`;

const RTL = new Set(['ar', 'arc', 'ary', 'arz', 'azb', 'ckb', 'dv', 'fa', 'glk', 'he', 'ks', 'mzn', 'nqo', 'pnb', 'ps', 'sd', 'skr', 'ug', 'ur', 'yi']);

export interface Language {
  code: string;
  /** Name in English */
  name: string;
  /** Name in the language itself, or the English name when unknown */
  native: string;
  /** BCP 47 tag used for voices and speech recognition */
  speech: string;
  rtl: boolean;
  /** Typed in by the learner, so there is no Wikipedia edition to use */
  custom?: boolean;
}

export const LANGUAGES: Language[] = TABLE.trim().split('\n').map((row) => {
  const [code, name, native, speech] = row.split('|');
  return { code, name, native: native || name, speech: speech || code, rtl: RTL.has(code) };
});

/** A code from the table, or "x:Name" for a language the learner typed in. */
export function findLanguage(code: string): Language {
  const known = LANGUAGES.find((l) => l.code === code);
  if (known) return known;
  const name = code.replace(/^x:/, '');
  return { code, name, native: name, speech: '', rtl: false, custom: true };
}

const fold = (s: string) => s.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase();

export function searchLanguages(query: string): Language[] {
  const q = fold(query.trim());
  if (!q) return LANGUAGES;
  return LANGUAGES.filter((l) => fold(l.name).includes(q) || fold(l.native).includes(q) || l.code === q);
}
