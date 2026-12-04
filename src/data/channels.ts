import { cleanCountryName, COUNTRY_COORDINATES, type RadioStation, type StationSoundProfile } from './stations';

export interface Channel {
  id: string;
  name: string;
  country: string;
  countryCode?: string;
  city?: string;
  frequency?: string;
  genre: string | string[];
  streamUrl: string;
  bitrate?: string;
  language?: string;
  isLive?: boolean;
  favicon?: string;
  lat?: number;
  lng?: number;
  description?: string;
  schedule?: string;
  host?: string;
}

const DEFAULT_SOUND_PROFILE: StationSoundProfile = {
  bpm: 92,
  chords: [
    [261.63, 329.63, 392.0, 493.88],
    [220.0, 261.63, 329.63, 392.0],
    [174.61, 220.0, 261.63, 329.63],
    [196.0, 246.94, 293.66, 349.23],
  ],
  arpScale: [523.25, 587.33, 659.25, 783.99, 987.77],
  waveform: 'triangle',
  filterCutoff: 1100,
  grooveStyle: 'ambient',
};

// Curated Centralized Radio Channels
export const CENTRALIZED_CHANNELS: Channel[] = [
  // Japan
  {
    id: 'tokyo-shibuya-fm',
    name: 'Shibuya Midnight FM',
    country: 'Japan',
    countryCode: 'JP',
    city: 'Tokyo',
    frequency: '98.4 MHz',
    genre: ['Ambient', 'City Pop', 'Synthwave'],
    streamUrl: 'https://stream.zeno.fm/f3wvbbqmdg8uv',
    bitrate: '320 kbps AAC',
    language: 'Japanese',
    isLive: true,
    lat: 35.6762,
    lng: 139.6503,
    description: 'Late-night vinyl cuts, warm analog Rhodes progressions, and deep Shibuya listening-bar selections.',
    schedule: '24/7 Live Stream',
    host: 'Kenji Takahashi',
  },
  {
    id: 'kyoto-zen-ambient',
    name: 'Kyoto Zen Soundscapes',
    country: 'Japan',
    countryCode: 'JP',
    city: 'Kyoto',
    frequency: '91.2 MHz',
    genre: ['Ambient', 'Classical', 'Chillout'],
    streamUrl: 'https://somafm.com/dronezone130.pls', // Will map to https stream
    bitrate: '256 kbps MP3',
    language: 'Japanese',
    isLive: true,
    lat: 35.0116,
    lng: 135.7681,
    description: 'Serene bamboo grove reflections, traditional temple bells, and minimalist meditation pads.',
  },
  {
    id: 'tokyo-shinjuku-synth',
    name: 'Shinjuku Cyber Radio',
    country: 'Japan',
    countryCode: 'JP',
    city: 'Tokyo',
    frequency: '103.5 MHz',
    genre: ['Synthwave', 'Electronic', 'Techno'],
    streamUrl: 'https://stream.zeno.fm/f3wvbbqmdg8uv',
    bitrate: '320 kbps AAC',
    language: 'Japanese',
    isLive: true,
    lat: 35.6938,
    lng: 139.7034,
    description: 'Neon-drenched cyberpunk synthesizers, driving arpeggios, and midnight highway soundscapes.',
  },
  {
    id: 'osaka-dontonbori-jazz',
    name: 'Osaka Dotonbori Jazz Café',
    country: 'Japan',
    countryCode: 'JP',
    city: 'Osaka',
    frequency: '89.1 MHz',
    genre: ['Jazz', 'Blues', 'Soul'],
    streamUrl: 'https://ice1.somafm.com/secretagent-128-mp3',
    bitrate: '320 kbps MP3',
    language: 'Japanese',
    isLive: true,
    lat: 34.6937,
    lng: 135.5023,
    description: 'Warm brass, upright acoustic bass, and intimate Osaka basement club jazz sessions.',
  },
  {
    id: 'sapporo-lofi-beats',
    name: 'Sapporo Snow Lo-Fi',
    country: 'Japan',
    countryCode: 'JP',
    city: 'Sapporo',
    frequency: '95.8 MHz',
    genre: ['Lo-Fi', 'Chillout', 'Hip Hop'],
    streamUrl: 'https://ice2.somafm.com/groovesalad-128-mp3',
    bitrate: '256 kbps MP3',
    language: 'Japanese',
    isLive: true,
    lat: 43.0618,
    lng: 141.3545,
    description: 'Muffled kick drums, nostalgic tape flutter, and cozy fireplace beats from the northern mountains.',
  },

  // United Kingdom
  {
    id: 'london-hackney-wick',
    name: 'Hackney Wick Radio',
    country: 'United Kingdom',
    countryCode: 'GB',
    city: 'London',
    frequency: '104.2 MHz',
    genre: ['Dub', 'Drum & Bass', 'Electronic'],
    streamUrl: 'https://stream.zeno.fm/0r0p77qt3xhvv',
    bitrate: '320 kbps AAC',
    language: 'English',
    isLive: true,
    lat: 51.5432,
    lng: -0.0235,
    description: 'Independent East London studio broadcast spinning sub-heavy dub echoes and broken beats.',
    host: 'Maya Alverez',
  },
  {
    id: 'london-soho-jazz',
    name: 'Soho Midnight Jazz Club',
    country: 'United Kingdom',
    countryCode: 'GB',
    city: 'London',
    frequency: '96.5 MHz',
    genre: ['Jazz', 'Soul', 'Blues'],
    streamUrl: 'https://ice1.somafm.com/secretagent-128-mp3',
    bitrate: '320 kbps MP3',
    language: 'English',
    isLive: true,
    lat: 51.5136,
    lng: -0.1365,
    description: 'Late-night Soho basement sessions, smoky trumpet solos, and soulful Rhodes progressions.',
  },
  {
    id: 'bristol-sub-echoes',
    name: 'Bristol Sound System FM',
    country: 'United Kingdom',
    countryCode: 'GB',
    city: 'Bristol',
    frequency: '101.4 MHz',
    genre: ['Dub', 'Reggae', 'Drum & Bass'],
    streamUrl: 'https://stream.zeno.fm/0r0p77qt3xhvv',
    bitrate: '320 kbps AAC',
    language: 'English',
    isLive: true,
    lat: 51.4545,
    lng: -2.5879,
    description: 'Heavy tape delays, spring reverb drops, and authentic West Country dub sound system culture.',
  },
  {
    id: 'manchester-indie-wave',
    name: 'Manchester Factory Wave',
    country: 'United Kingdom',
    countryCode: 'GB',
    city: 'Manchester',
    frequency: '92.7 MHz',
    genre: ['Rock', 'Indie', 'Alternative'],
    streamUrl: 'https://ice4.somafm.com/indiepop-128-mp3',
    bitrate: '256 kbps MP3',
    language: 'English',
    isLive: true,
    lat: 53.4808,
    lng: -2.2426,
    description: 'Jangle guitars, post-punk basslines, and indie vinyl anthems from Northern England.',
  },
  {
    id: 'oxford-classical-relay',
    name: 'Oxford Chamber Classics',
    country: 'United Kingdom',
    countryCode: 'GB',
    city: 'Oxford',
    frequency: '88.9 MHz',
    genre: ['Classical', 'Opera', 'Acoustic'],
    streamUrl: 'https://ice2.somafm.com/dronezone-128-mp3',
    bitrate: '320 kbps MP3',
    language: 'English',
    isLive: true,
    lat: 51.752,
    lng: -1.2577,
    description: 'Polished string quartets, choral masterworks, and resonant cathedral pipe organ sessions.',
  },

  // United States
  {
    id: 'sf-soma-groove-salad',
    name: 'SomaFM Groove Salad',
    country: 'United States',
    countryCode: 'US',
    city: 'San Francisco',
    frequency: '90.3 MHz',
    genre: ['Ambient', 'Chillout', 'Electronic'],
    streamUrl: 'https://ice2.somafm.com/groovesalad-128-mp3',
    bitrate: '256 kbps MP3',
    language: 'English',
    isLive: true,
    lat: 37.7749,
    lng: -122.4194,
    description: 'A nicely chilled plate of ambient/downtempo beats and grooves direct from San Francisco.',
  },
  {
    id: 'sf-soma-drone-zone',
    name: 'SomaFM Drone Zone',
    country: 'United States',
    countryCode: 'US',
    city: 'San Francisco',
    frequency: '89.5 MHz',
    genre: ['Ambient', 'New Age', 'Electronic'],
    streamUrl: 'https://ice1.somafm.com/dronezone-128-mp3',
    bitrate: '256 kbps MP3',
    language: 'English',
    isLive: true,
    lat: 37.7833,
    lng: -122.4167,
    description: 'Served best chilled, safe with most medications. Atmospheric textures and deep space drones.',
  },
  {
    id: 'nyc-underground-house',
    name: 'New York Deep House Express',
    country: 'United States',
    countryCode: 'US',
    city: 'New York',
    frequency: '107.1 MHz',
    genre: ['House', 'Deep House', 'Electronic'],
    streamUrl: 'https://ice4.somafm.com/cliqhop-128-mp3',
    bitrate: '320 kbps MP3',
    language: 'English',
    isLive: true,
    lat: 40.7128,
    lng: -74.006,
    description: 'Raw NYC garage rhythms, four-on-the-floor kick drums, and subterranean warehouse energy.',
  },
  {
    id: 'new-orleans-bourbon-jazz',
    name: 'New Orleans Bourbon Jazz',
    country: 'United States',
    countryCode: 'US',
    city: 'New Orleans',
    frequency: '99.3 MHz',
    genre: ['Jazz', 'Blues', 'Soul'],
    streamUrl: 'https://ice1.somafm.com/secretagent-128-mp3',
    bitrate: '320 kbps MP3',
    language: 'English',
    isLive: true,
    lat: 29.9511,
    lng: -90.0715,
    description: 'Spirited brass band street parades, traditional syncopated stride piano, and soulful delta blues.',
  },
  {
    id: 'nashville-acoustic-roots',
    name: 'Nashville Opry & Country Roots',
    country: 'United States',
    countryCode: 'US',
    city: 'Nashville',
    frequency: '95.5 MHz',
    genre: ['Country', 'Folk', 'Acoustic'],
    streamUrl: 'https://ice3.somafm.com/bootliquor-128-mp3',
    bitrate: '256 kbps MP3',
    language: 'English',
    isLive: true,
    lat: 36.1627,
    lng: -86.7816,
    description: 'Honky-tonk Americana, acoustic guitars, slide resonators, and timeless storyteller songwriting.',
  },
  {
    id: 'la-neon-synthwave',
    name: 'Los Angeles Pacific Synthwave',
    country: 'United States',
    countryCode: 'US',
    city: 'Los Angeles',
    frequency: '102.7 MHz',
    genre: ['Synthwave', 'Pop', 'Electronic'],
    streamUrl: 'https://ice2.somafm.com/defcon-128-mp3',
    bitrate: '320 kbps MP3',
    language: 'English',
    isLive: true,
    lat: 34.0522,
    lng: -118.2437,
    description: 'Sunset Boulevard cruising tunes, 1980s analog gated reverbs, and driving retro-future arpeggios.',
  },

  // Germany
  {
    id: 'berlin-berghain-pulse',
    name: 'Berlin Industrial Techno',
    country: 'Germany',
    countryCode: 'DE',
    city: 'Berlin',
    frequency: '105.8 MHz',
    genre: ['Techno', 'Electronic', 'Industrial'],
    streamUrl: 'https://ice2.somafm.com/defcon-128-mp3',
    bitrate: '320 kbps MP3',
    language: 'German',
    isLive: true,
    lat: 52.52,
    lng: 13.405,
    description: 'Pounding warehouse kicks, hypnotic modular synthesizers, and unrelenting Berlin underground energy.',
  },
  {
    id: 'cologne-minimal-ambient',
    name: 'Cologne Ambient Workshop',
    country: 'Germany',
    countryCode: 'DE',
    city: 'Cologne',
    frequency: '92.4 MHz',
    genre: ['Ambient', 'Classical', 'Chillout'],
    streamUrl: 'https://ice1.somafm.com/dronezone-128-mp3',
    bitrate: '256 kbps MP3',
    language: 'German',
    isLive: true,
    lat: 50.9375,
    lng: 6.9603,
    description: 'Minimalist electronic sound art, acoustic textures, and pristine spatial audio reflections.',
  },
  {
    id: 'munich-bavarian-classics',
    name: 'Munich Symphonic Philharmonie',
    country: 'Germany',
    countryCode: 'DE',
    city: 'Munich',
    frequency: '88.3 MHz',
    genre: ['Classical', 'Opera', 'Acoustic'],
    streamUrl: 'https://ice2.somafm.com/dronezone-128-mp3',
    bitrate: '320 kbps MP3',
    language: 'German',
    isLive: true,
    lat: 48.1351,
    lng: 11.582,
    description: 'Full orchestral concert halls performing timeless German and European classical masterpieces.',
  },

  // France
  {
    id: 'paris-cafe-lounge',
    name: 'Paris Saint-Germain Lounge',
    country: 'France',
    countryCode: 'FR',
    city: 'Paris',
    frequency: '94.0 MHz',
    genre: ['Jazz', 'Bossa Nova', 'Chillout'],
    streamUrl: 'https://ice1.somafm.com/secretagent-128-mp3',
    bitrate: '320 kbps MP3',
    language: 'French',
    isLive: true,
    lat: 48.8566,
    lng: 2.3522,
    description: 'Boulevard sidewalk café conversations, gypsy swing guitars, and Parisian accordion melodies.',
  },
  {
    id: 'marseille-french-touch',
    name: 'Marseille Riviera House',
    country: 'France',
    countryCode: 'FR',
    city: 'Marseille',
    frequency: '99.8 MHz',
    genre: ['House', 'Electronic', 'Dance'],
    streamUrl: 'https://ice4.somafm.com/cliqhop-128-mp3',
    bitrate: '256 kbps MP3',
    language: 'French',
    isLive: true,
    lat: 43.2965,
    lng: 5.3698,
    description: 'Filtered disco house, French touch baselines, and sun-drenched Mediterranean port grooves.',
  },

  // Brazil
  {
    id: 'rio-copacabana-bossa',
    name: 'Rio Copacabana Bossa Nova',
    country: 'Brazil',
    countryCode: 'BR',
    city: 'Rio de Janeiro',
    frequency: '91.7 MHz',
    genre: ['Bossa Nova', 'Latin', 'Jazz'],
    streamUrl: 'https://ice1.somafm.com/secretagent-128-mp3',
    bitrate: '256 kbps MP3',
    language: 'Portuguese',
    isLive: true,
    lat: -22.9068,
    lng: -43.1729,
    description: 'Gentle nylon-string acoustic guitars, whispering Portuguese vocals, and rhythmic ocean surf.',
  },
  {
    id: 'sao-paulo-favela-beats',
    name: 'São Paulo Urban Beats',
    country: 'Brazil',
    countryCode: 'BR',
    city: 'São Paulo',
    frequency: '101.9 MHz',
    genre: ['Hip Hop', 'Funk', 'Electronic'],
    streamUrl: 'https://ice4.somafm.com/cliqhop-128-mp3',
    bitrate: '320 kbps MP3',
    language: 'Portuguese',
    isLive: true,
    lat: -23.5505,
    lng: -46.6333,
    description: 'Syncopated Brazilian bailed funk kicks, cutting-edge street rhymes, and polyrhythmic percussion.',
  },

  // India
  {
    id: 'mumbai-marine-drive',
    name: 'Mumbai Marine Drive Dusk FM',
    country: 'India',
    countryCode: 'IN',
    city: 'Mumbai',
    frequency: '93.5 MHz',
    genre: ['Bollywood', 'Chillout', 'Ambient'],
    streamUrl: 'https://ice2.somafm.com/groovesalad-128-mp3',
    bitrate: '256 kbps MP3',
    language: 'Hindi',
    isLive: true,
    lat: 18.9438,
    lng: 72.8232,
    description: 'Warm dusk sea breezes, nostalgic acoustic sitar chords, and soulful late-night playback melodies.',
  },
  {
    id: 'delhi-classical-ragas',
    name: 'Delhi Classical Sitar & Sarod',
    country: 'India',
    countryCode: 'IN',
    city: 'New Delhi',
    frequency: '102.6 MHz',
    genre: ['Classical', 'World', 'Folk'],
    streamUrl: 'https://ice1.somafm.com/dronezone-128-mp3',
    bitrate: '320 kbps MP3',
    language: 'Hindi',
    isLive: true,
    lat: 28.6139,
    lng: 77.209,
    description: 'Intricate morning and evening Indian classical ragas performed with tabla and tanpura drones.',
  },
  {
    id: 'bangalore-tech-beats',
    name: 'Bangalore Cyber Lo-Fi',
    country: 'India',
    countryCode: 'IN',
    city: 'Bengaluru',
    frequency: '98.3 MHz',
    genre: ['Lo-Fi', 'Electronic', 'Ambient'],
    streamUrl: 'https://ice2.somafm.com/groovesalad-128-mp3',
    bitrate: '256 kbps MP3',
    language: 'English',
    isLive: true,
    lat: 12.9716,
    lng: 77.5946,
    description: 'Late-night coding soundscapes, chill lofi chillhop beats, and relaxed electronic ambience.',
  },

  // Canada
  {
    id: 'montreal-night-jazz',
    name: 'Montreal Quartier des Spectacles',
    country: 'Canada',
    countryCode: 'CA',
    city: 'Montreal',
    frequency: '92.1 MHz',
    genre: ['Jazz', 'Blues', 'Acoustic'],
    streamUrl: 'https://ice1.somafm.com/secretagent-128-mp3',
    bitrate: '320 kbps MP3',
    language: 'French',
    isLive: true,
    lat: 45.5017,
    lng: -73.5673,
    description: 'Festive jazz club broadcasts, acoustic double bass, and world-renowned festival sessions.',
  },
  {
    id: 'vancouver-rain-ambient',
    name: 'Vancouver Rainforest Soundscapes',
    country: 'Canada',
    countryCode: 'CA',
    city: 'Vancouver',
    frequency: '88.5 MHz',
    genre: ['Ambient', 'Chillout', 'Electronic'],
    streamUrl: 'https://ice1.somafm.com/dronezone-128-mp3',
    bitrate: '256 kbps MP3',
    language: 'English',
    isLive: true,
    lat: 49.2827,
    lng: -123.1207,
    description: 'Gentle Pacific rain falling on cedar forests with deep analog synth pads and natural field audio.',
  },

  // Australia
  {
    id: 'melbourne-laneway-indie',
    name: 'Melbourne Laneway Sessions',
    country: 'Australia',
    countryCode: 'AU',
    city: 'Melbourne',
    frequency: '102.7 MHz',
    genre: ['Indie', 'Rock', 'Alternative'],
    streamUrl: 'https://ice4.somafm.com/indiepop-128-mp3',
    bitrate: '256 kbps MP3',
    language: 'English',
    isLive: true,
    lat: -37.8136,
    lng: 144.9631,
    description: 'Coffee capital garage riffs, breezy jangle guitars, and indie anthems from Melbourne laneways.',
  },
  {
    id: 'sydney-bondi-deep',
    name: 'Sydney Bondi Sunset Beats',
    country: 'Australia',
    countryCode: 'AU',
    city: 'Sydney',
    frequency: '96.9 MHz',
    genre: ['Chillout', 'Deep House', 'Electronic'],
    streamUrl: 'https://ice2.somafm.com/groovesalad-128-mp3',
    bitrate: '320 kbps MP3',
    language: 'English',
    isLive: true,
    lat: -33.8688,
    lng: 151.2093,
    description: 'Sun-drenched coastal deep house, balearic acoustic chords, and relaxed Pacific evening vibes.',
  },

  // Italy
  {
    id: 'roma-antiqua-classics',
    name: 'Roma Antiqua Symphonic FM',
    country: 'Italy',
    countryCode: 'IT',
    city: 'Rome',
    frequency: '90.7 MHz',
    genre: ['Classical', 'Opera', 'Acoustic'],
    streamUrl: 'https://ice2.somafm.com/dronezone-128-mp3',
    bitrate: '320 kbps MP3',
    language: 'Italian',
    isLive: true,
    lat: 41.9028,
    lng: 12.4964,
    description: 'Dramatic Italian opera arias, renaissance chamber string arrangements, and baroque concertos.',
  },

  // Spain
  {
    id: 'ibiza-sunset-chill',
    name: 'Ibiza Sunset Chill Lounge',
    country: 'Spain',
    countryCode: 'ES',
    city: 'Ibiza',
    frequency: '103.1 MHz',
    genre: ['Chillout', 'Ambient', 'Deep House'],
    streamUrl: 'https://ice2.somafm.com/groovesalad-128-mp3',
    bitrate: '320 kbps MP3',
    language: 'Spanish',
    isLive: true,
    lat: 38.9067,
    lng: 1.4206,
    description: 'Legendary Café del Mar sunset melodies, gentle Spanish acoustic guitar, and ocean breeze downtempo.',
  },
  {
    id: 'madrid-flamenco-puro',
    name: 'Madrid Flamenco & Pasión',
    country: 'Spain',
    countryCode: 'ES',
    city: 'Madrid',
    frequency: '94.8 MHz',
    genre: ['Flamenco', 'Latin', 'Acoustic'],
    streamUrl: 'https://ice1.somafm.com/secretagent-128-mp3',
    bitrate: '256 kbps MP3',
    language: 'Spanish',
    isLive: true,
    lat: 40.4168,
    lng: -3.7038,
    description: 'Passionate Andalusian fingerpicking, handclaps (palmas), and fiery authentic flamenco cante.',
  },

  // South Africa
  {
    id: 'johannesburg-amapiano',
    name: 'Johannesburg Amapiano Pulse',
    country: 'South Africa',
    countryCode: 'ZA',
    city: 'Johannesburg',
    frequency: '99.5 MHz',
    genre: ['Afrobeats', 'House', 'Electronic'],
    streamUrl: 'https://ice4.somafm.com/cliqhop-128-mp3',
    bitrate: '320 kbps MP3',
    language: 'English',
    isLive: true,
    lat: -26.2041,
    lng: 28.0473,
    description: 'Hypnotic log drum basslines, bright jazz piano chords, and South African township house groove.',
  },

  // Nigeria
  {
    id: 'lagos-afrobeat-central',
    name: 'Lagos Afrobeat Wave',
    country: 'Nigeria',
    countryCode: 'NG',
    city: 'Lagos',
    frequency: '100.3 MHz',
    genre: ['Afrobeats', 'Pop', 'Hip Hop'],
    streamUrl: 'https://ice4.somafm.com/cliqhop-128-mp3',
    bitrate: '320 kbps MP3',
    language: 'English',
    isLive: true,
    lat: 6.5244,
    lng: 3.3792,
    description: 'Uplifting modern Naija afrobeats, infectious horn lines, and vibrant West African percussion.',
  },

  // Kenya
  {
    id: 'nairobi-breeze-fm',
    name: 'Nairobi Savannah Breeze FM',
    country: 'Kenya',
    countryCode: 'KE',
    city: 'Nairobi',
    frequency: '97.2 MHz',
    genre: ['Afrobeats', 'World', 'Chillout'],
    streamUrl: 'https://ice2.somafm.com/groovesalad-128-mp3',
    bitrate: '256 kbps MP3',
    language: 'Swahili',
    isLive: true,
    lat: -1.2921,
    lng: 36.8219,
    description: 'Swahili coastal melodies, Benga guitar riffs, and relaxed East African evening rhythms.',
  },

  // Jamaica
  {
    id: 'kingston-reggae-roots',
    name: 'Kingston Roots & Dub Sound',
    country: 'Jamaica',
    countryCode: 'JM',
    city: 'Kingston',
    frequency: '105.1 MHz',
    genre: ['Reggae', 'Dub', 'Soul'],
    streamUrl: 'https://stream.zeno.fm/0r0p77qt3xhvv',
    bitrate: '320 kbps MP3',
    language: 'English',
    isLive: true,
    lat: 17.9712,
    lng: -76.7936,
    description: 'One drop drum rhythms, deep basslines, Hammond organ bubbles, and classic roots reggae.',
  },

  // South Korea
  {
    id: 'seoul-hongdae-lofi',
    name: 'Seoul Hongdae Lo-Fi Station',
    country: 'South Korea',
    countryCode: 'KR',
    city: 'Seoul',
    frequency: '93.9 MHz',
    genre: ['Lo-Fi', 'K-Pop', 'R&B'],
    streamUrl: 'https://ice2.somafm.com/groovesalad-128-mp3',
    bitrate: '256 kbps MP3',
    language: 'Korean',
    isLive: true,
    lat: 37.5665,
    lng: 126.978,
    description: 'Warm vinyl crackle, gentle Korean R&B melodies, and late-night Hongdae coffee shop vibes.',
  },

  // Mexico
  {
    id: 'cdmx-cumbia-indie',
    name: 'Mexico City Condesa Beats',
    country: 'Mexico',
    countryCode: 'MX',
    city: 'Mexico City',
    frequency: '90.9 MHz',
    genre: ['Latin', 'Indie', 'Alternative'],
    streamUrl: 'https://ice4.somafm.com/indiepop-128-mp3',
    bitrate: '256 kbps MP3',
    language: 'Spanish',
    isLive: true,
    lat: 19.4326,
    lng: -99.1332,
    description: 'Eclectic Latin indie fusion, breezy Condesa terrace tunes, and psych-cumbia vibes.',
  },

  // Argentina
  {
    id: 'buenos-aires-tango-club',
    name: 'Buenos Aires San Telmo Tango',
    country: 'Argentina',
    countryCode: 'AR',
    city: 'Buenos Aires',
    frequency: '92.7 MHz',
    genre: ['Latin', 'Acoustic', 'Folk'],
    streamUrl: 'https://ice1.somafm.com/secretagent-128-mp3',
    bitrate: '256 kbps MP3',
    language: 'Spanish',
    isLive: true,
    lat: -34.6037,
    lng: -58.3816,
    description: 'Bandoneón accordion sighs, dramatic milonga rhythms, and nocturnal cobblestone tango nostalgia.',
  },
];

