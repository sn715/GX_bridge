// The demo's sample world: people, upcoming shows, other people's posts and the returning user's diary.
// The Figma frames disagree with each other on some of these details (dates, venues, setlists), so this file picks one
// version and every screen reads from it.

export type Visibility = "private" | "friends" | "public";

// How the sentence entry reads each visibility: "seen by only me."
export const SEEN_BY: Record<Visibility, string> = { private: "only me", friends: "friends", public: "everyone" };

// A photo is either one of the bundled images or a crop of the sample camera roll (see lib/camera-roll.ts).
export type PhotoSource = { image: number } | { roll: number } | { uri: string };

export type Media = {
  id: string;
  photo: PhotoSource;
  kind: "photo" | "video";
  seconds?: number; // length of the kept clip
  song?: string | null; // "what song is this?" label, videos only
};

export type Setlist = { main: string[]; encore: string[]; fetched: string };

export type Entry = {
  id: string;
  artist: string;
  venue: string;
  city: string;
  date: string; // YYYY-MM-DD
  rating: number; // 0 = not rated yet
  note: string;
  voiceMemo: number | null; // seconds
  visibility: Visibility;
  media: Media[];
  favorite: boolean;
  setlist: Setlist | null;
};

export type Person = {
  id: string;
  name: string;
  handle: string;
  bio: string;
  shared: string; // what you have in common, shown under their name in lists
  friend: boolean;
  mutualFriends: number;
};

export type Show = {
  id: string;
  artist: string;
  venue: string;
  city: string;
  date: string; // YYYY-MM-DD
  time: string;
  distance: string;
  friendsGoing: string[]; // person ids
  tour?: string;
};

export type Post = {
  id: string;
  personId: string;
  ago: string;
  artist: string;
  venue: string;
  date: string;
  rating: number;
  note: string;
  photo: PhotoSource;
};

export const IMAGES = {
  ryan: require("../assets/images/thumb-ryan.png"),
  ryanHero: require("../assets/images/hero-ryan-1.png"),
  ryanHero2: require("../assets/images/hero-ryan-2.png"),
  kali: require("../assets/images/thumb-kali.png"),
  carti: require("../assets/images/thumb-carti.png"),
  sabrina: require("../assets/images/thumb-sabrina.png"),
  djo: require("../assets/images/thumb-djo.png"),
  lorde: require("../assets/images/thumb-lorde.png"),
  tate: require("../assets/images/thumb-tate.png"),
  stage: require("../assets/images/collage-stage.png"),
};

// The demo's "today". Shows after this date are upcoming.
export const TODAY = "2026-11-24";

const image = (key: keyof typeof IMAGES): PhotoSource => ({ image: IMAGES[key] });

export const PEOPLE: Person[] = [
  { id: "maya", name: "Maya Reyes", handle: "mayareyes", bio: "bay area, now la. will drive for a good opener.", shared: "6 shows together", friend: true, mutualFriends: 6 },
  { id: "ava", name: "Ava Kim", handle: "avakim", bio: "front left, always.", shared: "also saw Kali Uchis", friend: true, mutualFriends: 4 },
  { id: "jordan", name: "Jordan Lee", handle: "jordanl", bio: "mostly openers.", shared: "3 shows together", friend: true, mutualFriends: 9 },
  { id: "priya", name: "Priya Shah", handle: "priyas", bio: "here for the encore.", shared: "also saw Djo", friend: true, mutualFriends: 2 },
  { id: "marcus", name: "Marcus Bell", handle: "marcusb", bio: "", shared: "1 show together", friend: true, mutualFriends: 1 },
  { id: "noor", name: "Noor Haddad", handle: "noorh", bio: "", shared: "on bridge since oct", friend: true, mutualFriends: 3 },
  { id: "sam", name: "Sam Ortiz", handle: "samortiz", bio: "silver lake. small rooms only.", shared: "also saw Ryan Beatty", friend: false, mutualFriends: 2 },
  { id: "lena", name: "Lena Park", handle: "lenapark", bio: "", shared: "2 mutual friends", friend: false, mutualFriends: 2 },
  { id: "theo", name: "Theo Grant", handle: "theogrant", bio: "echo park. here for the openers.", shared: "also saw Djo", friend: false, mutualFriends: 1 },
];

