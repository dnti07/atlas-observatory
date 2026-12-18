export const worlds = [
  {
    name: "Earth",
    title: "The measure of Earth",
    intro:
      "A shadow, a measured road and a little geometry once supplied a planetary dimension. Orbiting cameras now revisit the same fields for decades.",
    metric: 4,
    story: 4,
  },
  {
    name: "Infrastructure",
    title: "Across the wire",
    intro:
      "A message crosses water, borders and machines. Behind each crossing lies an agreement about how to carry it and how to read it.",
    metric: 0,
    story: 0,
  },
  {
    name: "Humanity",
    title: "The length of a life",
    intro:
      "A vaccine works at the scale of one body. Following a disease to its last case takes the work of many communities, often across generations.",
    metric: 2,
    story: 2,
  },
  {
    name: "Intelligence",
    title: "From zero to silicon",
    intro:
      "An idea can travel a thousand years before it finds a machine. Follow written rules for numbers into the circuits that execute instructions.",
    metric: 3,
    story: 3,
  },
  {
    name: "Discovery",
    title: "A longer gaze",
    intro:
      "From a moving boat to an orbiting mirror, the place we look from changes what we can see. Some of the oldest light reaches us outside the visible spectrum.",
    metric: 3,
    story: 3,
  },
];
const math = "https://mathshistory.st-andrews.ac.uk/Biographies/";
const chm = "https://www.computerhistory.org/";
const nasa = "https://science.nasa.gov/";
const who = "https://www.who.int/";
const smallpox = who + "emergencies/situations/smallpox";
const web = "https://home.cern/science/computing/the-birth-of-the-web";
const net =
  "https://www.internetsociety.org/internet/history-internet/brief-history-internet-related-networks/";
