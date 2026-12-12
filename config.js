/**
 * KONFIGURASI UNDANGAN DIGITAL PAWIWAHAN (ADAT BALI)
 * Edit file ini untuk mengganti seluruh data mempelai, acara, foto, rekening, dan musik.
 */
window.INVITATION_CONFIG = {
  // Nama panggilan mempelai
  couple: {
    groomShort: "Raka",
    brideShort: "Savitri",
    monogram: "R & S",
    dateDisplay: "21 . 03 . 2027",
    dateISO: "2027-03-21T09:00:00+08:00", // WITA (UTC+8)
    leftQuote:
      "Dalam heningnya doa dan restu semesta, dua langkah kini menyatu menuju satu dharma yang sama.",
  },

  // Profil lengkap mempelai
  groom: {
    nickname: "Raka",
    fullName: "I Putu Raka Mahendra, S.Kom.",
    childOrder: "Putra Pertama dari Pasangan",
    parents: "I Wayan Sudarma & Ni Made Aryani",
    origin: "Br. Tengah, Ubud, Gianyar",
    instagram: "https://instagram.com/",
    instagramHandle: "@rakamahendra",
    photo: "assets/images/groom.jpg",
  },

  bride: {
    nickname: "Savitri",
    fullName: "Ni Luh Savitri Dewi, S.E.",
    childOrder: "Putri Kedua dari Pasangan",
    parents: "I Nyoman Wijaya & Ni Ketut Sari",
    origin: "Br. Kaja, Sanur, Denpasar Selatan",
    instagram: "https://instagram.com/",
    instagramHandle: "@savitridewi",
    photo: "assets/images/bride.jpg",
  },

  // Kutipan suci Weda
  verse: {
    sanskrit:
      "Ihaiva stam mā vi yaustam, Viśvam āyur vyaśnutam. Krīḍantau putrair naptṛbhiḥ, Modamānau sve gṛhe.",
    translation:
      "Ya Tuhanku Yang Maha Pengasih, anugerahkanlah kepada pasangan pengantin ini kebahagiaan, tiada terpisahkan sepanjang hayat, bermain bersama putra-putri dan cucu, serta tinggal penuh sukacita di rumah yang bahagia.",
    source: "Rg Veda X.85.42",
  },

  // Rangkaian acara (Pawiwahan & Resepsi)
  events: [
    {
      title: "Upacara Pawiwahan",
      day: "21",
      month: "MAR",
      year: "2027",
      dayName: "Minggu",
      time: "09:00 – 12:00 WITA",
      startISO: "20270321T010000Z", // 09:00 WITA dalam UTC untuk file .ics
      endISO: "20270321T040000Z",
      venue: "Kediaman Mempelai Pria",
      address: "Jl. Raya Andong No. 48, Br. Tengah, Ubud, Kabupaten Gianyar, Bali",
      mapsUrl: "https://maps.google.com/?q=Ubud+Gianyar+Bali",
    },
    {
      title: "Resepsi Pernikahan",
      day: "21",
      month: "MAR",
      year: "2027",
      dayName: "Minggu",
      time: "16:00 WITA – Selesai",
      startISO: "20270321T080000Z", // 16:00 WITA dalam UTC untuk file .ics
      endISO: "20270321T130000Z",
      venue: "Bale Banjar Tengah, Ubud",
      address: "Jl. Raya Andong, Br. Tengah, Ubud, Kabupaten Gianyar, Bali",
      mapsUrl: "https://maps.google.com/?q=Ubud+Gianyar+Bali",
    },
  ],

  // Foto-foto (ganti dengan foto Anda di folder assets/images/)
  media: {
    leftPanel: "assets/images/left-hero.jpg",
    coverPreview: "assets/images/left-hero.jpg",
    heroSlides: [
      "assets/images/left-hero.jpg",
      "assets/images/hero-event.jpg",
      "assets/images/closing.jpg",
    ],
    eventBackdrop: "assets/images/hero-event.jpg",
    closingBackdrop: "assets/images/closing.jpg",
    gallery: [
      { src: "assets/images/left-hero.jpg", caption: "Kori Agung, Ubud" },
      { src: "assets/images/hero-event.jpg", caption: "Sore di Bale Bali" },
      { src: "assets/images/gallery-detail.jpg", caption: "Jemari & Songket Emas" },
      { src: "assets/images/groom.jpg", caption: "I Putu Raka Mahendra" },
      { src: "assets/images/bride.jpg", caption: "Ni Luh Savitri Dewi" },
      { src: "assets/images/closing.jpg", caption: "Senja Penuh Restu" },
    ],
  },

  // Musik latar:
  // Isi path MP3 Anda (contoh: "assets/audio/gamelan-rindik.mp3").
  // Jika dikosongkan (""), undangan otomatis memutar instrumen ambien bernuansa pentatonik Bali (Web Audio API).
  musicUrl: "",

  // Amplop Digital / Tanda Kasih
  gifts: [
    {
      bank: "BCA",
      accountNumber: "0401263461",
      accountHolder: "I Putu Raka Mahendra",
      theme: "gold",
    },
    {
      bank: "BANK BPD BALI",
      accountNumber: "0100202788912",
      accountHolder: "Ni Luh Savitri Dewi",
      theme: "dark",
    },
  ],
  giftAddress: {
    label: "Kirim Kado Fisik",
    recipient: "Raka & Savitri",
    address: "Jl. Raya Andong No. 48, Br. Tengah, Ubud, Gianyar, Bali 80571",
  },

  // RSVP & Ucapan:
  // Secara default tersimpan di localStorage browser.
  // Opsional: isi URL Google Apps Script / Supabase Edge Function jika ingin menyimpan ke database online.
  rsvpApiEndpoint: "",

  // Ucapan awal (contoh)
  initialWishes: [
    {
      id: "w-1",
      name: "Made Adi Pratama",
      attendance: "hadir",
      guests: 2,
      message:
        "Rahajeng nyanggra galah pawiwahan Raka & Savitri! Dumogi langgeng riwekasan, rahayu sareng keluarga.",
      createdAt: "2026-12-10T09:15:00+08:00",
      replies: [
        {
          id: "r-1",
          name: "Raka & Savitri",
          message: "Suksma bli Made, ditunggu kehadirannya di Ubud ya!",
          createdAt: "2026-12-10T11:30:00+08:00",
        },
      ],
    },
    {
      id: "w-2",
      name: "Putu Ayu Wulandari",
      attendance: "hadir",
      guests: 1,
      message:
        "Selamat menempuh hidup baru Savitri & Raka. Semoga selalu dilimpahi kebahagiaan dan keharmonisan.",
      createdAt: "2026-12-11T14:20:00+08:00",
      replies: [],
    },
    {
      id: "w-3",
      name: "Komang Surya",
      attendance: "tidak_hadir",
      guests: 0,
      message:
        "Mohon maaf belum bisa hadir langsung karena dinas di luar kota. Doa terbaik selalu untuk kalian berdua, Svaha!",
      createdAt: "2026-12-11T19:05:00+08:00",
      replies: [],
    },
  ],

  // Kisah Cinta (Tampil di Tipe 4 — Agung Maharaja)
  loveStory: [
    {
      year: "2022",
      title: "Pertemuan Pertama di Denpasar",
      text: "Berawal dari sebuah proyek kolaborasi desain budaya Bali, percakapan singkat berubah menjadi rasa nyaman yang terus tumbuh.",
    },
    {
      year: "2024",
      title: "Menyatukan Langkah",
      text: "Melewati berbagai cerita dan perjalanan bersama, kami belajar saling menguatkan serta memantapkan niat menuju masa depan.",
    },
    {
      year: "2026",
      title: "Memadik & Lamaran",
      text: "Dengan restu kedua keluarga besar di Ubud dan Sanur, kami mengikat janji suci untuk melangkah ke jenjang Pawiwahan.",
    },
  ],

  // Live Streaming & Dress Code (Tampil di Tipe 4 — Agung Maharaja)
  liveStream: {
    platform: "YouTube Live",
    time: "Minggu, 21 Maret 2027 · 09:00 WITA",
    note: "Bagi kerabat yang berhalangan hadir langsung, silakan menyaksikan rangkaian Upacara Pawiwahan secara daring.",
    url: "https://youtube.com/",
    dressCode: "Pakaian Adat Bali Madya / Busana Bernuansa Earth Tone & Emas",
  },

  // Footer credit
  footer: {
    brand: "Raka & Savitri",
    note: "Merupakan suatu kebahagiaan bagi kami apabila Bapak/Ibu/Saudara/i berkenan hadir dan memberikan doa restu.",
  },
};