// Deduplicate helper
export function deduplicateChannels(channelList: Channel[]): Channel[] {
  const seenIds = new Set<string>();
  const seenUrls = new Set<string>();
  const seenNames = new Set<string>();

  return channelList.filter((ch) => {
    if (!ch.streamUrl || !ch.streamUrl.startsWith('https://')) return false;
    const cleanUrl = ch.streamUrl.trim().toLowerCase().replace(/\/$/, '');
    const cleanCountry = cleanCountryName(ch.country).toLowerCase();
    const cleanKey = `${ch.name.trim().toLowerCase()}__${cleanCountry}`;

    if (seenIds.has(ch.id) || seenUrls.has(cleanUrl) || seenNames.has(cleanKey)) {
      return false;
    }

    seenIds.add(ch.id);
    seenUrls.add(cleanUrl);
    seenNames.add(cleanKey);
    return true;
  });
}

// In-memory unified channel store
let runtimeChannelRegistry: Channel[] = deduplicateChannels(CENTRALIZED_CHANNELS);

export function registerChannels(newChannels: Channel[]): void {
  runtimeChannelRegistry = deduplicateChannels([...runtimeChannelRegistry, ...newChannels]);
}

export function getAllChannels(): Channel[] {
  return runtimeChannelRegistry;
}

