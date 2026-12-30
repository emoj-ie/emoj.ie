/**
 * Emoji of the day: every date has an emoji and the reason it was picked.
 *
 * Reasons are plain facts: a day that is marked, or something that happened
 * on that date. Built into /days.json; never import this into a page's own
 * script (a +page.server.ts is fine), or
 * the whole year ends up in every visitor's download.
 */

import { plain } from './eotd';

const YEAR = `
01-01 🥳 New Year’s Day
01-02 👾 Science Fiction Day
01-03 🧙 J. R. R. Tolkien, who wrote The Lord of the Rings, was born in 1892
01-04 🦯 World Braille Day
01-05 🐦 National Bird Day in the United States
01-06 👑 Epiphany, the day of the three kings
01-07 🔭 Galileo saw moons of Jupiter for the first time in 1610
01-08 🕺 Elvis Presley was born in 1935
01-09 🤖 Karel Čapek, whose play gave us the word robot, was born in 1890
01-10 🚇 The London Underground opened in 1863
01-11 🙏 International Thank You Day
01-12 🐺 Jack London, who wrote White Fang, was born in 1876
01-13 🦆 Rubber Ducky Day in the United States
01-14 🧠 World Logic Day
01-15 🌐 Wikipedia went online in 2001
01-16 🐉 Appreciate a Dragon Day
01-17 ⚡ Benjamin Franklin, who studied lightning, was born in 1706
01-18 🍯 A. A. Milne, who wrote Winnie-the-Pooh, was born in 1882
01-19 🍿 National Popcorn Day in the United States
01-20 🐧 Penguin Awareness Day
01-21 🤗 National Hugging Day in the United States
01-22 ✈️ The Boeing 747 carried its first paying passengers in 1970
01-23 🥧 National Pie Day in the United States
01-24 🎓 International Day of Education
01-25 🏴󠁧󠁢󠁳󠁣󠁴󠁿 Burns Night in Scotland
01-26 🇮🇳 Republic Day in India
01-27 🕯️ International Holocaust Remembrance Day
01-28 🧱 The LEGO brick was patented in 1958
01-29 🧩 National Puzzle Day in the United States
01-30 🥐 National Croissant Day in the United States
01-31 🦓 International Zebra Day
02-01 🌱 St Brigid’s Day, the first day of spring in Ireland
02-02 🦩 World Wetlands Day
02-03 🌖 Luna 9 made the first soft landing on the Moon in 1966
02-04 🎗️ World Cancer Day
02-05 🌦️ National Weatherperson’s Day in the United States
02-06 🇳🇿 Waitangi Day in New Zealand
02-07 📚 Charles Dickens was born in 1812
02-08 🦑 Jules Verne, who wrote of a giant squid, was born in 1828
02-09 🍕 National Pizza Day in the United States
02-10 🫘 World Pulses Day
02-11 👩‍🔬 International Day of Women and Girls in Science
02-12 🎩 Abraham Lincoln, known for his tall hat, was born in 1809
02-13 📻 World Radio Day
02-14 ❤️ Valentine’s Day
02-15 🪐 Galileo, first to see Saturn through a telescope, was born in 1564
02-16 ⚱️ Howard Carter opened Tutankhamun’s burial chamber in 1923
02-17 💝 Random Acts of Kindness Day
02-18 🌌 Pluto was discovered in 1930
02-19 ☀️ Copernicus, who put the Sun at the centre, was born in 1473
02-20 ⚖️ World Day of Social Justice
02-21 🗣️ International Mother Language Day
02-22 🤔 World Thinking Day
02-23 🎻 The composer Handel was born in 1685
02-24 🏰 Wilhelm Grimm, of the Grimms’ fairy tales, was born in 1786
02-25 ☂️ Renoir, who painted The Umbrellas, was born in 1841
02-26 👖 Levi Strauss was born in 1829
02-27 🐻‍❄️ International Polar Bear Day
02-28 🧬 The shape of DNA was worked out in 1953
02-29 🦘 Leap day
03-01 🏴󠁧󠁢󠁷󠁬󠁳󠁿 St David’s Day in Wales
03-02 🛫 Concorde flew for the first time in 1969
03-03 🦏 World Wildlife Day
03-04 ⚙️ World Engineering Day
03-05 🗺️ The mapmaker Mercator was born in 1512
03-06 🖌️ Michelangelo was born in 1475
03-07 🥣 National Cereal Day in the United States
03-08 👩 International Women’s Day
03-09 👨‍🚀 Yuri Gagarin, the first person in space, was born in 1934
03-10 📞 Alexander Graham Bell made the first phone call in 1876
03-11 🐬 Douglas Adams, who wrote So Long, and Thanks for All the Fish, was born in 1952
03-12 🕸️ Tim Berners-Lee proposed the World Wide Web in 1989
03-13 🌠 Uranus was discovered in 1781
03-14 🧮 Pi Day: 3.14 is how Americans write 14 March
03-15 🗡️ The Ides of March, when Julius Caesar was killed
03-16 🐼 National Panda Day in the United States
03-17 ☘️ St Patrick’s Day
03-18 ♻️ Global Recycling Day
03-19 🌉 Sydney Harbour Bridge opened in 1932
03-20 😊 International Day of Happiness
03-21 🌳 International Day of Forests
03-22 💧 World Water Day
03-23 🐶 National Puppy Day in the United States
03-24 🪄 Harry Houdini was born in 1874
03-25 🧇 Waffle Day in Sweden
03-26 💜 Purple Day, for people with epilepsy
03-27 🎭 World Theatre Day
03-28 🐱 Respect Your Cat Day
03-29 🧜‍♀️ International Mermaid Day
03-30 🌻 Vincent van Gogh, who painted Sunflowers, was born in 1853
03-31 🏳️‍⚧️ International Transgender Day of Visibility
04-01 🤪 April Fools’ Day
04-02 🦢 Hans Christian Andersen, who wrote The Ugly Duckling, was born in 1805
04-03 📱 The first mobile phone call was made in 1973
04-04 🥕 International Carrot Day
04-05 😇 International Day of Conscience
04-06 🏟️ The first modern Olympic Games opened in 1896
04-07 🩺 World Health Day
04-08 🦜 Draw a Bird Day
04-09 🦄 National Unicorn Day
04-10 🧷 The safety pin was patented in 1849
04-11 🐹 National Pet Day in the United States
04-12 🚀 Yuri Gagarin became the first person in space in 1961
04-13 🖋️ The poet Seamus Heaney was born in 1939
04-14 ⚛️ World Quantum Day
04-15 🎨 World Art Day
04-16 🎤 World Voice Day
04-17 🦇 International Bat Appreciation Day
04-18 🏛️ International Day for Monuments and Sites
04-19 🧄 National Garlic Day in the United States
04-20 ☢️ Marie and Pierre Curie isolated radium in 1902
04-21 💡 World Creativity and Innovation Day
04-22 🌎 Earth Day
04-23 📖 World Book and Copyright Day
04-24 🛰️ The Hubble Space Telescope was launched in 1990
04-25 📡 The radio pioneer Guglielmo Marconi was born in 1874
04-26 🥨 National Pretzel Day in the United States
04-27 🆘 Samuel Morse, of Morse code, was born in 1791
04-28 🦸 National Superhero Day in the United States
04-29 💃 International Dance Day
04-30 🎷 International Jazz Day
05-01 👷 International Workers’ Day
05-02 🐟 World Tuna Day
05-03 📰 World Press Freedom Day
05-04 🧑‍🚒 International Firefighters’ Day
05-05 🎏 Children’s Day in Japan
05-06 🏃 Roger Bannister ran a mile in under four minutes in 1954
05-07 🩰 Tchaikovsky, who wrote Swan Lake, was born in 1840
05-08 🫏 World Donkey Day
05-09 🇪🇺 Europe Day
05-10 🛤️ The first railway across the United States was finished in 1869
05-11 🫠 Salvador Dalí, who painted melting clocks, was born in 1904
05-12 🧑‍⚕️ International Nurses Day
05-13 🍸 World Cocktail Day
05-14 🐔 Dance Like a Chicken Day in the United States
05-15 👪 International Day of Families
05-16 🔦 International Day of Light
05-17 🏳️‍🌈 International Day Against Homophobia, Biphobia and Transphobia
05-18 🏺 International Museum Day
05-19 🎸 Pete Townshend of The Who was born in 1945
05-20 🐝 World Bee Day
05-21 🍵 International Tea Day
05-22 🦋 International Day for Biological Diversity
05-23 🐢 World Turtle Day
05-24 🎵 Bob Dylan was born in 1941
05-25 🌍 Africa Day
05-26 🧛 Dracula, by Dubliner Bram Stoker, was published in 1897
05-27 🌁 The Golden Gate Bridge opened in 1937
05-28 🍔 National Hamburger Day in the United States
05-29 🏔️ Mount Everest was climbed to the top for the first time in 1953
05-30 🥔 International Day of Potato
05-31 🚭 World No Tobacco Day
06-01 🥛 World Milk Day
06-02 🇮🇹 Republic Day in Italy
06-03 🚲 World Bicycle Day
06-04 🧀 National Cheese Day in the United States
06-05 🌿 World Environment Day
06-06 🪀 National Yo-Yo Day in the United States
06-07 🧑‍🍳 World Food Safety Day
06-08 🌊 World Oceans Day
06-09 🗄️ International Archives Day
06-10 👠 Judy Garland, who wore ruby slippers in The Wizard of Oz, was born in 1922
06-11 🛝 International Day of Play
06-12 🌹 National Red Rose Day in the United States
06-13 ✒️ The poet W. B. Yeats was born in 1865
06-14 🩸 World Blood Donor Day
06-15 📜 King John agreed to Magna Carta in 1215
06-16 📘 Bloomsday, the day on which Ulysses is set
06-17 🇮🇸 Iceland’s National Day
06-18 🧺 International Picnic Day
06-19 ✊ Juneteenth in the United States
06-20 🤝 World Refugee Day
06-21 🧘 International Day of Yoga
06-22 🌴 World Rainforest Day
06-23 🔥 St John’s Eve, a bonfire night in the west of Ireland
06-24 👽 Kenneth Arnold reported “flying saucers” in 1947
06-25 🚢 Day of the Seafarer
06-26 🛒 A barcode was scanned in a shop for the first time in 1974
06-27 😎 National Sunglasses Day in the United States
06-28 🤴 King Henry VIII was born in 1491
06-29 🍍 International Day of the Tropics
06-30 ☄️ International Asteroid Day
07-01 🇨🇦 Canada Day
07-02 🛸 World UFO Day
07-03 🪳 Franz Kafka, who wrote of a man turned insect, was born in 1883
07-04 🇺🇸 Independence Day in the United States
07-05 🐑 Dolly, the first cloned sheep, was born in 1996
07-06 😘 International Kissing Day
07-07 🍫 World Chocolate Day
07-08 🫐 National Blueberry Day in the United States
07-09 🇦🇷 Independence Day in Argentina
07-10 🔌 The electricity pioneer Nikola Tesla was born in 1856
07-11 👥 World Population Day
07-12 🏫 Malala Day, for every child’s right to go to school
07-13 🎙️ Live Aid was held in 1985
07-14 🇫🇷 Bastille Day in France
07-15 🛠️ World Youth Skills Day
07-16 🐍 World Snake Day
07-17 📅 World Emoji Day
07-18 🇿🇦 Nelson Mandela International Day
07-19 🚴 The first Tour de France finished in 1903
07-20 🌕 Apollo 11 landed on the Moon in 1969
07-21 🇧🇪 Belgium’s National Day
07-22 🥭 National Mango Day in India
07-23 🍦 National Vanilla Ice Cream Day in the United States
07-24 👩‍✈️ The pilot Amelia Earhart was born in 1897
07-25 🛩️ Louis Blériot flew across the English Channel in 1909
07-26 🦀 World Mangrove Day, for the coastal forests where many crabs live
07-27 💉 Insulin was isolated in 1921
07-28 🐰 Beatrix Potter, who wrote Peter Rabbit, was born in 1866
07-29 🐯 International Tiger Day
07-30 🫂 International Day of Friendship
07-31 🏞️ World Ranger Day
08-01 🌾 Lúnasa, the first day of autumn in Ireland
08-02 🖍️ National Coloring Book Day in the United States
08-03 🍉 National Watermelon Day in the United States
08-04 🎺 The trumpeter Louis Armstrong was born in 1901
08-05 🚦 Electric traffic lights were switched on in Cleveland in 1914
08-06 🧫 Alexander Fleming, who discovered penicillin, was born in 1881
08-07 🇨🇮 Independence Day in Côte d’Ivoire
08-08 🐈 International Cat Day
08-09 🪶 International Day of the World’s Indigenous Peoples
08-10 🦁 World Lion Day
08-11 ⛰️ Mountain Day in Japan
08-12 🐘 World Elephant Day
08-13 🫲 International Left-Handers Day
08-14 🦎 World Lizard Day
08-15 🛳️ The Panama Canal opened in 1914
08-16 🎢 National Roller Coaster Day in the United States
08-17 🇮🇩 Independence Day in Indonesia
08-18 🎈 Helium was first seen, in sunlight, in 1868
08-19 📷 World Photography Day
08-20 🦟 World Mosquito Day
08-21 🖼️ The Mona Lisa was stolen in 1911
08-22 🎹 The composer Debussy was born in 1862
08-23 ☔ Gene Kelly, who starred in Singin’ in the Rain, was born in 1912
08-24 🇺🇦 Independence Day in Ukraine
08-25 🍌 National Banana Split Day in the United States
08-26 🐕 International Dog Day
08-27 🌋 Krakatoa erupted in 1883
08-28 💭 Martin Luther King gave his “I have a dream” speech in 1963
08-29 🍋 National Lemon Juice Day in the United States
08-30 🧟 Mary Shelley, who wrote Frankenstein, was born in 1797
08-31 🇲🇾 Independence Day in Malaysia
09-01 ✉️ World Letter Writing Day
09-02 🥥 World Coconut Day
09-03 🏙️ National Skyscraper Day in the United States
09-04 💍 Beyoncé, who sang Single Ladies, was born in 1981
09-05 🤲 International Day of Charity
09-06 ⛵ The first ship to sail around the world got home in 1522
09-07 🌬️ International Day of Clean Air for blue skies
09-08 🔤 International Literacy Day
09-09 🧸 National Teddy Bear Day in the United States
09-10 🔬 The Large Hadron Collider was switched on in 2008
09-11 🗳️ Scotland voted for its own parliament in 1997
09-12 🦬 The Lascaux cave paintings were found in 1940
09-13 🍑 Roald Dahl, who wrote James and the Giant Peach, was born in 1916
09-14 🔔 Ivan Pavlov, known for his dogs and a bell, was born in 1849
09-15 🕵️ Agatha Christie was born in 1890
09-16 🇲🇽 Independence Day in Mexico
09-17 🦠 Antonie van Leeuwenhoek described bacteria in a letter in 1683
09-18 🎍 World Bamboo Day
09-19 🏴‍☠️ International Talk Like a Pirate Day
09-20 🧹 World Cleanup Day
09-21 🕊️ International Day of Peace
09-22 🚶 World Car-Free Day
09-23 🤟 International Day of Sign Languages
09-24 ❓ National Punctuation Day in the United States
09-25 💊 World Pharmacists Day
09-26 💬 European Day of Languages
09-27 🧳 World Tourism Day
09-28 🏘️ National Good Neighbor Day in the United States
09-29 🫀 World Heart Day
09-30 🎧 International Podcast Day
10-01 ☕ International Coffee Day
10-02 🐄 World Day for Farmed Animals
10-03 🇩🇪 Day of German Unity
10-04 🐾 World Animal Day
10-05 🧑‍🏫 World Teachers’ Day
10-06 🍜 National Noodle Day in the United States
10-07 👕 World Cotton Day
10-08 🐙 World Octopus Day
10-09 📮 World Post Day
10-10 💚 World Mental Health Day
10-11 👧 International Day of the Girl Child
10-12 🇪🇸 Spain’s National Day
10-13 🧭 Greenwich was chosen as the prime meridian in 1884
10-14 🔊 Chuck Yeager broke the sound barrier in 1947
10-15 🧼 Global Handwashing Day
10-16 🍞 World Bread Day
10-17 🏍️ The motorcycle stuntman Evel Knievel was born in 1938
10-18 🐋 Moby-Dick was first published in 1851
10-19 🎞️ The film pioneer Auguste Lumière was born in 1862
10-20 🦥 International Sloth Day
10-21 🍎 Apple Day in Britain
10-22 🔠 International Caps Lock Day
10-23 🧪 Mole Day, for chemistry
10-24 🇺🇳 United Nations Day
10-25 🍝 World Pasta Day
10-26 🇦🇹 Austria’s National Day
10-27 🐈‍⬛ National Black Cat Day in Britain
10-28 🗽 The Statue of Liberty was unveiled in 1886
10-29 💻 The first message was sent between computers on ARPANET in 1969
10-30 ⚽ The footballer Diego Maradona was born in 1960
10-31 🎃 Halloween
11-01 🥦 World Vegan Day
11-02 💀 Day of the Dead in Mexico
11-03 🥪 National Sandwich Day in the United States
11-04 🍬 National Candy Day in the United States
11-05 🎇 Bonfire Night in Britain
11-06 🏀 James Naismith, who invented basketball, was born in 1861
11-07 ⚗️ Marie Curie was born in 1867
11-08 🩻 Wilhelm Röntgen discovered X-rays in 1895
11-09 🔨 The Berlin Wall opened in 1989
11-10 🔡 Sesame Street was first shown in 1969
11-11 🏮 St Martin’s Day, when children in Germany carry lanterns
11-12 🐲 Michael Ende, who wrote The Neverending Story, was born in 1929
11-13 🥰 World Kindness Day
11-14 🪷 Claude Monet, who painted Water Lilies, was born in 1840
11-15 🌺 Georgia O’Keeffe, who painted flowers, was born in 1887
11-16 🧑‍🤝‍🧑 International Day for Tolerance
11-17 🎒 International Students’ Day
11-18 🐭 Mickey Mouse appeared in Steamboat Willie in 1928
11-19 🚽 World Toilet Day
11-20 🧒 World Children’s Day
11-21 📺 World Television Day
11-22 🎶 St Cecilia’s Day, for musicians
11-23 🐚 Fibonacci Day: 1, 1, 2, 3, as Americans write 23 November
11-24 🐒 Charles Darwin published On the Origin of Species in 1859
11-25 🪤 The Mousetrap opened in London in 1952
11-26 🎬 Casablanca was first shown in 1942
11-27 🥋 Bruce Lee was born in 1940
11-28 🌟 Jocelyn Bell Burnell, from Northern Ireland, recorded the first pulsar in 1967
11-29 🚪 C. S. Lewis, who wrote about a wardrobe that leads to Narnia, was born in 1898
11-30 🐸 Mark Twain, who wrote of a famous jumping frog, was born in 1835
12-01 🧊 Antarctica Day
12-02 🇦🇪 National Day in the United Arab Emirates
12-03 🧑‍🦽 International Day of Persons with Disabilities
12-04 🍪 National Cookie Day in the United States
12-05 🪱 World Soil Day
12-06 👞 St Nicholas’ Day, when children leave out their shoes
12-07 🛬 International Civil Aviation Day
12-08 🛍️ A traditional day for Christmas shopping in Ireland
12-09 👩‍💻 The computer scientist Grace Hopper was born in 1906
12-10 🏆 Nobel Prize Day, when the prizes are handed out
12-11 🧗 International Mountain Day
12-12 😱 Edvard Munch, who painted The Scream, was born in 1863
12-13 🇸🇪 St Lucia’s Day in Sweden
12-14 🛷 Roald Amundsen’s team reached the South Pole with dog sleds in 1911
12-15 🧁 National Cupcake Day in the United States
12-16 👗 Jane Austen was born in 1775
12-17 🪽 The Wright brothers made their first powered flight in 1903
12-18 🌰 The Nutcracker was first performed in 1892
12-19 👻 A Christmas Carol was published in 1843
12-20 🙌 International Human Solidarity Day
12-21 🌅 The rising sun lights up Newgrange at this time of year
12-22 🎼 Beethoven’s Fifth Symphony was first performed in 1808
12-23 🦌 The poem that names Santa’s reindeer was first printed in 1823
12-24 🎅 Christmas Eve
12-25 🎄 Christmas Day
12-26 🥁 St Stephen’s Day, when Wren Boys go out with music in Ireland
12-27 🧚 Peter Pan was first performed in 1904
12-28 📽️ The Lumière brothers showed films to a paying audience in 1895
12-29 🛞 Charles Goodyear, who made rubber tough enough for tyres, was born in 1800
12-30 🐻 Rudyard Kipling, who wrote The Jungle Book, was born in 1865
12-31 🎆 New Year’s Eve
`;

