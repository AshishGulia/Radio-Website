export type RadioRegion = 'All' | 'Asia' | 'Europe' | 'Americas' | 'Africa & ME' | 'Global';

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
  region: string;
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
  url_resolved: string;
  favicon: string;
  tags: string;
  sound: StationSoundProfile;
}

export interface RadioBrowserStation {
  stationuuid: string;
  name: string;
  url: string;
  url_resolved: string;
  favicon: string;
  country: string;
  countrycode: string;
  state: string;
  language: string;
  votes: number;
  tags: string;
  codec: string;
  bitrate: number;
  homepage: string;
}

export const WORLD_COUNTRIES = [
  "Afghanistan", "Albania", "Algeria", "Andorra", "Angola", "Argentina", "Armenia", "Australia", "Austria", "Azerbaijan",
  "Bahamas", "Bahrain", "Bangladesh", "Barbados", "Belarus", "Belgium", "Belize", "Benin", "Bhutan", "Bolivia",
  "Bosnia and Herzegovina", "Botswana", "Brazil", "Brunei", "Bulgaria", "Burkina Faso", "Burundi", "Cambodia", "Cameroon", "Canada",
  "Chile", "China", "Colombia", "Comoros", "Congo", "Costa Rica", "Croatia", "Cuba", "Cyprus", "Czech Republic",
  "Denmark", "Djibouti", "Dominica", "Dominican Republic", "Ecuador", "Egypt", "El Salvador", "Estonia", "Ethiopia", "Fiji",
  "Finland", "France", "Gabon", "Gambia", "Georgia", "Germany", "Ghana", "Greece", "Guatemala", "Guinea",
  "Guyana", "Haiti", "Honduras", "Hungary", "Iceland", "India", "Indonesia", "Iran", "Iraq", "Ireland",
  "Israel", "Italy", "Jamaica", "Japan", "Jordan", "Kazakhstan", "Kenya", "Kuwait", "Kyrgyzstan", "Latvia",
  "Lebanon", "Lesotho", "Liberia", "Libya", "Liechtenstein", "Lithuania", "Luxembourg", "Madagascar", "Malawi", "Malaysia",
  "Maldives", "Mali", "Malta", "Mauritania", "Mauritius", "Mexico", "Moldova", "Monaco", "Mongolia", "Montenegro",
  "Morocco", "Mozambique", "Myanmar", "Namibia", "Nepal", "Netherlands", "New Zealand", "Nicaragua", "Niger", "Nigeria",
  "North Korea", "Norway", "Oman", "Pakistan", "Palestine", "Panama", "Paraguay", "Peru", "Philippines", "Poland",
  "Portugal", "Qatar", "Romania", "Russia", "Rwanda", "Saudi Arabia", "Senegal", "Serbia", "Sierra Leone", "Singapore",
  "Slovakia", "Slovenia", "Somalia", "South Africa", "South Korea", "Spain", "Sri Lanka", "Sudan", "Sweden", "Switzerland",
  "Syria", "Taiwan", "Tajikistan", "Tanzania", "Thailand", "Togo", "Trinidad and Tobago", "Tunisia", "Turkey", "Turkmenistan",
  "Uganda", "Ukraine", "United Arab Emirates", "United Kingdom", "United States", "Uruguay", "Uzbekistan", "Vanuatu", "Venezuela", "Vietnam",
  "Yemen", "Zambia", "Zimbabwe"
];