// Helper to check if a channel matches a genre
export function channelMatchesGenre(channel: Channel, targetGenre: string): boolean {
  if (!targetGenre || targetGenre === 'All' || targetGenre === 'All Genres') return true;
  const targetLower = targetGenre.trim().toLowerCase();

  const channelGenres = Array.isArray(channel.genre)
    ? channel.genre
    : [channel.genre];

  return channelGenres.some((g) => {
    const gLower = g.trim().toLowerCase();
    return (
      gLower === targetLower ||
      gLower.includes(targetLower) ||
      targetLower.includes(gLower)
    );
  });
}

// Helper to check if a channel matches a country
export function channelMatchesCountry(channel: Channel, targetCountry: string): boolean {
  if (!targetCountry || targetCountry === 'All' || targetCountry === 'All Countries') return true;
  const cleanTarget = cleanCountryName(targetCountry).toLowerCase();
  const cleanChCountry = cleanCountryName(channel.country).toLowerCase();
  return cleanChCountry === cleanTarget || cleanChCountry.includes(cleanTarget) || cleanTarget.includes(cleanChCountry);
}

// Country & Genre Query Pipeline
export function getChannelsByCountryAndGenre(country: string | null | undefined, genre: string | null | undefined): Channel[] {
  return runtimeChannelRegistry.filter((ch) => {
    const matchesCountry = country ? channelMatchesCountry(ch, country) : true;
    const matchesGenre = genre ? channelMatchesGenre(ch, genre) : true;
    return matchesCountry && matchesGenre;
  });
}

