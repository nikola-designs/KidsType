import type { Picture } from "./art";

/** Words that turn into a picture. Several words can share one drawing. */
export const PICTURE_WORDS: Record<string, Picture> = {
  dog: "dog", puppy: "dog", cat: "cat", kitty: "cat", fish: "fish", duck: "duck", bird: "duck",
  sun: "sun", moon: "moon", star: "star", car: "car", tree: "tree", apple: "apple",
  house: "house", home: "house", flower: "flower", heart: "heart", love: "heart",
  mom: "heart", mommy: "heart", mum: "heart", mama: "heart", dad: "heart", daddy: "heart", papa: "heart",
  smile: "smile", happy: "smile", ball: "ball"
};

/** First words that earn a little confetti once the child finishes them. */
const FIRST_WORDS = new Set(
  `hi hello bye yes no up go me my we you baby boy girl kid milk juice water bread egg cake cookie banana
  orange pear grape cheese bus van bike train truck boat plane cow pig hen sheep horse frog bear lion
  monkey mouse rabbit bunny bee bug ant snake book pen bed bath soap cup hat shoe sock coat eye nose ear
  mouth hand foot toe hair red blue green yellow pink one two three four five six seven eight nine ten
  big small hot cold wet in out on off run jump hop play sleep eat drink sing dance kiss hug rain snow
  wind cloud sky sea sand leaf key box toy doll door chair table lamp nana grandma grandpa abc wow zoo
  please thanks sorry good night day fun school friend sister brother`.split(/\s+/)
);

const LONGEST_FIRST = Object.keys(PICTURE_WORDS).sort((a, b) => b.length - a.length);

/** Finds a picture word at the end of the typed letters, even in the middle of a mash: "kjdogp". */
export const findPictureWord = (run: string) => {
  const word = LONGEST_FIRST.find((candidate) => run.endsWith(candidate));
  return word ? { word, picture: PICTURE_WORDS[word] } : null;
};

export const isFirstWord = (run: string) => FIRST_WORDS.has(run);