export type Day = [emoji: string, reason: string];

const utc = (year: number, month: number, day: number) =>
  new Date(Date.UTC(year, month - 1, day)).toISOString().slice(0, 10);

/** Easter Sunday as [month, day] (the Meeus/Jones/Butcher method). */
function easter(year: number): [number, number] {
  const a = year % 19;
  const b = Math.floor(year / 100);
  const c = year % 100;
  const d =
    (19 * a + b - Math.floor(b / 4) - Math.floor((b - Math.floor((b + 8) / 25) + 1) / 3) + 15) % 30;
  const e = (32 + 2 * (b % 4) + 2 * Math.floor(c / 4) - d - (c % 4)) % 7;
  const n = d + e - 7 * Math.floor((a + 11 * d + 22 * e) / 451) + 114;
  return [Math.floor(n / 31), (n % 31) + 1];
}

/** The nth given weekday (0 = Sunday) of a month. */
const nth = (year: number, month: number, weekday: number, n: number) =>
  utc(
    year,
    month,
    1 + ((7 + weekday - new Date(Date.UTC(year, month - 1, 1)).getUTCDay()) % 7) + 7 * (n - 1)
  );

/** Days that move about. They win over the date's own entry. */
function moving(year: number): [string, Day][] {
  const [month, day] = easter(year);
  return [
    [utc(year, month, day - 47), ['🥞', 'Pancake Tuesday']],
    [utc(year, month, day - 21), ['💐', 'Mother’s Day in Ireland']],
    [utc(year, month, day), ['🐣', 'Easter Sunday']],
    [nth(year, 6, 0, 3), ['👨', 'Father’s Day in Ireland']],
    [nth(year, 11, 4, 4), ['🦃', 'Thanksgiving in the United States']],
  ];
}