// People who added you first. They show in 11.1 notifications and the friends page's requests tab.
export const REQUESTS = ["lena", "theo"];

export const personById = (id: string) => PEOPLE.find((person) => person.id === id);

export const SHOWS: Show[] = [
  { id: "djo-fonda", artist: "Djo", venue: "the fonda theatre", city: "los angeles", date: "2026-11-26", time: "8:00 pm", distance: "4.1 mi", friendsGoing: ["maya", "ava"], tour: "the crux tour" },
  { id: "clairo-wiltern", artist: "Clairo", venue: "the wiltern", city: "los angeles", date: "2026-11-28", time: "8:00 pm", distance: "6.8 mi", friendsGoing: ["jordan"] },
  { id: "doechii-forum", artist: "Doechii", venue: "kia forum", city: "inglewood", date: "2026-11-30", time: "7:30 pm", distance: "11.2 mi", friendsGoing: [] },
  { id: "phoebe-palladium", artist: "Phoebe Bridgers", venue: "hollywood palladium", city: "los angeles", date: "2026-12-04", time: "8:00 pm", distance: "5.0 mi", friendsGoing: ["ava"] },
  { id: "laufey-bowl", artist: "Laufey", venue: "hollywood bowl", city: "los angeles", date: "2026-12-12", time: "7:00 pm", distance: "7.3 mi", friendsGoing: [] },
  { id: "ryan-palladium", artist: "Ryan Beatty", venue: "hollywood palladium", city: "los angeles", date: "2027-02-13", time: "8:00 pm", distance: "5.0 mi", friendsGoing: ["maya", "ava"], tour: "arms over armor tour" },
  { id: "ryan-observatory", artist: "Ryan Beatty", venue: "the observatory", city: "santa ana", date: "2027-02-16", time: "8:00 pm", distance: "98 mi", friendsGoing: [], tour: "arms over armor tour" },
  { id: "clairo-wiltern-2", artist: "Clairo", venue: "the wiltern", city: "los angeles", date: "2027-02-13", time: "8:00 pm", distance: "6.8 mi", friendsGoing: [] },
  { id: "doechii-forum-2", artist: "Doechii", venue: "kia forum", city: "inglewood", date: "2027-02-13", time: "7:30 pm", distance: "11.2 mi", friendsGoing: [] },
  { id: "laufey-observatory", artist: "Laufey", venue: "the observatory", city: "santa ana", date: "2027-02-13", time: "8:00 pm", distance: "98 mi", friendsGoing: [] },
  { id: "phoebe-greek", artist: "Phoebe Bridgers", venue: "the greek theater", city: "los angeles", date: "2027-05-08", time: "7:30 pm", distance: "3.4 mi", friendsGoing: [] },
  { id: "djo-greek", artist: "Djo", venue: "the greek theater", city: "los angeles", date: "2027-06-11", time: "7:30 pm", distance: "3.4 mi", friendsGoing: ["maya", "ava"] },
];

export const showById = (id: string) => SHOWS.find((show) => show.id === id);

// Past shows the search in "log a show" can find. Their ids double as the show page for a past night.
export type PastShow = { id: string; artist: string; venue: string; city: string; date: string; tour?: string; friendsThere: string[]; publicEntries: number };