export type Entry = [
  date: string,
  world: number,
  title: string,
  body: string,
  url: string,
  related: string,
];
export const events: Entry[] = [
  [
    "3rd c. BCE",
    0,
    "A shadow in Alexandria",
    "At noon in Alexandria, the Sun cast a shadow. Farther south at Syene it stood almost overhead at the solstice. Eratosthenes used the angular difference and the distance between the cities to estimate the size of Earth. The surviving account leaves the exact length of his unit uncertain.",
    math + "Eratosthenes/",
    "A moving sky",
  ],
  [
    "499",
    4,
    "A moving sky",
    "In India, in the Āryabhaṭīya, Aryabhata compared the apparent motion of the stars to the way a riverbank seems to slip backwards from a moving boat. The analogy lets a reader picture the rotation of Earth from a seat on its surface.",
    "https://www.isical.ac.in/~statmath/amartya/aryabhata1.pdf",
    "Earthrise",
  ],
  [
    "628",
    3,
    "Rules for zero",
    "Brahmagupta described arithmetic with positive quantities, debts and zero. His rules for dividing by zero differ from modern mathematics. Even a familiar symbol has a history of unsettled questions.",
    math + "Brahmagupta/",
    "An arithmetic travels",
  ],
  [
    "9th c.",
    3,
    "An arithmetic travels",
    "In Baghdad, al-Khwarizmi wrote about calculation with Hindu numerals. A later Latin rendering of his name helped give us the word algorithm. A method on paper could travel further than its author.",
    math + "Al-Khwarizmi/",
    "An engine on paper",
  ],
  [
    "1610",
    4,
    "Four lights by Jupiter",
    "Galileo observed points of light changing position beside Jupiter. Their motion showed that another planet could have moons. A small telescope had made a new centre of orbital motion visible.",
    nasa + "jupiter/jupiter-moons/",
    "A mirror above the air",
  ],
  [
    "1796",
    2,
    "A clue from cowpox",
    "Edward Jenner demonstrated protection against smallpox using material from cowpox. This is one episode in a much longer history of attempts to prevent smallpox. Nearly two centuries separated it from the declaration of eradication.",
    smallpox,
    "The last natural case",
  ],
  [
    "1843",
    3,
    "An engine on paper",
    "Ada Lovelace published notes on Charles Babbage’s proposed Analytical Engine. She considered how a machine might manipulate symbols representing music. Her notes give us a way to distinguish the physical engine from the instructions given to it.",
    chm + "babbage/adalovelace/",
    "A processor on a chip",
  ],
  [
    "1865",
    1,
    "A telegram crosses a border",
    "Delegates from twenty states met in Paris to agree on international telegraph rules. A line of wire could cross a frontier. Sending a message all the way through also required common operating arrangements.",
    "https://www.itu.int/160/our-history/1865-1890s/",
    "A common language",
  ],
  [
    "1947",
    3,
    "A signal grows",
    "At Bell Labs, John Bardeen and Walter Brattain demonstrated the point-contact transistor. A small electrical signal could control a larger one in a solid material. Early devices still had to be assembled one at a time.",
    chm + "siliconengine/invention-of-the-point-contact-transistor/",
    "A circuit in one piece",
  ],
  [
    "1948",
    2,
    "Health across borders",
    "The constitution of the World Health Organization came into force on 7 April. International coordination would become central to tracking where infections still circulated and comparing reports across borders.",
    who + "about/history/",
    "A programme for children",
  ],
  [
    "1957",
    4,
    "A radio signal from orbit",
    "Sputnik 1 carried a radio transmitter around Earth. A satellite could now be heard passing overhead. Before long, instruments in orbit would also look down at the changing weather.",
    "https://www.nasa.gov/history/dawn-of-the-space-age/",
    "Clouds from above",
  ],
  [
    "1958",
    3,
    "A circuit in one piece",
    "Jack Kilby demonstrated a working circuit with its components formed in one piece of semiconductor. The prototype still used fine wires. The problem of connecting components would become as important as making them.",
    chm + "siliconengine/all-semiconductor-solid-circuit-is-demonstrated/",
    "A processor on a chip",
  ],
  [
    "1960",
    0,
    "Clouds from above",
    "TIROS-1 transmitted pictures of cloud cover from orbit. A forecaster could see weather systems stretching over oceans where observations from the surface were sparse.",
    nasa +
      "earth/earth-observatory/50th-anniversary-of-the-tiros-satellite-43401/",
    "A repeating portrait",
  ],
  [
    "1968",
    0,
    "Earthrise",
    "From lunar orbit, the Apollo 8 crew saw Earth appear above the Moon’s horizon. The photograph frames a familiar world as a distant object. Scientific mapping would need a different kind of picture, repeated under comparable conditions.",
    nasa + "earth/earth-observatory/earthrise-reimagined-87233/",
    "A repeating portrait",
  ],
  [
    "1969",
    4,
    "Footprints on the Moon",
    "Apollo 11 landed in the Sea of Tranquility on 20 July. Neil Armstrong and Buzz Aldrin collected samples while Michael Collins remained in lunar orbit. Pieces of a distant surface could now be examined in laboratories on Earth.",
    "https://www.nasa.gov/missions/apollo/apollo-11/apollo-11-mission-overview/",
    "Earthrise",
  ],
  [
    "1969",
    1,
    "A network of four sites",
    "By the end of the year, four sites were connected on ARPANET. A central engineering question remained. How could independently designed networks exchange traffic without rebuilding each one?",
    net,
    "A common language",
  ],
  [
    "1971",
    3,
    "A processor on a chip",
    "The Intel 4004 put the central processing functions of a computer on one chip. Its four-bit arithmetic is a useful scale for a first experiment. Four binary positions can represent sixteen distinct unsigned values.",
    chm +
      "siliconengine/microprocessor-integrates-cpu-function-onto-a-single-chip/",
    "A web of documents",
  ],
  [
    "1972",
    0,
    "A repeating portrait",
    "The first Landsat mission began a long record of land surfaces. An image can locate a river. A sequence can reveal a channel migrating across its floodplain. Sensor changes and seasonal differences complicate comparisons.",
    nasa + "mission/landsat/",
    "An archive opens",
  ],
  [
    "1974",
    2,
    "A programme for children",
    "WHO launched the Expanded Programme on Immunization. Routine delivery put a practical question at the centre of public health. Could a child be reached on schedule, wherever the family lived?",
    who +
      "teams/immunization-vaccines-and-biologicals/essential-programme-on-immunization",
    "A regional milestone",
  ],
  [
    "1977",
    2,
    "The last natural case",
    "The last known naturally occurring smallpox case was recorded in Somalia. A last report and proof of eradication are different milestones. Continued surveillance was needed to build confidence that transmission had ended.",
    smallpox,
    "A declaration",
  ],
  [
    "1980",
    2,
    "A declaration",
    "The World Health Assembly declared smallpox eradicated. A declining curve can suggest progress. Certifying the absence of transmission takes evidence from places where a case might otherwise go unseen.",
    smallpox,
    "A regional milestone",
  ],
  [
    "1983",
    1,
    "A common language",
    "ARPANET switched to TCP/IP. IP provides addressing and delivery across networks. TCP can put arriving pieces back in order and request missing data. These functions let applications work across very different links.",
    "https://www.internetsociety.org/news/press-releases/2013/new-years-day-marks-30th-anniversary-of-major-milestone-for-global-internet/",
    "A web of documents",
  ],
  [
    "1989",
    1,
    "A web of documents",
    "Tim Berners-Lee proposed a way to link information at CERN. The Web gave a reader a way to move between documents on different computers using a network already able to carry their data.",
    web,
    "The Web opens",
  ],
  [
    "1990",
    4,
    "A mirror above the air",
    "Hubble launched aboard Discovery. Above much of the atmosphere it escaped an important source of image blur, yet its own mirror had a flaw. A servicing mission in 1993 installed corrective optics.",
    nasa + "missions/hubble/historical-milestones-of-the-hubble-project/",
    "An infrared window",
  ],
  [
    "1993",
    1,
    "The Web opens",
    "CERN put its World Wide Web software into the public domain on 30 April. Anyone could use it freely. Follow the internet-use series to see how long it took for access to become widespread.",
    web,
    "An archive opens",
  ],
  [
    "2008",
    0,
    "An archive opens",
    "The US Geological Survey adopted free access to Landsat imagery. Researchers could assemble long sequences of observations without paying for each scene. The value of the archive grew with the number of questions people could ask of it.",
    nasa + "mission/landsat/",
    "Another pass",
  ],
  [
    "2020",
    2,
    "A regional milestone",
    "The WHO African Region was certified free of wild poliovirus. The word wild matters. Other forms of poliovirus remained a concern, and this was a regional certification.",
    "https://www.afro.who.int/news/africa-eradicates-wild-poliovirus",
    "A declaration",
  ],
  [
    "2021",
    0,
    "Another pass",
    "Landsat 9 launched in September. Continuing a record across generations of spacecraft requires careful calibration. A change in brightness may come from the land, the season or the instrument.",
    nasa + "blogs/landsat/2021/09/27/landsat-9-launches/",
    "A shadow in Alexandria",
  ],
  [
    "2021",
    4,
    "An infrared window",
    "Webb launched on 25 December. As space expands, light travelling from distant galaxies stretches to longer wavelengths. Measuring infrared light lets astronomers examine early galaxies whose ultraviolet light has shifted into that range.",
    nasa + "mission/webb/launch/",
    "Four lights by Jupiter",
  ],
];

// Existing bookmarks use the original array offsets. Keep them stable even
// when an earlier period is inserted in the reader's chronological sequence.
import { folios } from "./folios";
export const firstFolio = events.length;
events.push(
  ...folios.map<Entry>((f) => [
    f.date,
    f.world,
    f.title,
    f.body,
    f.url,
    f.related,
  ]),
);
const old = Array.from({ length: firstFolio }, (_, i) => i);
export const chronology = [
  ...old.slice(0, 4),
  ...folios.map((_, i) => firstFolio + i),
  ...old.slice(4),
];
