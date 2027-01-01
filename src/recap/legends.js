// The players the recap compares with. Their habits are in habits.json, measured by scripts/legends.js.
import { siteOf } from '../lib/sites.js';
import habits from './habits.json' with { type: 'json' };

// Portraits from Wikimedia Commons, cropped and made black and white. `by` is missing where nobody knows the photographer.
export const LEGENDS = [
  {
    id: 'morphy',
    name: 'Paul Morphy',
    about: 'He beat everyone he could find, then stopped serious chess at 22.',
    photo: {
      by: '',
      licence: 'Public domain',
      page: 'https://commons.wikimedia.org/wiki/File:PaulCharlesMorphy.jpg',
    },
  },
  {
    id: 'steinitz',
    name: 'Wilhelm Steinitz',
    about: 'The first world champion.',
    photo: {
      by: 'Fritz Schumann',
      licence: 'Public domain',
      page: 'https://commons.wikimedia.org/wiki/File:Steinitz,_William-4_-_DPLA_-_9eeab9ac335135c24b69ab7e36fc5354_(cropped).jpg',
    },
  },
  {
    id: 'chigorin',
    name: 'Mikhail Chigorin',
    about: 'He trusted his knights and his own ideas.',
    photo: {
      by: '',
      licence: 'Public domain',
      page: 'https://commons.wikimedia.org/wiki/File:%D0%9C%D0%B8%D1%85%D0%B0%D0%B8%D0%BB_%D0%98%D0%B2%D0%B0%D0%BD%D0%BE%D0%B2%D0%B8%D1%87_%D0%A7%D0%B8%D0%B3%D0%BE%D1%80%D0%B8%D0%BD.jpg',
    },
  },
  {
    id: 'lasker',
    name: 'Emanuel Lasker',
    about: 'World champion for 27 years, longer than anyone.',
    photo: {
      by: 'Bundesarchiv, Bild 102-00457',
      licence: 'CC BY-SA 3.0 de',
      page: 'https://commons.wikimedia.org/wiki/File:Bundesarchiv_Bild_102-00457,_Emanuel_Lasker.jpg',
    },
  },
  {
    id: 'rubinstein',
    name: 'Akiba Rubinstein',
    about: 'The master of rook endings.',
    photo: {
      by: '',
      licence: 'Public domain',
      page: 'https://commons.wikimedia.org/wiki/File:Akiba-RubinsteinC.jpg',
    },
  },
  {
    id: 'capablanca',
    name: 'José Raúl Capablanca',
    about: 'He made chess look easy.',
    photo: {
      by: 'Keystone France',
      licence: 'Public domain',
      page: 'https://commons.wikimedia.org/wiki/File:Jos%C3%A9_Ra%C3%BAl_Capablanca_1931.jpg',
    },
  },
  {
    id: 'nimzowitsch',
    name: 'Aron Nimzowitsch',
    about: 'He wrote My System and loved a blockade.',
    photo: {
      by: '',
      licence: 'Public domain',
      page: 'https://commons.wikimedia.org/wiki/File:Aron_Nimzowitsch.jpg',
    },
  },
  {
    id: 'alekhine',
    name: 'Alexander Alekhine',
    about: 'World champion, famous for deep attacks.',
    photo: {
      by: 'Bain Collection',
      licence: 'Public domain',
      page: 'https://commons.wikimedia.org/wiki/File:Alexandre_Alekhine_01.jpg',
    },
  },
  {
    id: 'euwe',
    name: 'Max Euwe',
    about: 'A maths teacher who became world champion.',
    photo: {
      by: 'Harry Pot / Anefo',
      licence: 'CC BY-SA 3.0 nl',
      page: 'https://commons.wikimedia.org/wiki/File:Max_Euwe_1963.jpg',
    },
  },
  {
    id: 'keres',
    name: 'Paul Keres',
    about: 'One of the strongest players never to be champion.',
    photo: {
      by: '',
      licence: 'Public domain',
      page: 'https://commons.wikimedia.org/wiki/File:Paul_Keres.jpg',
    },
  },
  {
    id: 'botvinnik',
    name: 'Mikhail Botvinnik',
    about: 'World champion, and teacher of champions.',
    photo: {
      by: 'Harry Pot / Anefo',
      licence: 'CC BY-SA 3.0 nl',
      page: 'https://commons.wikimedia.org/wiki/File:Mikhail_Botvinnik_1962.jpg',
    },
  },
  {
    id: 'bronstein',
    name: 'David Bronstein',
    about: 'He drew a match for the world title in 1951.',
    photo: {
      by: 'Joop van Bilsen / Anefo',
      licence: 'CC0 1.0',
      page: 'https://commons.wikimedia.org/wiki/File:David_Bronstein_in_1954.jpg',
    },
  },
  {
    id: 'smyslov',
    name: 'Vasily Smyslov',
    about: 'World champion, and a trained opera singer.',
    photo: {
      by: 'Koen Suyk / Anefo',
      licence: 'CC0 1.0',
      page: 'https://commons.wikimedia.org/wiki/File:Interpolisschaaktoernooi_Tilburg_1819_Smyslov_aan_zet,_Bestanddeelnr_929-3630.jpg',
    },
  },
  {
    id: 'tal',
    name: 'Mikhail Tal',
    about: 'The Magician from Riga.',
    photo: {
      by: 'Harry Pot / Anefo',
      licence: 'CC BY-SA 3.0 nl',
      page: 'https://commons.wikimedia.org/wiki/File:Mikhail_Tal_1962.jpg',
    },
  },
  {
    id: 'petrosian',
    name: 'Tigran Petrosian',
    about: 'World champion, and very hard to beat.',
    photo: {
      by: 'Harry Pot / Anefo',
      licence: 'CC0 1.0',
      page: 'https://commons.wikimedia.org/wiki/File:Petrosian_1962_(cropped).jpg',
    },
  },
  {
    id: 'larsen',
    name: 'Bent Larsen',
    about: 'He always played to win, often in his own way.',
    photo: {
      by: 'Hans Peters / Anefo',
      licence: 'CC0 1.0',
      page: 'https://commons.wikimedia.org/wiki/File:De_Deen_Larsen,_Bestanddeelnr_929-0503.jpg',
    },
  },
  {
    id: 'korchnoi',
    name: 'Viktor Korchnoi',
    about: 'A fighter who played top chess into his seventies.',
    photo: {
      by: 'Bart Molendijk / Anefo',
      licence: 'CC0 1.0',
      page: 'https://commons.wikimedia.org/wiki/File:Max_Euwe_Schaakvierkamp_in_Amsterdam_Kortsjnoj_(close),_Bestanddeelnr_933-9735_(cropped).jpg',
    },
  },
  {
    id: 'spassky',
    name: 'Boris Spassky',
    about: 'World champion who could play any position.',
    photo: {
      by: 'Rob Bogaerts / Anefo',
      licence: 'CC0 1.0',
      page: 'https://commons.wikimedia.org/wiki/File:Dhr._Boris_Spassky,_Bestanddeelnr_932-7320.jpg',
    },
  },
  {
    id: 'fischer',
    name: 'Bobby Fischer',
    about: 'He took the world title from Spassky in 1972.',
    photo: {
      by: 'Bert Verhoeff / Anefo',
      licence: 'CC0 1.0',
      page: 'https://commons.wikimedia.org/wiki/File:Bobby_Fischer_1972.jpg',
    },
  },
  {
    id: 'karpov',
    name: 'Anatoly Karpov',
    about: 'World champion who squeezed wins from small edges.',
    photo: {
      by: 'Veni Markovski',
      licence: 'CC BY-SA 4.0',
      page: 'https://commons.wikimedia.org/wiki/File:Anatoly_Karpov_2017_april.jpg',
    },
  },
  {
    id: 'kasparov',
    name: 'Garry Kasparov',
    about: 'World champion at 22, and number one for 20 years.',
    photo: {
      by: 'Fryta 73',
      licence: 'CC BY-SA 2.0',
      page: 'https://commons.wikimedia.org/wiki/File:Garri_Kasparow_(18776605665)_(cropped)_2.jpg',
    },
  },
  {
    id: 'polgar',
    name: 'Judit Polgár',
    about: 'The strongest woman in chess history.',
    photo: {
      by: 'Przemysław Jahr',
      licence: 'CC BY-SA 3.0',
      page: 'https://commons.wikimedia.org/wiki/File:Judit_Polg%C3%A1r_2013.jpg',
    },
  },
  {
    id: 'anand',
    name: 'Viswanathan Anand',
    about: 'Five-time world champion, famous for his speed.',
    photo: {
      by: 'Wolfgang Jekel',
      licence: 'CC BY 2.0',
      page: 'https://commons.wikimedia.org/wiki/File:Viswanathan_Anand_(2016)_(cropped).jpeg',
    },
  },
  {
    id: 'kramnik',
    name: 'Vladimir Kramnik',
    about: 'He took the world title from Kasparov in 2000.',
    photo: {
      by: 'Vladimir Barskij',
      licence: 'CC BY-SA 3.0',
      page: 'https://commons.wikimedia.org/wiki/File:Vladimir_Kramnik_2,_Candidates_Tournament_2018.jpg',
    },
  },
  {
    id: 'topalov',
    name: 'Veselin Topalov',
    about: 'World champion in 2005, always looking for a fight.',
    photo: {
      by: 'Przemysław Jahr',
      licence: 'CC BY-SA 3.0',
      page: 'https://commons.wikimedia.org/wiki/File:Veselin_Topalov_2013.jpg',
    },
  },
  {
    id: 'hou',
    name: 'Hou Yifan',
    about: 'Women’s world champion at 16.',
    photo: {
      by: 'Andreas Kontokanis',
      licence: 'CC BY-SA 2.0',
      page: 'https://commons.wikimedia.org/wiki/File:Hou_Yifan_(29762728494)_(cropped).jpg',
    },
  },
  {
    id: 'carlsen',
    name: 'Magnus Carlsen',
    about: 'The highest rating in history.',
    photo: {
      by: 'Frans Peeters Photography',
      licence: 'CC BY-SA 2.0',
      page: 'https://commons.wikimedia.org/wiki/File:Magnus_Carlsen_Tata_2023_-_71_(cropped_v4).jpg',
    },
  },
];