export const PAST_SHOWS: PastShow[] = [
  { id: "ryan-greek", artist: "Ryan Beatty", venue: "the greek theater", city: "los angeles", date: "2026-09-28", tour: "arms over armor tour", friendsThere: ["maya", "jordan", "ava"], publicEntries: 23 },
  { id: "ryan-fonda-2026", artist: "Ryan Beatty", venue: "the fonda theatre", city: "los angeles", date: "2026-03-14", friendsThere: [], publicEntries: 8 },
  { id: "kali-intuit", artist: "Kali Uchis", venue: "intuit dome", city: "inglewood", date: "2026-09-01", friendsThere: ["maya", "ava"], publicEntries: 41 },
  { id: "carti-crypto", artist: "Playboi Carti", venue: "crypto.com arena", city: "los angeles", date: "2026-08-14", friendsThere: [], publicEntries: 57 },
  { id: "sabrina-crypto", artist: "Sabrina Carpenter", venue: "crypto.com arena", city: "los angeles", date: "2026-08-02", friendsThere: ["priya"], publicEntries: 64 },
  { id: "djo-greek-2026", artist: "Djo", venue: "the greek theater", city: "los angeles", date: "2026-07-20", friendsThere: ["priya"], publicEntries: 12 },
];

// What the "recently near you" row in the log-a-show sheet offers: the most recent show near you that isn't logged yet.
export const RECENTLY_NEAR = { artist: "Ryan Beatty", venue: "the greek theater", city: "los angeles", date: "2026-09-28" };

export const SETLISTS: Record<string, Setlist> = {
  "Ryan Beatty": {
    main: ["calf", "bruised", "andromeda", "little faith", "ribbons", "hey man"],
    encore: ["dream", "coast"],
    fetched: "29 sep",
  },
  "Kali Uchis": {
    main: ["sunshine & rain", "fue mejor", "telepatía", "after the storm", "moonlight", "dead to me"],
    encore: ["muñekita"],
    fetched: "2 sep",
  },
};

export const POSTS: Post[] = [
  { id: "post-maya-kali", personId: "maya", ago: "2d", artist: "Kali Uchis", venue: "intuit dome", date: "2026-09-01", rating: 4, note: "she opened with the new one. the floor knew every word.", photo: image("kali") },
  { id: "post-jordan-djo", personId: "jordan", ago: "5d", artist: "Djo", venue: "the greek theater", date: "2026-07-20", rating: 5, note: "smaller crowd than expected. better for it.", photo: image("djo") },
  { id: "post-maya-ryan", personId: "maya", ago: "5w", artist: "Ryan Beatty", venue: "the greek theater", date: "2026-09-28", rating: 4, note: "he played ribbons twice. nobody complained.", photo: image("ryanHero") },
  { id: "post-ava-sabrina", personId: "ava", ago: "8w", artist: "Sabrina Carpenter", venue: "crypto.com arena", date: "2026-08-02", rating: 5, note: "the whole arena did the dance.", photo: image("sabrina") },
];

const media = (id: string, photo: PhotoSource, kind: Media["kind"] = "photo", seconds?: number, song?: string): Media => ({
  id,
  photo,
  kind,
  seconds,
  song: song ?? null,
});

const entry = (fields: Partial<Entry> & Pick<Entry, "id" | "artist" | "venue" | "city" | "date">): Entry => ({
  rating: 0,
  note: "",
  voiceMemo: null,
  visibility: "private",
  media: [],
  favorite: false,
  setlist: null,
  ...fields,
});