/** The years the days that move about are worked out for. */
const YEARS = Array.from({ length: 15 }, (_, i) => 2026 + i);

/** The days that move about, with every date they fall on. */
export const movingDays = () =>
  moving(YEARS[0]).map(([, day], i) => ({ day, dates: YEARS.map((y) => moving(y)[i][0]) }));

/** "MM-DD" for every date, and "YYYY-MM-DD" for days that move about. */
export function emojiDays(): Record<string, Day> {
  const days: Record<string, Day> = {};
  for (const line of YEAR.trim().split('\n')) {
    const [date, emoji, ...reason] = line.split(' ');
    // Something that happened says so: "… was born on this day in 1809".
    days[date] = [emoji, reason.join(' ').replace(/ in (\d{4})$/, ' on this day in $1')];
  }
  for (const year of YEARS) {
    for (const [date, day] of moving(year)) days[date] = day;
  }
  return days;
}

let own: Map<string, { date: number; month: string; reason: string }> | undefined;

/** The date that is an emoji's own, and why. */
export function dayOf(emoji: string) {
  own ??= new Map(
    Object.entries(emojiDays())
      .filter(([date]) => date.length === 5)
      .map(([date, [e, reason]]) => {
        const month = new Date(`2028-${date}`).toLocaleString('en-IE', {
          month: 'long',
          timeZone: 'UTC',
        });
        return [plain(e), { date: Number(date.slice(3)), month, reason }];
      })
  );
  return own.get(plain(emoji));
}