export const COUNTRY_COORDINATES: Record<string, [number, number]> = {
  "Japan": [35.68, 139.65],
  "United Kingdom": [51.5, -0.12],
  "United States": [38.9, -77.03],
  "Germany": [52.52, 13.40],
  "France": [48.85, 2.35],
  "Brazil": [-15.78, -47.92],
  "India": [28.61, 77.20],
  "Canada": [45.42, -75.69],
  "Australia": [-35.28, 149.13],
  "Italy": [41.90, 12.49],
  "Spain": [40.41, -3.70],
  "Russia": [55.75, 37.61],
  "China": [39.90, 116.40],
  "Mexico": [19.43, -99.13],
  "Argentina": [-34.60, -58.38],
  "South Africa": [-25.74, 28.18],
  "Egypt": [30.04, 31.23],
  "Nigeria": [9.07, 7.39],
  "Kenya": [-1.29, 36.82],
  "Ghana": [5.55, -0.19],
  "Ethiopia": [9.14, 40.49],
  "Morocco": [31.79, -7.09],
  "Algeria": [28.03, 1.66],
  "Tanzania": [-6.36, 34.88],
  "Uganda": [1.37, 32.29],
  "Sudan": [12.86, 30.22],
  "Angola": [-11.20, 17.87],
  "Cameroon": [7.36, 12.35],
  "Madagascar": [-18.76, 46.86],
  "Ivory Coast": [7.54, -5.55],
  "Zimbabwe": [-19.01, 29.15],
  "Senegal": [14.49, -14.45],
  "Tunisia": [33.88, 9.53],
  "Zambia": [-13.13, 27.84],
  "Somalia": [5.15, 46.19],
  "Mozambique": [-18.66, 35.52],
  "Mali": [17.57, -3.99],
  "Burkina Faso": [12.23, -1.56],
  "Niger": [17.60, 8.08],
  "Malawi": [-13.25, 34.30],
  "Chad": [15.45, 18.73],
  "Libya": [26.33, 17.22],
  "Rwanda": [-1.94, 29.87],
  "Burundi": [-3.37, 29.91],
  "Benin": [9.30, 2.31],
  "Togo": [8.61, 0.82],
  "Sierra Leone": [8.46, -11.77],
  "Liberia": [6.42, -9.42],
  "Mauritania": [21.00, -10.94],
  "Congo": [-0.22, 15.82],
  "Democratic Republic of the Congo": [-4.03, 21.75],
  "Namibia": [-22.95, 18.49],
  "Botswana": [-22.32, 24.68],
  "Gabon": [-0.80, 11.60],
  "Guinea": [9.94, -9.69],
  "Lesotho": [-29.60, 28.23],
  "Eswatini": [-26.52, 31.46],
  "Djibouti": [11.82, 42.59],
  "Eritrea": [15.17, 39.78],
  "Equatorial Guinea": [1.65, 10.26],
  "Guinea-Bissau": [11.80, -15.18],
  "Mauritius": [-20.34, 57.55],
  "Comoros": [-11.87, 43.87],
  "Cape Verde": [16.53, -24.04],
  "Seychelles": [-4.67, 55.49],
  "Sao Tome and Principe": [0.18, 6.61],
  "Iran": [35.68, 51.38],
  "Turkey": [39.93, 32.85],
  "South Korea": [37.56, 126.97],
  "Indonesia": [-6.20, 106.84],
  "Thailand": [13.75, 100.50],
  "Vietnam": [21.02, 105.83],
  "Colombia": [4.71, -74.07],
  "Chile": [-33.44, -70.66],
  "Netherlands": [52.36, 4.90],
  "Switzerland": [46.94, 7.44],
  "Sweden": [59.32, 18.06],
  "Poland": [52.22, 21.01],
  "Ukraine": [50.45, 30.52],
  "New Zealand": [-41.28, 174.77],
  "Greece": [37.98, 23.72],
  "Portugal": [38.72, -9.13],
  "Ireland": [53.34, -6.26],
  "Norway": [59.91, 10.75],
  "Denmark": [55.67, 12.56],
  "Finland": [60.16, 24.93],
  "Austria": [48.20, 16.37],
  "Belgium": [50.85, 4.35],
  "Czech Republic": [50.07, 14.43],
  "Hungary": [47.49, 19.04],
  "Romania": [44.42, 26.10],
  "Israel": [31.76, 35.21],
  "Saudi Arabia": [24.71, 46.67],
  "United Arab Emirates": [24.45, 54.37],
  "Pakistan": [33.68, 73.04],
  "Bangladesh": [23.81, 90.41],
  "Philippines": [14.59, 120.98],
  "Malaysia": [3.13, 101.68],
  "Singapore": [1.35, 103.81],
  "Default": [20.0, 0.0]
};