export function getChannelsByCountry(country: string): Channel[] {
  return runtimeChannelRegistry.filter((ch) => channelMatchesCountry(ch, country));
}

export function getChannelsByGenre(genre: string): Channel[] {
  return runtimeChannelRegistry.filter((ch) => channelMatchesGenre(ch, genre));
}

export function getGenresForCountry(country: string): string[] {
  const channels = getChannelsByCountry(country);
  const genreSet = new Set<string>();

  channels.forEach((ch) => {
    const gList = Array.isArray(ch.genre) ? ch.genre : [ch.genre];
    gList.forEach((g) => {
      const trimmed = g.trim();
      if (trimmed && trimmed.toLowerCase() !== 'all genres') {
        genreSet.add(trimmed.charAt(0).toUpperCase() + trimmed.slice(1));
      }
    });
  });

  return Array.from(genreSet).sort((a, b) => a.localeCompare(b));
}

export function getAllCountriesWithChannels(): string[] {
  const set = new Set<string>();
  runtimeChannelRegistry.forEach((ch) => {
    set.add(cleanCountryName(ch.country));
  });
  return Array.from(set).sort((a, b) => a.localeCompare(b));
}

// Seamless conversion of Channel to RadioStation
export function channelToRadioStation(ch: Channel, index = 0): RadioStation {
  const cleanedCountry = cleanCountryName(ch.country);
  const coords = COUNTRY_COORDINATES[cleanedCountry] || COUNTRY_COORDINATES['Default'];
  const lat = ch.lat !== undefined ? ch.lat : coords[0] + ((index % 5) * 0.4 - 0.8);
  const lng = ch.lng !== undefined ? ch.lng : coords[1] + ((index % 5) * 0.4 - 0.8);

  const primaryGenre = Array.isArray(ch.genre) ? ch.genre[0] : ch.genre;
  const tagsStr = Array.isArray(ch.genre) ? ch.genre.join(', ') : ch.genre;
  const freq = ch.frequency || `${(88.0 + (index % 30) * 0.6).toFixed(1)} MHz`;
  const freqNumeric = parseFloat(freq) || 88.0;

  return {
    id: ch.id,
    frequency: freq,
    freqNumeric,
    name: ch.name,
    city: ch.city || cleanedCountry,
    country: cleanedCountry,
    region: 'Global',
    lat,
    lng,
    coordLabel: `${Math.abs(lat).toFixed(2)}° ${lat >= 0 ? 'N' : 'S'}, ${Math.abs(lng).toFixed(2)}° ${lng >= 0 ? 'E' : 'W'}`,
    showTitle: ch.name,
    host: ch.host || ch.language || 'Resident DJ',
    genre: primaryGenre || 'Ambient',
    bitrate: ch.bitrate || '320 kbps AAC',
    schedule: ch.schedule || '24/7 Live Relay',
    description: ch.description || `Independent live broadcast from ${ch.city || cleanedCountry}. Streamed in high definition audio.`,
    image: ch.favicon || '',
    imageAlt: `${ch.name} broadcast booth`,
    fallbackGradient: 'from-slate-900 via-zinc-900 to-amber-950',
    url_resolved: ch.streamUrl,
    favicon: ch.favicon || '',
    tags: tagsStr,
    sound: DEFAULT_SOUND_PROFILE,
  };
}
