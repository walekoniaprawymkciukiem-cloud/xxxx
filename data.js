// Konfiguracja strony — edytuj tylko ten plik, żeby dopasować daty, teksty, zdjęcia i webhooka.
const CONFIG = {
  // Hasło na ekranie wejścia
  acceptedPasswords: ["andrzejki", "Andrzejki", "ANDRZEJKI"],
  passwordHint: "Podpowiedź: okazja, od której wszystko się zaczęło",

  // Data początku związku (YYYY-MM-DDTHH:MM:SS)
  relationshipStart: "2024-12-28T00:00:00",

  // Najbliższe ważne wydarzenie
  nextEventTitle: "Moja 18-stka 🎉",
  nextEventDate: "2027-01-06T00:00:00",

  // Discord Webhook URL
  discordWebhookUrl:
    "https://discord.com/api/webhooks/1578161104134082641/X3KYMq3Z7UxRrKF5FwR6ThjncI9PKP57atT4-mAKG_VAsIFOYGR0PklY_iW35BFureij",

  // Teksty powitań zależne od pory dnia
  greetings: {
    morning: "Dzień dobry śpiochu ☀️",
    afternoon: "Hej piękna, jak mija dzień? ✨",
    evening: "Dobry wieczór, tęskniłem 🌙",
    night: "Idź już spać, bo jutro będziesz ziewać 💤"
  },

  // Generator "Dlaczego Cię kocham" (35 powodów)
  compliments: [
    "Za to, jak się śmiejesz, kiedy próbujesz być poważna.",
    "Za każdą wspólną kawę rano, nawet jak oboje jeszcze nie kontaktujemy.",
    "Za to, że przy Tobie nawet zwykłe zakupy są spoko.",
    "Za Twój uśmiech, który od razu poprawia mi humor.",
    "Za to, jak zawsze marzniesz i kradniesz mi bluzy.",
    "Za wszystkie nasze głupie żarty, których nikt inny nie rozumie.",
    "Za to, że potrafisz słuchać jak nikt inny.",
    "Za to, jak wyglądasz rano z rozczochranymi włosami.",
    "Za Twoją cierpliwość do moich pomysłów.",
    "Za to, że przy Tobie czuję się jak w domu.",
    "Za każdy spontaniczny wypad bez planu.",
    "Za to, że zawsze dzielisz się ze mną jedzeniem (prawie zawsze).",
    "Za to, jak się cieszysz z małych rzeczy.",
    "Za wszystkie wspólne wieczory pod kocem.",
    "Za Twój głos, który uspokaja mnie po ciężkim dniu.",
    "Za to, że potrafisz mnie rozśmieszyć w sekundę.",
    "Za każde 'napisz jak dojdziesz do domu'.",
    "Za to, że przy Tobie nie muszę nikogo udawać.",
    "Za wszystkie wspólne piosenki śpiewane w aucie albo pokoju.",
    "Za to, jak patrzysz na mnie, kiedy myślę, że nie widzisz.",
    "Za każdą rozmowę do późna w nocy, po której ciężko wstać.",
    "Za to, że zawsze jesteś po mojej stronie.",
    "Za Twój styl i to, jak dobrze wyglądasz we wszystkim.",
    "Za to, że nawet cisza z Tobą jest komfortowa.",
    "Za wszystkie plany, które dopiero przed nami.",
    "Za to, że potrafisz wyczuć mój humor zanim cokolwiek powiem.",
    "Za każdą wspólną drzemkę w ciągu dnia.",
    "Za to, że robisz zwykłe dni wyjątkowymi.",
    "Za Twoją energię, którą zarażasz.",
    "Za to, że pamiętasz o rzeczach, o których sam zapominam.",
    "Za każde przytulenie, które naprawia wszystko.",
    "Za to, że jesteś najlepszą częścią mojego dnia.",
    "Za to, jak uroczo się złościsz o głupoty.",
    "Za to, że od tamtych andrzejek wszystko ma więcej sensu.",
    "Po prostu za to, że jesteś."
  ],

  // 5 unikalnych kuponów do odebrania (powiadomienie leci na Discorda)
  coupons: [
    {
      id: "massage",
      title: "Masaż pleców",
      desc: "30 minut pełnego relaksu bez żadnego marudzenia.",
      icon: "💆‍♀️"
    },
    {
      id: "breakfast",
      title: "Śniadanie do łóżka",
      desc: "Coś pysznego i ciepłego prosto pod kołdrę.",
      icon: "🥐"
    },
    {
      id: "dinner",
      title: "Kolacja, którą wybierasz",
      desc: "Ty decydujesz co i gdzie jemy, ja ogarniam resztę.",
      icon: "🍝"
    },
    {
      id: "spontaneous",
      title: "Spontaniczny wypad",
      desc: "Wychodzimy albo jedziemy gdziekolwiek chcesz, bez planu.",
      icon: "🚗"
    },
    {
      id: "yesday",
      title: "Dzień bez marudzenia",
      desc: "Robimy dokładnie to, na co masz ochotę przez cały dzień.",
      icon: "✨"
    }
  ],

  // Zdrapka — ukryta niespodzianka
  scratchSurprise: {
    badge: "ODKRYTO NIESPODZIANKĘ",
    title: "Voucher na dowolny film + przekąski 🍿",
    text: "Ty wybierasz tytuł, ja ogarniam resztę. Zero narzekania!"
  },

  // Nasze statystyki (Spotify Wrapped vibe)
  stats: [
    { value: "200+", label: "Obejrzanych filmów", note: "I nadal jest co nadrabiać" },
    { value: "1000+", label: "Godzin przegadanych", note: "Głównie o niczym i o wszystkim" },
    { value: "99%", label: "Zabranych bluz", note: "Moja szafa już jest Twoja" },
    { value: "∞", label: "Wspólnych żartów", note: "Nikt inny by ich nie zrozumiał" }
  ],

  // Karty do gry Memory — wasze zdjęcia z folderu zdj/
  memoryCards: [
    { type: "image", value: "zdj/myobojememory.jfif", label: "My oboje" },
    { type: "image", value: "zdj/twarzkacpermemory.jfif", label: "Kacper" },
    { type: "image", value: "zdj/twarzkacpermemory2.jfif", label: "Kacper 2" },
    { type: "image", value: "zdj/twarzuziamemory.jfif", label: "Zuzia" },
    { type: "image", value: "zdj/twarzzuziamemory.jfif", label: "Zuzia 2" },
    { type: "image", value: "zdj/cialojamemory.jfif", label: "Razem" }
  ],

  // Wspólna Bucket List
  bucketList: [
    "Obejrzeć razem zachód słońca na plaży",
    "Zrobić spontaniczny wyjazd bez planu",
    "Ugotować coś od zera razem (i nic nie spalić)",
    "Nocny maraton filmowy pod kocem",
    "Zrobić sobie wspólną sesję zdjęciową",
    "Pojechać razem w góry na weekend"
  ]
};