export function cleanCountryName(country: string): string {
  if (!country) return 'International';
  let c = country.trim();
  c = c.replace(/^Republic of\s+/i, '');
  c = c.replace(/^Democratic Republic of the\s+/i, '');
  c = c.replace(/^Democratic Republic of\s+/i, '');
  c = c.replace(/^Russian Federation/i, 'Russia');
  c = c.replace(/^Syrian Arab Republic/i, 'Syria');
  c = c.replace(/^Iran, Islamic Republic of/i, 'Iran');
  c = c.replace(/^Islamic Republic of Iran/i, 'Iran');
  c = c.replace(/^Bolivia, Plurinational State of/i, 'Bolivia');
  c = c.replace(/^Venezuela, Bolivarian Republic of/i, 'Venezuela');
  c = c.replace(/^Korea, Republic of/i, 'South Korea');
  c = c.replace(/^Korea, Democratic People's Republic of/i, 'North Korea');
  c = c.replace(/^Taiwan, Province of China/i, 'Taiwan');
  c = c.replace(/^Lao People's Democratic Republic/i, 'Laos');
  c = c.replace(/^Viet Nam/i, 'Vietnam');
  return c;
}

export async function fetchRadioBrowserStations(options: {
  limit?: number;
  offset?: number;
  name?: string;
  country?: string;
  tag?: string;
}): Promise<RadioStation[]> {
  const limit = options.limit ?? 40;
  const offset = options.offset ?? 0;

  // 1. Try server-verified active stations endpoint first to guarantee working streams
  if (options.country && options.country !== 'All Countries') {
    try {
      const qCountry = cleanCountryName(options.country);
      const vParams = new URLSearchParams({
        country: qCountry,
        limit: limit.toString(),
      });
      if (options.tag && options.tag !== 'All Genres') {
        vParams.append('tag', options.tag);
      }
      const vRes = await fetch(`/api/verified-stations?${vParams.toString()}`);
      if (vRes.ok) {
        const vJson = await vRes.json();
        if (Array.isArray(vJson.stations) && vJson.stations.length > 0) {
          return vJson.stations.map((s: RadioBrowserStation, idx: number) => {
            const lat = 20 + ((idx * 7) % 50) - 25;
            const lng = -40 + ((idx * 23) % 300) - 150;
            const primaryTag = s.tags ? s.tags.split(',')[0].trim() : 'Live';
            const cleanedCountry = cleanCountryName(s.country) || qCountry;
            return {
              id: s.stationuuid || `station-${idx}`,
              frequency: `${(87.5 + (idx % 20) * 0.8).toFixed(1)} MHz`,
              freqNumeric: Number((87.5 + (idx % 20) * 0.8).toFixed(1)),
              name: s.name || 'Live FM Station',
              city: s.state || cleanedCountry || 'Live Broadcast',
              country: cleanedCountry,
              region: 'Global',
              lat,
              lng,
              coordLabel: `${Math.abs(lat).toFixed(2)}° N, ${Math.abs(lng).toFixed(2)}° E`,
              showTitle: primaryTag ? `${primaryTag} Session` : 'Live Broadcast Session',
              host: s.language || 'Resident DJ',
              genre: primaryTag || 'Live',
              bitrate: s.bitrate ? `${s.bitrate} kbps ${s.codec || 'MP3'}` : '320 kbps MP3',
              schedule: '24/7 Live Stream',
              description: `Verified active broadcast from ${s.state || cleanedCountry}.`,
              image: s.favicon && s.favicon.startsWith('https://') ? s.favicon : '',
              imageAlt: `${s.name} live broadcast booth`,
              fallbackGradient: 'from-slate-900 via-zinc-900 to-blue-950',
              url_resolved: s.url_resolved,
              favicon: s.favicon && s.favicon.startsWith('https://') ? s.favicon : '',
              tags: s.tags || '',
              sound: {
                bpm: 96,
                chords: [
                  [261.63, 329.63, 392.0, 493.88],
                  [220.0, 261.63, 329.63, 392.0],
                  [174.61, 220.0, 261.63, 329.63],
                  [196.0, 246.94, 293.66, 349.23],
                ],
                arpScale: [523.25, 587.33, 659.25, 783.99, 987.77],
                waveform: 'triangle' as OscillatorType,
                filterCutoff: 1200,
                grooveStyle: 'ambient' as const,
              },
            };
          });
        }
      }
    } catch {
      // Fallback below
    }
  }

  const params = new URLSearchParams({
    limit: limit.toString(),
    offset: offset.toString(),
    hidebroken: 'true',
    order: 'votes',
    reverse: 'true',
  });

  if (options.name && options.name.trim()) {
    params.append('name', options.name.trim());
  }
  if (options.country && options.country !== 'All Countries') {
    params.append('country', cleanCountryName(options.country));
  }
  if (options.tag && options.tag !== 'All Genres') {
    params.append('tag', options.tag);
  }

  try {
    const res = await fetch(`https://de1.api.radio-browser.info/json/stations/search?${params.toString()}`);
    if (!res.ok) throw new Error('Failed to fetch from Radio-Browser API');
    const data: RadioBrowserStation[] = await res.json();

    // Filter so only stations where url_resolved starts with http or https are displayed
    const secureStations = data.filter((s) => s.url_resolved && (s.url_resolved.startsWith('https://') || s.url_resolved.startsWith('http://')));

    return secureStations.map((s, idx) => {
      const lat = 20 + (idx * 7) % 50 - 25;
      const lng = -40 + (idx * 23) % 300 - 150;
      const primaryTag = s.tags ? s.tags.split(',')[0].trim() : 'Ambient';
      const cleanedCountry = cleanCountryName(s.country);
      return {
        id: s.stationuuid || `station-${idx}`,
        frequency: `${(87.5 + (idx % 20) * 0.8).toFixed(1)} MHz`,
        freqNumeric: Number((87.5 + (idx % 20) * 0.8).toFixed(1)),
        name: s.name || 'Global FM Station',
        city: s.state || cleanedCountry || 'Global Stream',
        country: cleanedCountry || 'International',
        region: 'Global',
        lat,
        lng,
        coordLabel: `${lat.toFixed(2)}° N, ${lng.toFixed(2)}° E`,
        showTitle: primaryTag ? `${primaryTag} Session` : 'Live Broadcast Session',
        host: s.language || 'Resident DJ',
        genre: primaryTag || 'Ambient & Live',
        bitrate: s.bitrate ? `${s.bitrate} kbps ${s.codec || 'AAC'}` : '320 kbps AAC',
        schedule: '24/7 Live Relay',
        description: `Independent live broadcast from ${s.state || cleanedCountry}. Streamed via secure HTTPS relay.`,
        image: s.favicon && s.favicon.startsWith('https://') ? s.favicon : '',
        imageAlt: `${s.name} live broadcast booth`,
        fallbackGradient: 'from-slate-900 via-zinc-900 to-blue-950',
        url_resolved: s.url_resolved,
        favicon: s.favicon && s.favicon.startsWith('https://') ? s.favicon : '',
        tags: s.tags || '',
        sound: {
          bpm: 96,
          chords: [
            [261.63, 329.63, 392.0, 493.88],
            [220.0, 261.63, 329.63, 392.0],
            [174.61, 220.0, 261.63, 329.63],
            [196.0, 246.94, 293.66, 349.23],
          ],
          arpScale: [523.25, 587.33, 659.25, 783.99, 987.77],
          waveform: 'triangle',
          filterCutoff: 1200,
          grooveStyle: 'ambient',
        },
      };
    });
  } catch (err) {
    console.error('Radio-Browser fetch error:', err);
    return [];
  }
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
    url_resolved: 'https://cast1.torontocast.com:2160/stream',
    favicon: '',
    tags: 'ambient,synth,tokyo,japan',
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
    url_resolved: 'https://stream.radioparadise.com/mp3-128',
    favicon: '',
    tags: 'dub,breakbeat,london,uk',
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
];

export function getStationLocalTime(station: { country?: string; lng?: number }): string {
  try {
    const countryOffsets: Record<string, number> = {
      Japan: 9,
      'United Kingdom': 0,
      'Great Britain': 0,
      'United States': -5,
      USA: -5,
      Germany: 1,
      France: 1,
      Brazil: -3,
      India: 5.5,
      'South Korea': 9,
      Australia: 10,
      Canada: -5,
      Italy: 1,
      Spain: 1,
      Kenya: 3,
      Argentina: -3,
      Mexico: -6,
      'South Africa': 2,
      China: 8,
      Russia: 3,
    };

    let offset = station.country ? countryOffsets[station.country] : undefined;
    if (offset === undefined && station.lng !== undefined) {
      offset = Math.round((station.lng / 15) * 2) / 2;
    }
    if (offset === undefined) offset = 0;

    const now = new Date();
    const utc = now.getTime() + now.getTimezoneOffset() * 60000;
    const localDate = new Date(utc + 3600000 * offset);
    return localDate.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit', hour12: true });
  } catch {
    return new Date().toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit', hour12: true });
  }
}

