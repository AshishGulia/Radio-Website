export type RadioRegion = 'All' | 'Asia' | 'Europe' | 'Americas' | 'Africa & ME';

export interface StationSoundProfile {
  bpm: number;
  chords: number[][];
  arpScale: number[];
  waveform: OscillatorType;
  filterCutoff: number;
  grooveStyle: 'ambient' | 'dub' | 'bossa' | 'jazz';
}

export interface RadioStation {
  id: string;
  frequency: string;
  freqNumeric: number;
  name: string;
  city: string;
  country: string;
  region: Exclude<RadioRegion, 'All'>;
  lat: number;
  lng: number;
  coordLabel: string;
  showTitle: string;
  host: string;
  genre: string;
  bitrate: string;
  schedule: string;
  description: string;
  image: string;
  imageAlt: string;
  fallbackGradient: string;
  sound: StationSoundProfile;
}

export const HERO_STUDIO_IMAGE =
  '/src/assets/images/radio_hero_studio_1795710073082.jpg';

export const RADIO_STATIONS: RadioStation[] = [
  {
    id: 'tokyo-shibuya',
    frequency: '98.4 MHz',
    freqNumeric: 98.4,
    name: 'Shibuya Midnight FM',
    city: 'Tokyo',
    country: 'Japan',
    region: 'Asia',
    lat: 35.6762,
    lng: 139.6503,
    coordLabel: '35.68° N, 139.65° E',
    showTitle: 'Rain-Slicked Cassette Sessions',
    host: 'Kenji Takahashi',
    genre: 'City Pop & Ambient Synth',
    bitrate: '320 kbps AAC',
    schedule: '23:00 – 02:00 JST',
    description:
      'Late-night vinyl cuts, warm analog Rhodes progressions, and deep Shibuya listening-bar selections.',
    image: '/src/assets/images/station_tokyo_night_1795710073901.jpg',
    imageAlt: 'Intimate Tokyo listening bar and FM radio booth with glowing tube amplifier and vinyl shelves',
    fallbackGradient: 'from-amber-950 via-slate-900 to-indigo-950',
    sound: {
      bpm: 88,
      chords: [
        [261.63, 329.63, 392.0, 493.88],
        [220.0, 261.63, 329.63, 392.0],
        [174.61, 220.0, 261.63, 329.63],
        [196.0, 246.94, 293.66, 349.23],
      ],
      arpScale: [523.25, 587.33, 659.25, 783.99, 987.77],
      waveform: 'triangle',
      filterCutoff: 1150,
      grooveStyle: 'ambient',
    },
  },
  {
    id: 'london-hackney',
    frequency: '104.2 MHz',
    freqNumeric: 104.2,
    name: 'Hackney Wick Radio',
    city: 'London',
    country: 'United Kingdom',
    region: 'Europe',
    lat: 51.5432,
    lng: -0.0235,
    coordLabel: '51.54° N, 0.02° W',
    showTitle: 'East End Dubplates & Breakbeat',
    host: 'Maya Alverez',
    genre: 'UK Dub & Broken Beat',
    bitrate: '320 kbps AAC',
    schedule: '20:00 – 23:00 GMT',
    description:
      'Independent East London studio broadcast spinning sub-heavy dub echoes, soulful broken beat, and acetate dubplates.',
    image: '/src/assets/images/station_london_session_1795710074320.jpg',
    imageAlt: 'London independent radio studio desk with silver microphone, vinyl crate, and warm tungsten lamp',
    fallbackGradient: 'from-emerald-950 via-slate-900 to-blue-950',
    sound: {
      bpm: 118,
      chords: [
        [146.83, 174.61, 220.0, 261.63],
        [130.81, 155.56, 196.0, 233.08],
        [116.54, 146.83, 174.61, 207.65],
        [130.81, 155.56, 196.0, 246.94],
      ],
      arpScale: [293.66, 349.23, 392.0, 440.0, 523.25],
      waveform: 'sawtooth',
      filterCutoff: 780,
      grooveStyle: 'dub',
    },
  },
  {
    id: 'mumbai-marine',
    frequency: '91.1 MHz',
    freqNumeric: 91.1,
    name: 'Marine Drive Dusk',
    city: 'Mumbai',
    country: 'India',
    region: 'Asia',
    lat: 19.076,
    lng: 72.8777,
    coordLabel: '19.08° N, 72.88° E',
    showTitle: 'Arabian Sea Twilight Modular',
    host: 'Arjun Deshmukh',
    genre: 'Indo-Electronic & Synth',
    bitrate: '320 kbps AAC',
    schedule: '18:30 – 21:30 IST',
    description:
      'Coastal rooftop broadcasts blending modal synth textures, acoustic percussion, and dusk-hour Mumbai grooves.',
    image: '/src/assets/images/station_mumbai_dusk_1795710074747.jpg',
    imageAlt: 'Mumbai sea-facing rooftop music studio at magenta and gold twilight with analog synthesizer and turntable',
    fallbackGradient: 'from-rose-950 via-slate-900 to-amber-950',
    sound: {
      bpm: 96,
      chords: [
        [164.81, 220.0, 246.94, 329.63],
        [146.83, 196.0, 220.0, 293.66],
        [130.81, 164.81, 196.0, 246.94],
        [146.83, 185.0, 220.0, 277.18],
      ],
      arpScale: [329.63, 369.99, 440.0, 493.88, 659.25],
      waveform: 'triangle',
      filterCutoff: 1320,
      grooveStyle: 'ambient',
    },
  },
  {
    id: 'rio-teresa',
    frequency: '101.6 MHz',
    freqNumeric: 101.6,
    name: 'Santa Teresa Sound',
    city: 'Rio de Janeiro',
    country: 'Brazil',
    region: 'Americas',
    lat: -22.9068,
    lng: -43.1729,
    coordLabel: '22.91° S, 43.17° W',
    showTitle: 'Hilltop Bossa & Analog Soul',
    host: 'Camila Ferreira',
    genre: 'MPB, Bossa & Boogie',
    bitrate: '320 kbps AAC',
    schedule: '17:00 – 20:00 BRT',
    description:
      'Sun-drenched Brazilian jazz-funk, lush acoustic guitar voicings, and open-air sound-system sessions above Guanabara Bay.',
    image: '/src/assets/images/station_rio_terrace_1795710075027.jpg',
    imageAlt: 'Rio de Janeiro hilltop sound studio terrace overlooking bay at coral sunset with wooden speakers',
    fallbackGradient: 'from-orange-950 via-slate-900 to-teal-950',
    sound: {
      bpm: 106,
      chords: [
        [174.61, 220.0, 261.63, 329.63],
        [196.0, 233.08, 293.66, 349.23],
        [164.81, 196.0, 246.94, 293.66],
        [146.83, 174.61, 220.0, 261.63],
      ],
      arpScale: [349.23, 440.0, 523.25, 587.33, 659.25],
      waveform: 'sine',
      filterCutoff: 1450,
      grooveStyle: 'bossa',
    },
  },
  {
    id: 'berlin-kreuzberg',
    frequency: '89.5 MHz',
    freqNumeric: 89.5,
    name: 'Kreuzberg Analog',
    city: 'Berlin',
    country: 'Germany',
    region: 'Europe',
    lat: 52.52,
    lng: 13.405,
    coordLabel: '52.52° N, 13.41° E',
    showTitle: 'Nocturnal Tape Delay Lab',
    host: 'Lukas Weber',
    genre: 'Dub Techno & Minimal',
    bitrate: '320 kbps AAC',
    schedule: '00:00 – 04:00 CET',
    description:
      'Deep hypnotic chord washes, tape-saturated sub pulses, and midnight studio transmissions from Kreuzberg.',
    image: HERO_STUDIO_IMAGE,
    imageAlt: 'Architectural dark broadcast studio overlooking illuminated night skyline with warm amber console meters',
    fallbackGradient: 'from-slate-900 via-zinc-900 to-blue-950',
    sound: {
      bpm: 120,
      chords: [
        [130.81, 155.56, 196.0, 233.08],
        [130.81, 155.56, 196.0, 233.08],
        [116.54, 138.59, 174.61, 207.65],
        [123.47, 146.83, 185.0, 220.0],
      ],
      arpScale: [261.63, 311.13, 392.0, 466.16, 523.25],
      waveform: 'sawtooth',
      filterCutoff: 680,
      grooveStyle: 'dub',
    },
  },
  {
    id: 'ny-les',
    frequency: '96.8 MHz',
    freqNumeric: 96.8,
    name: 'Lower East Wave',
    city: 'New York',
    country: 'United States',
    region: 'Americas',
    lat: 40.7128,
    lng: -74.006,
    coordLabel: '40.71° N, 74.01° W',
    showTitle: 'After-Hours Jazz & Lo-Fi',
    host: 'Devon Brooks',
    genre: 'Spiritual Jazz & Soul',
    bitrate: '320 kbps AAC',
    schedule: '22:00 – 01:00 EST',
    description:
      'Velvet Rhodes harmonies, brushed snare textures, and rare private-press jazz records from Manhattan.',
    image: HERO_STUDIO_IMAGE,
    imageAlt: 'Late-night broadcast console overlooking Manhattan-style lit city skyline',
    fallbackGradient: 'from-blue-950 via-slate-900 to-amber-950',
    sound: {
      bpm: 84,
      chords: [
        [146.83, 174.61, 220.0, 261.63, 329.63],
        [196.0, 246.94, 293.66, 349.23, 440.0],
        [130.81, 164.81, 196.0, 246.94, 293.66],
        [110.0, 138.59, 164.81, 196.0, 261.63],
      ],
      arpScale: [293.66, 349.23, 440.0, 523.25, 659.25],
      waveform: 'sine',
      filterCutoff: 1200,
      grooveStyle: 'jazz',
    },
  },
  {
    id: 'nairobi-kilimani',
    frequency: '106.4 MHz',
    freqNumeric: 106.4,
    name: 'Kilimani Groove',
    city: 'Nairobi',
    country: 'Kenya',
    region: 'Africa & ME',
    lat: -1.2921,
    lng: 36.8219,
    coordLabel: '1.29° S, 36.82° E',
    showTitle: 'East African Synth & Highlife',
    host: 'Zuri Ochieng',
    genre: 'Afro-Fusion & Synth Funk',
    bitrate: '320 kbps AAC',
    schedule: '19:00 – 22:00 EAT',
    description:
      'Poly-rhythmic percussion, warm analog brass leads, and vibrant East African vinyl rarities.',
    image: '/src/assets/images/station_rio_terrace_1795710075027.jpg',
    imageAlt: 'Warm sunset broadcast terrace with wooden acoustic speakers and analog mixing desk',
    fallbackGradient: 'from-amber-950 via-stone-900 to-emerald-950',
    sound: {
      bpm: 112,
      chords: [
        [196.0, 246.94, 293.66, 349.23],
        [220.0, 261.63, 329.63, 392.0],
        [174.61, 220.0, 261.63, 329.63],
        [196.0, 246.94, 293.66, 392.0],
      ],
      arpScale: [392.0, 440.0, 493.88, 587.33, 659.25],
      waveform: 'triangle',
      filterCutoff: 1380,
      grooveStyle: 'bossa',
    },
  },
  {
    id: 'seoul-seongsu',
    frequency: '93.7 MHz',
    freqNumeric: 93.7,
    name: 'Seongsu Vinyl Club',
    city: 'Seoul',
    country: 'South Korea',
    region: 'Asia',
    lat: 37.5665,
    lng: 126.978,
    coordLabel: '37.57° N, 126.98° E',
    showTitle: 'Midnight Velvet & Balearic',
    host: 'Jisoo Park',
    genre: 'Balearic & Neo-Soul',
    bitrate: '320 kbps AAC',
    schedule: '21:00 – 00:00 KST',
    description:
      'Silky synth basslines, sunlit Balearic guitars, and curated Seoul underground beats.',
    image: '/src/assets/images/station_tokyo_night_1795710073901.jpg',
    imageAlt: 'Warm wood-lined vinyl listening room with glowing tubes and colorful record library',
    fallbackGradient: 'from-indigo-950 via-slate-900 to-rose-950',
    sound: {
      bpm: 98,
      chords: [
        [174.61, 207.65, 261.63, 311.13],
        [155.56, 196.0, 233.08, 293.66],
        [130.81, 155.56, 196.0, 246.94],
        [155.56, 196.0, 233.08, 261.63],
      ],
      arpScale: [311.13, 349.23, 392.0, 466.16, 523.25],
      waveform: 'sine',
      filterCutoff: 1250,
      grooveStyle: 'jazz',
    },
  },
];