export const SAMPLE_ENTRIES: Entry[] = [
  entry({
    id: "ryan-beatty",
    artist: "Ryan Beatty",
    venue: "the greek theater",
    city: "los angeles",
    date: "2026-09-28",
    rating: 4,
    note: "it rained the whole set and nobody left. he played the new one twice because the first take fell apart.",
    media: [
      media("ryan-1", image("ryanHero"), "video", 34, "bruised"),
      media("ryan-2", image("ryan")),
      media("ryan-3", image("ryanHero2"), "video", 15),
      media("ryan-4", image("stage")),
    ],
    favorite: true,
    setlist: SETLISTS["Ryan Beatty"],
  }),
  entry({
    id: "kali-uchis",
    artist: "Kali Uchis",
    venue: "intuit dome",
    city: "inglewood",
    date: "2026-09-01",
    rating: 4,
    note: "she opened with the new one. the floor knew every word.",
    visibility: "friends",
    media: [media("kali-1", image("kali")), media("kali-2", { roll: 1 }, "video", 17)],
    favorite: true,
    setlist: SETLISTS["Kali Uchis"],
  }),
  entry({ id: "playboi-carti", artist: "Playboi Carti", venue: "crypto.com arena", city: "los angeles", date: "2026-08-14", rating: 3, note: "loud. very loud.", media: [media("carti-1", image("carti"))] }),
  entry({ id: "sabrina-carpenter", artist: "Sabrina Carpenter", venue: "crypto.com arena", city: "los angeles", date: "2026-08-02", rating: 4, note: "", visibility: "public", media: [media("sabrina-1", image("sabrina"))] }),
  entry({
    id: "djo",
    artist: "Djo",
    venue: "the greek theater",
    city: "los angeles",
    date: "2026-07-20",
    rating: 4,
    note: "smaller crowd than expected. better for it.",
    media: [media("djo-1", image("djo"))],
    favorite: true,
  }),
  entry({ id: "lorde", artist: "Lorde", venue: "kia forum", city: "inglewood", date: "2026-07-01", rating: 5, media: [media("lorde-1", image("lorde"))] }),
  entry({ id: "tate-mcrae", artist: "Tate McRae", venue: "kia forum", city: "inglewood", date: "2026-06-19", rating: 3, media: [media("tate-1", image("tate"))] }),
  // The sparse entry (entry 02): no photos yet.
  entry({ id: "laufey", artist: "Laufey", venue: "the greek theater", city: "los angeles", date: "2025-08-09", rating: 3, note: "went on my own. stood at the back the whole time and did not mind it." }),
  entry({ id: "ryan-wiltern", artist: "Ryan Beatty", venue: "the wiltern", city: "los angeles", date: "2024-10-12", rating: 4, media: [media("ryan-w-1", { roll: 4 })] }),
  entry({ id: "ryan-fonda", artist: "Ryan Beatty", venue: "the fonda theatre", city: "los angeles", date: "2024-05-03", rating: 5, media: [media("ryan-f-1", { roll: 7 })] }),
  entry({ id: "ryan-novo", artist: "Ryan Beatty", venue: "the novo", city: "los angeles", date: "2023-03-10", rating: 4, media: [media("ryan-n-1", { roll: 10 })] }),
];

// The camera roll the media picker shows: the 12 photos from the sample camera-roll screenshot, half of them videos.
export const CAMERA_ROLL: Media[] = [24, 0, 38, 0, 37, 5, 15, 0, 9, 22, 0, 34].map((seconds, index) =>
  media(`roll-${index}`, { roll: index }, seconds ? "video" : "photo", seconds || undefined),
);

// Artists the search and the add-the-show form can suggest.
export const ARTISTS = ["Ryan Beatty", "Kali Uchis", "Playboi Carti", "Sabrina Carpenter", "Djo", "Lorde", "Tate McRae", "Phoebe Bridgers", "SZA", "Laufey", "Clairo", "Doechii", "Rian B"];

export const VENUES = [
  { name: "the greek theater", city: "los angeles", distance: "3.4 mi" },
  { name: "the wiltern", city: "los angeles", distance: "6.8 mi" },
  { name: "the fonda theatre", city: "los angeles", distance: "4.1 mi" },
  { name: "hollywood palladium", city: "los angeles", distance: "5.0 mi" },
  { name: "kia forum", city: "inglewood", distance: "11.2 mi" },
  { name: "intuit dome", city: "inglewood", distance: "10.6 mi" },
  { name: "crypto.com arena", city: "los angeles", distance: "6.1 mi" },
  { name: "the novo", city: "los angeles", distance: "6.0 mi" },
  { name: "the observatory", city: "santa ana", distance: "98 mi" },
];