// Photos in the public domain and under CC0 are free to use without naming anybody.
export const needsCredit = ({ photo }) => photo.licence.startsWith('CC BY');

// Accounts that are known to belong to a legend. Anybody can take a famous name, so only add one that is confirmed.
const ACCOUNTS = { 'chesscom/magnuscarlsen': 'carlsen', 'lichess/drnykterstein': 'carlsen' };
export const ownerOf = (url, user) => ACCOUNTS[`${siteOf(url)}/${user.toLowerCase()}`];

// Who a recap says the player is like: the closest legend, or the first three when they are about as close.
// A legend's own account is like the others.
const NEAR = 1.15;
export function likeOf({ legend, self }) {
  const others = (legend ?? []).filter((l) => l.id !== self);
  return others.slice(0, others[2]?.far <= others[0]?.far * NEAR ? 3 : 1);
}

const ENOUGH = 20; // games; from fewer the answer is mostly chance
const MOST = 2.5; // a habit further from the usual than this says no more

// The legends ordered by how close they play to these habits, the closest first, each with the habits shared most:
// [habit, more or less of it than usual]. Null when there are too few games to tell.
export function closest(mine, games) {
  if (games < ENOUGH) return null;
  const clip = (x) => Math.max(-MOST, Math.min(MOST, x));
  const known = Object.entries(habits.usual).filter(([habit]) => Number.isFinite(mine[habit]));
  const me = Object.fromEntries(known.map(([habit, [usual, spread]]) => [habit, clip((mine[habit] - usual) / spread)]));
  return LEGENDS.map((legend) => {
    const theirs = habits.legends[legend.id];
    const far = known.reduce((sum, [habit]) => sum + (me[habit] - clip(theirs[habit])) ** 2, 0);
    const shared = known
      .map(([habit]) => [habit, me[habit], theirs[habit]])
      .filter(([, a, b]) => a * b > 0)
      .sort(([, a, b], [, c, d]) => Math.min(Math.abs(c), Math.abs(d)) - Math.min(Math.abs(a), Math.abs(b)))
      .map(([habit, a]) => [habit, a > 0]);
    return { id: legend.id, far, shared };
  }).sort((a, b) => a.far - b.far);
}
