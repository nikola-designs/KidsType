import type { Picture } from "./art";
import type { Language } from "./i18n";

const list = (words: string) => words.trim().split(/\s+/);

/** Every word here turns into its picture. Animals also make their sound. */
const ENGLISH: Partial<Record<Picture, string>> = {
  dog: "dog doggy puppy", cat: "cat kitty", bird: "bird birdie", duck: "duck", cow: "cow", pig: "pig piggy", sheep: "sheep lamb",
  frog: "frog", bee: "bee", fish: "fish", octopus: "octopus", butterfly: "butterfly",
  sun: "sun", moon: "moon", star: "star", rainbow: "rainbow", tree: "tree", flower: "flower", apple: "apple", mushroom: "mushroom",
  house: "house home", car: "car", rocket: "rocket", robot: "robot", ghost: "ghost", crown: "crown", ball: "ball", balloon: "balloon",
  cupcake: "cupcake", icecream: "icecream", heart: "heart love mom mommy mum dad daddy", smile: "smile smiley happy"
};

const SERBIAN: Partial<Record<Picture, string>> = {
  dog: "pas kuca kuče kuce", cat: "mačka macka maca", bird: "ptica ptičica pticica", duck: "patka", cow: "krava", pig: "prase svinja", sheep: "ovca",
  frog: "žaba zaba", bee: "pčela pcela", fish: "riba", octopus: "hobotnica", butterfly: "leptir",
  sun: "sunce", moon: "mesec", star: "zvezda", rainbow: "duga", tree: "drvo", flower: "cvet", apple: "jabuka", mushroom: "pečurka pecurka",
  house: "kuća", car: "auto", rocket: "raketa", robot: "robot", ghost: "duh", crown: "kruna", ball: "lopta", balloon: "balon",
  cupcake: "torta", icecream: "sladoled", heart: "srce mama tata papa", smile: "osmeh"
};

type Entry = { word: string; picture: Picture; language: Language };
const WORDS = new Map<string, Entry[]>();
([["en", ENGLISH], ["sr", SERBIAN]] as const).forEach(([language, words]) =>
  Object.entries(words).forEach(([picture, text]) =>
    list(text).forEach((word) => WORDS.set(word, [...(WORDS.get(word) ?? []), { word, picture: picture as Picture, language }]))
  )
);
const LONGEST_FIRST = [...WORDS.keys()].sort((a, b) => b.length - a.length);

/** Escape and the F-keys each have their own picture. */
export const KEY_PICTURES: Record<string, Picture> = {
  Escape: "ghost", F1: "rocket", F2: "rainbow", F3: "icecream", F4: "butterfly", F5: "balloon", F6: "robot",
  F7: "frog", F8: "octopus", F9: "cupcake", F10: "bee", F11: "mushroom", F12: "crown"
};

/** First words that earn a little confetti once the child finishes them. */
const FIRST_ENGLISH = new Set(list(`hi hello bye yes no up go me my we you baby boy girl kid milk juice water bread egg cake cookie banana
  orange pear grape cheese bus van bike train truck boat plane hen horse bear lion
  monkey mouse rabbit bunny bug ant snake book pen bed bath soap cup hat shoe sock coat eye nose ear
  mouth hand foot toe hair red blue green yellow pink one two three four five six seven eight nine ten
  big small hot cold wet in out on off run jump hop play sleep eat drink sing dance kiss hug rain snow
  wind cloud sky sea sand leaf key box toy doll door chair table lamp nana grandma grandpa abc wow zoo
  please thanks sorry good night day fun school friend sister brother`));
const FIRST_SERBIAN = new Set(list(`zdravo ćao cao da ne ja ti mi baba deda beba brat sestra seka bata mleko sok voda hleb jaje kolač kolac
  keks banana sir autobus voz brod avion konj meda medved lav majmun miš mis zeka zec buba zmija knjiga krevet
  čaša casa kapa cipela oko nos uvo usta ruka noga kosa crvena plava zelena žuta zuta jedan dva tri četiri cetiri
  pet šest sest sedam osam devet deset veliko malo toplo hladno trči trci skoči skoci igra spava jede pije
  pesma kiša kisa sneg oblak nebo more pesak list igračka igracka lutka vrata stolica sto lampa hvala molim izvini
  dobro noć noc dan škola skola drug drugarica ljubav`));

const CYRILLIC: Record<string, string> = Object.fromEntries(
  [..."абвгдђежзијклљмнњопрстћуфхцчџш"].map((letter, i) => [letter, "a b v g d đ e ž z i j k l lj m n nj o p r s t ć u f h c č dž š".split(" ")[i]])
);
/** Lets Serbian Cyrillic match the same words. */
export const toLatin = (run: string) => [...run].map((letter) => CYRILLIC[letter] ?? letter).join("");

/** Some words exist in both languages, such as "robot". The language of the game decides how they are said. */
const inLanguage = <T extends { language: Language }>(found: T[], language: Language) => found.find((entry) => entry.language === language) ?? found[0] ?? null;

/** Finds a picture word at the end of the typed letters, even in the middle of a mash: "kjdogp". */
export const findPictureWord = (run: string, language: Language): Entry | null => {
  const latin = toLatin(run);
  const word = LONGEST_FIRST.find((candidate) => latin.endsWith(candidate));
  return word ? inLanguage(WORDS.get(word)!, language) : null;
};

/** "sun" may still become "sunce", and "ball" may become "balloon". */
export const couldGrow = (start: string) => {
  const latin = toLatin(start);
  return LONGEST_FIRST.some((word) => word.length > latin.length && word.startsWith(latin));
};

/** True while the typed letters still spell the start, or all, of a word. */
export const isOnTheWay = (start: string) => couldGrow(start) || WORDS.has(toLatin(start));

export const firstWord = (run: string, language: Language): { word: string; language: Language } | null => {
  const word = toLatin(run);
  const found: { word: string; language: Language }[] = [];
  if (FIRST_ENGLISH.has(word)) found.push({ word, language: "en" });
  if (FIRST_SERBIAN.has(word)) found.push({ word, language: "sr" });
  return inLanguage(found, language);
};

/** Typed without accents, said with them. */
const ACCENTS: Record<string, string> = Object.fromEntries(
  list(`kuce:kuče macka:mačka pticica:ptičica zaba:žaba pcela:pčela pecurka:pečurka cao:ćao kolac:kolač mis:miš casa:čaša kapa:kapa
  zuta:žuta cetiri:četiri sest:šest trci:trči skoci:skoči kisa:kiša igracka:igračka noc:noć skola:škola`).map((pair) => pair.split(":"))
);
const PLAIN: Record<string, string> = { č: "ch", ć: "cj", š: "sh", ž: "zh", đ: "dj" };
/** File name of a recorded Serbian word: "mačka" is kept in "machka.mp3". */
export const recordingName = (word: string) => [...(ACCENTS[word] ?? word)].map((letter) => PLAIN[letter] ?? letter).join("");
