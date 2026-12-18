// Date labels refer to the specific evidence described in each note.
// Keep this sequence append-only. Chronological navigation uses the archive index.
export type Folio = {
  date: string;
  world: number;
  title: string;
  place: string;
  tradition: string;
  work: string;
  body: string;
  caution: string;
  url: string;
  related: string;
  image?: number;
};
const met = (id: number) =>
  "https://www.metmuseum.org/art/collection/search/" + id;
export const folios: Folio[] = [
  {
    date: "Late 14th–early 15th c.",
    world: 2,
    title: "Four accounts, one binding",
    place: "Ethiopian highlands",
    tradition: "Christianity",
    work: "Book of the Gospels · parchment",
    image: 317618,
    url: met(317618),
    body: "Suppose a reader wanted to find the same episode in two Gospels. The canon tables in this Ethiopian book offered a way to cross between accounts. In a manuscript of 178 leaves, the apparatus for finding a passage could be as important as the image that introduced it.",
    caution:
      "The catalogue’s date spans two centuries. It dates this surviving book. The Gospel narratives and the tradition of comparing them are older.",
    related: "A Bible on vellum",
  },
  {
    date: "Probably early 15th c.",
    world: 2,
    title: "Two languages on one page",
    place: "Attributed to India",
    tradition: "Islam",
    work: "Qur’an leaf · Bihari script",
    image: 453337,
    url: met(453337),
    body: "Follow a long horizontal stroke across the centre of the leaf. Arabic verses change between gold, black and blue. A second path runs at an angle through the margins, where a reader could consult Persian commentary. The passage crosses from the end of al-Anfal to the opening of al-Tawba.",
    caution:
      "Bihari is the name used for the script. Its precise birthplace remains uncertain. This attribution does not establish that the copyist worked in Bihar.",
    related: "A poem with two dates",
  },
  {
    date: "1405",
    world: 3,
    title: "Who gets to fill a library?",
    place: "France",
    tradition: "Literature",
    work: "Christine de Pizan · The Book of the City of Ladies",
    url: "https://catdir.loc.gov/catdir/enhancements/fy0804/2007299488-s.html",
    body: "Imagine learning what women were capable of entirely from hostile books. Christine de Pizan answered such writing by building a city in prose. The examples of women she gathered became part of its structure. A reader could meet a different account of women’s abilities simply by opening a different book.",
    caution:
      "The linked English selection comes from a modern anthology. The date belongs to Christine’s work, not to this edition.",
    related: "A printer counts his readers",
  },
  {
    date: "1410",
    world: 3,
    title: "Scripture pressed into paper",
    place: "Nanjing, Ming China",
    tradition: "Buddhism",
    work: "Tibetan Kangyur · imperial woodblock edition",
    url: "https://rubinmuseum.org/projecthimalayanart/related/a-case-of-tibetan-kangyur/?relatedview=all",
    body: "A case at Gor Monastery preserves a link with an imperial workshop in Nanjing. Its Tibetan Buddhist pages were printed from carved blocks during the Yongle reign. Picture the work before a sheet could be pulled. The writing first had to become a relief surface that could transfer ink to paper.",
    caution:
      "The Rubin Museum identifies the workshop and year of this edition. The present location of a copy does not establish its route from the workshop.",
    related: "The Buddha’s life in Korean",
  },
  {
    date: "1447",
    world: 2,
    title: "The Buddha’s life in Korean",
    place: "Joseon Korea",
    tradition: "Buddhism",
    work: "Prince Suyang · Sŏkpo sangjŏl",
    url: "https://www.loc.gov/item/2021666316/",
    body: "Prince Suyang compiled an account of the Buddha’s life and sermons after the death of his mother, Queen Soheon. Drawing from Chinese-language scriptures, the compilers put the stories into Korean prose. A work of remembrance also became a way to bring Buddhist teaching to new readers.",
    caution:
      "The Library of Congress describes an intention to widen access. The book alone cannot tell us how many people actually read or heard it.",
    related: "Scripture pressed into paper",
  },
  {
    date: "Mid-15th c.",
    world: 0,
    title: "A world drawn in a monastery",
    place: "Venice",
    tradition: "Cartography",
    work: "Fra Mauro · world map",
    url: "https://mostre.museogalileo.it/framauro/en/introduction.html",
    body: "At San Michele in Isola a monk assembled a world nearly two metres across. Fra Mauro brought Ptolemy’s geography into conversation with nautical charts. Thousands of written notes interrupted the coastlines. A reader could approach this map almost as a library, one small account at a time.",
    caution:
      "The map records knowledge available to its makers in Venice. The amount of detail in a region cannot be used to measure the size of its population.",
    related: "The price of a spice",
  },
  {
    date: "15th c.",
    world: 2,
    title: "A queen in a painted margin",
    place: "Gujarat, India",
    tradition: "Jainism",
    work: "Kalpasutra · illustrated folio",
    image: 74978,
    url: met(74978),
    body: "In the birth narrative of Mahavira shown here, the divine messenger Harinaigamesin brings the embryo to Queen Trisala. A painter in Gujarat set the episode beside the written passage, using opaque colour and gold on paper. The reader’s eye can move between the narrative and a single chosen moment.",
    caution:
      "This is a sacred account represented by an artist. The century describes the painting, not the lifetime of Mahavira.",
    related: "A story stitched in silk",
  },
  {
    date: "15th c.",
    world: 2,
    title: "A court on the wings of Garuda",
    place: "Kathmandu Valley, Nepal",
    tradition: "Hinduism",
    work: "Vishnu on Garuda · carved plaque",
    image: 38536,
    url: met(38536),
    body: "The plaque measures less than fifteen centimetres in height. Garuda bears Vishnu, and his wings support Saraswati and Lakshmi. At the edges, tiny devotees turn towards the centre. Follow their gestures to see how a sculptor could guide attention across a crowded surface.",
    caution:
      "The figures are identified in the museum catalogue. Their positions in the carving cannot establish the religious practices of an entire valley.",
    related: "A story stitched in silk",
  },
  {
    date: "Around the 15th c.",
    world: 2,
    title: "A story stitched in silk",
    place: "Kathmandu Valley, Nepal",
    tradition: "Hinduism",
    work: "Textile fragment · possible Devi Mahatmya scenes",
    image: 72832,
    url: met(72832),
    body: "Across a narrow strip of cotton, silk thread traces a battle. Curators suggest that the figures may belong to episodes in the Devi Mahatmya in which the goddess Durga fights demons. The fragment lets us consider how a story familiar from a book could also be encountered on a wall.",
    caution:
      "The identification and proposed use as a temple hanging are tentative. Missing parts of the textile limit what can be reconstructed.",
    related: "A court on the wings of Garuda",
  },
  {
    date: "15th c.",
    world: 2,
    title: "A protector at home",
    place: "Ming China",
    tradition: "Daoism",
    work: "Zhenwu · enamelled stoneware",
    image: 815074,
    url: met(815074),
    body: "Zhenwu was associated with the north and with an older symbol of a tortoise entwined with a snake. Ming rulers revered him as a protector of the imperial family. This stoneware figure brings that history to a smaller setting. The museum identifies it as an object made for a household altar.",
    caution:
      "The intended setting is a curatorial interpretation. We do not know the name or daily routine of the household that used it.",
    related: "A court on the wings of Garuda",
  },
  {
    date: "1325–1521",
    world: 2,
    title: "Two ears of maize",
    place: "Central Mexico",
    tradition: "Mexica religion",
    work: "Chicomecoatl · sculpture",
    image: 307644,
    url: met(307644),
    body: "The most conspicuous feature is a towering headdress. The clue to the figure’s identity is much smaller. In her right hand Chicomecoatl holds two ears of maize. The Mexica goddess was associated with sustenance, giving a familiar food a place in sacred imagery.",
    caution:
      "The museum’s range overlaps the fifteenth century but also extends beyond it. The object is included for context. Its exact century of manufacture is unknown.",
    related: "A protector at home",
  },
  {
    date: "1454–55",
    world: 3,
    title: "A Bible on vellum",
    place: "Mainz",
    tradition: "Christianity",
    work: "Gutenberg Bible · Latin edition",
    url: "https://guides.loc.gov/gutenberg",
    body: "The Library of Congress copy of the Gutenberg Bible was printed on prepared animal skin. Other copies were printed on paper. A workshop could use movable type while retaining a material familiar to generations of scribes. Compare it with the Tibetan pages produced by woodblock printing in 1410.",
    caution:
      "The Library estimates that the print run may have reached 180 copies. The number produced, the number surviving and the number of readers are three different quantities.",
    related: "Scripture pressed into paper",
  },
  {
    date: "1469",
    world: 2,
    title: "A voice from Talwandi",
    place: "Punjab, present-day Pakistan",
    tradition: "Sikhism",
    work: "Guru Nanak · hymns and later janam sakhis",
    url: "https://pluralism.org/guru-nanak",
    body: "Guru Nanak was born in Talwandi near Lahore. He taught the oneness of God through hymns known as shabads. Later generations of Sikhs told stories of his early life in collections called janam sakhis. A hymn and a remembered encounter invite different questions about how a community transmits its teachings.",
    caution:
      "1469 is the birth year used by Harvard’s Pluralism Project. It does not date the later life stories or assign a single founding date to the Sikh tradition.",
    related: "The Buddha’s life in Korean",
  },
  {
    date: "1477",
    world: 3,
    title: "A printer counts his readers",
    place: "Attributed to Bologna",
    tradition: "Judaism",
    work: "David Kimhi · Commentary on Psalms",
    url: "https://blogs.loc.gov/international-collections/2021/10/words-like-sapphires-15th-century-hebrew-books-at-the-library-of-congress/",
    body: "At the end of a Hebrew commentary on Psalms, the printer drew attention to the possibility of making 300 copies together. He imagined how printing might help later generations preserve their faith. Read that closing note as a statement about the future from someone who worked with ink and type.",
    caution:
      "The figure comes from the printer’s own closing statement. It does not count surviving volumes, purchasers or members of a religious community.",
    related: "A Bible on vellum",
  },
  {
    date: "1487",
    world: 2,
    title: "A poem with two dates",
    place: "Herat and Isfahan",
    tradition: "Islam",
    work: "Farid al-Din Attar · Mantiq al-Tayr",
    image: 455250,
    url: met(455250),
    body: "The closing inscription of this copy of Attar’s Sufi poem dates its text to 892 AH, or 1487 CE. Look at the decorated opening and the chronology changes. Around 1600, artists working under Safavid patronage added illumination to a book whose main text was already over a century old.",
    caution:
      "The photograph shows the later decoration. The copying date belongs to this manuscript. Attar himself lived centuries earlier.",
    related: "Two languages on one page",
  },
  {
    date: "1492",
    world: 2,
    title: "An order to leave",
    place: "Granada, Iberian Peninsula",
    tradition: "Judaism",
    work: "Alhambra Decree · royal edict",
    url: "https://blogs.loc.gov/law/2013/03/alhambra-decree-521-years-later/",
    body: "Isabella of Castile and Ferdinand of Aragon ordered Jews expelled from their realms. Place this decree beside the hopes recorded by a Hebrew printer in Italy fifteen years earlier. One source imagines a future for readers. The other shows how royal power could uproot communities.",
    caution:
      "A decree tells us what rulers commanded. It cannot supply a reliable number of people who left, converted or settled elsewhere.",
    related: "A printer counts his readers",
  },
  {
    date: "1494",
    world: 3,
    title: "A merchant opens the ledger",
    place: "Venice",
    tradition: "Commerce",
    work: "Luca Pacioli · Summa de arithmetica",
    url: "https://guides.loc.gov/history-of-accounting/practice/early-history",
    body: "Luca Pacioli included bookkeeping in a printed work on mathematics. Imagine cloth passing from a warehouse to a buyer on credit. A merchant had to keep track of the goods that left and the money still owed. A printed manual made it possible to consult the same procedure in different workshops.",
    caution:
      "The cloth sale is an illustration. The publication date marks a printed account of techniques already in use.",
    related: "The price of a spice",
  },
  {
    date: "1497–99",
    world: 1,
    title: "The price of a spice",
    place: "East Africa and Calicut, India",
    tradition: "Commerce",
    work: "Journal of the first voyage of Vasco da Gama to India",
    url: "https://www.loc.gov/resource/gdcwdl.wdl_10068/?st=gallery",
    body: "At the end of this voyage account, the narrative gives way to working documents. The reader finds merchandise and prices, then words used in Calicut, today’s Kozhikode. A trading voyage depended on the ability to name goods and understand an offer as much as it depended on navigation.",
    caution:
      "The anonymous surviving copy dates to the first half of the sixteenth century. The dates above belong to the voyage. This account gives one perspective on ports with their own histories.",
    related: "A world drawn in a monastery",
  },
];
