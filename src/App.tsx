import React, { useCallback, useEffect, useRef, useState } from 'react';

// ============================================================================
// GLOBAL STYLES, DESIGN TOKENS & KEYFRAMES
// ============================================================================

const GLOBAL_STYLES = `
@import url('https://fonts.googleapis.com/css2?family=Instrument+Serif:ital@0;1&family=Inter:wght@300;400;500;600;700&display=swap');

:root {
  --bg: 0 0% 4%;
  --surface: 0 0% 8%;
  --text: 0 0% 96%;
  --muted: 0 0% 53%;
  --stroke: 0 0% 12%;
  --accent: 0 0% 96%;
  --font-body: 'Inter', -apple-system, BlinkMacSystemFont, sans-serif;
  --font-display: 'Instrument Serif', Georgia, serif;
}

*, *::before, *::after {
  box-sizing: border-box;
}

html {
  scroll-behavior: smooth;
  background-color: hsl(var(--bg));
  color: hsl(var(--text));
}

body, #root {
  margin: 0;
  padding: 0;
  background-color: hsl(var(--bg));
  color: hsl(var(--text));
  font-family: var(--font-body);
  -webkit-font-smoothing: antialiased;
  -moz-osx-font-smoothing: grayscale;
}

/* Custom Token Utilities (guaranteed across preview & production builds) */
.font-body { font-family: var(--font-body); }
.font-display { font-family: var(--font-display); }

.bg-bg { background-color: hsl(var(--bg)); }
.bg-surface { background-color: hsl(var(--surface)); }
.bg-text-primary { background-color: hsl(var(--text)); }
.bg-stroke { background-color: hsl(var(--stroke)); }

.text-bg { color: hsl(var(--bg)); }
.text-text-primary { color: hsl(var(--text)); }
.text-muted { color: hsl(var(--muted)); }

.border-stroke { border-color: hsl(var(--stroke)); }

/* Accent Gradient */
.accent-gradient {
  background: linear-gradient(90deg, #89AACC 0%, #4E85BF 100%);
}

.accent-gradient-reverse {
  background: linear-gradient(270deg, #89AACC 0%, #4E85BF 100%);
}

.accent-gradient-animated {
  background: linear-gradient(90deg, #89AACC, #4E85BF, #A8C6E4, #4E85BF, #89AACC);
  background-size: 250% 250%;
  animation: gradient-shift 6s ease infinite;
}

/* Halftone Overlay */
.halftone-overlay {
  background-image: radial-gradient(circle, #000 1px, transparent 1px);
  background-size: 4px 4px;
}

/* Keyframes */
@keyframes scroll-down {
  0% { transform: translateY(-100%); }
  100% { transform: translateY(200%); }
}

.animate-scroll-down {
  animation: scroll-down 1.5s ease-in-out infinite;
}

@keyframes role-fade-in {
  0% {
    opacity: 0;
    transform: translateY(8px);
  }
  100% {
    opacity: 1;
    transform: translateY(0);
  }
}

.animate-role-fade-in {
  animation: role-fade-in 0.4s ease-out forwards;
}

@keyframes gradient-shift {
  0% { background-position: 0% 50%; }
  50% { background-position: 100% 50%; }
  100% { background-position: 0% 50%; }
}

@keyframes loader-word-in {
  0% {
    opacity: 0;
    transform: translateY(20px);
  }
  18% {
    opacity: 1;
    transform: translateY(0);
  }
  82% {
    opacity: 1;
    transform: translateY(0);
  }
  100% {
    opacity: 0;
    transform: translateY(-20px);
  }
}

.animate-loader-word {
  animation: loader-word-in 900ms cubic-bezier(0.25, 0.1, 0.25, 1) forwards;
}

@keyframes loader-label-in {
  0% {
    opacity: 0;
    transform: translateY(-20px);
  }
  100% {
    opacity: 1;
    transform: translateY(0);
  }
}

.animate-loader-label {
  animation: loader-label-in 0.7s cubic-bezier(0.25, 0.1, 0.25, 1) forwards;
}

@keyframes marquee-scroll {
  0% { transform: translate3d(0, 0, 0); }
  100% { transform: translate3d(-50%, 0, 0); }
}

.animate-marquee-40s {
  display: flex;
  width: max-content;
  animation: marquee-scroll 40s linear infinite;
}

.animate-marquee-40s:hover {
  animation-play-state: paused;
}

@keyframes modal-fade {
  from { opacity: 0; }
  to { opacity: 1; }
}

@keyframes modal-rise {
  from {
    opacity: 0;
    transform: translateY(18px) scale(0.97);
  }
  to {
    opacity: 1;
    transform: translateY(0) scale(1);
  }
}

.modal-fade { animation: modal-fade 0.22s ease-out forwards; }
.modal-rise { animation: modal-rise 0.3s cubic-bezier(0.22, 1, 0.36, 1) forwards; }

/* Subtle Hero Entrance Curves (matching GSAP power3.out) */
.hero-name-hidden {
  opacity: 0;
  transform: translateY(50px);
}
.hero-name-visible {
  opacity: 1;
  transform: translateY(0);
  transition: opacity 1.2s cubic-bezier(0.215, 0.61, 0.355, 1) 0.1s,
              transform 1.2s cubic-bezier(0.215, 0.61, 0.355, 1) 0.1s;
}

.hero-blur-hidden {
  opacity: 0;
  filter: blur(10px);
  transform: translateY(20px);
}
.hero-blur-visible {
  opacity: 1;
  filter: blur(0px);
  transform: translateY(0);
}
`;

// ============================================================================
// TYPES & PORTFOLIO DATA (NIRAV CHANCHIYA — NIRAVCREATIVE)
// ============================================================================

const HLS_STREAM_URL =
  'https://stream.mux.com/Aa02T7oM1wH5Mk5EEVDYhbZ1ChcdhRsS2m1NYyx4Ua1g.m3u8';

const HERO_PORTRAIT_URL =
  'https://i.ibb.co/nMY6sytJ/IMG-20261216-001139.png';

const RESUME_IMAGE_URL =
  'https://i.ibb.co/BK6d5rdS/RESUME-2026.jpg';

interface Artwork {
  title: string;
  src: string;
  category: string;
  tools: string;
}

interface FeaturedProject {
  id: string;
  title: string;
  category: string;
  year: string;
  colSpan: string;
  cover: string;
  summary: string;
  deliverables: string[];
  tools: string[];
  gallery: Artwork[];
}

interface JournalEntry {
  id: string;
  title: string;
  category: string;
  readTime: string;
  date: string;
  image: string;
  excerpt: string;
  body: string[];
}

const FEATURED_PROJECTS: FeaturedProject[] = [
  {
    id: 'footwear-ads',
    title: 'Footwear Motion',
    category: 'Client & Concept',
    year: '2025',
    colSpan: 'md:col-span-7',
    cover: 'https://i.ibb.co/nsJDSWJy/WORK-PORTFOLIO.jpg',
    summary:
      'A high-energy sneaker marketing series combining bold typography, dynamic studio lighting, and crisp product cutouts across promotional social media ads and e-commerce web hero banners.',
    deliverables: [
      'Product Launch Social Ads',
      'E-Commerce Hero Banners',
      'Promotional Discount Creatives',
    ],
    tools: ['Adobe Photoshop', 'Adobe Illustrator', 'Typography'],
    gallery: [
      {
        title: 'Nike Zoom Structure — Sports Campaign',
        src: 'https://i.ibb.co/nsJDSWJy/WORK-PORTFOLIO.jpg',
        category: 'Sports Ad',
        tools: 'Photoshop · Typography',
      },
      {
        title: 'New Arrival Sneakers — 50% Off Promo',
        src: 'https://i.ibb.co/t10TWzD/post-3.jpg',
        category: 'Social Campaign',
        tools: 'Photoshop · Illustrator',
      },
      {
        title: 'Nike Air Jordan — Sneaker UI Hero Banner',
        src: 'https://i.ibb.co/n85pwm87/Whats-App-Image-2024-03-25-at-10-31-19-184e954a.jpg',
        category: 'Web Hero Banner',
        tools: 'Photoshop · UI Graphics',
      },
    ],
  },
  {
    id: 'commercial-campaigns',
    title: 'Commercial & Real Estate',
    category: 'Commercial',
    year: '2025',
    colSpan: 'md:col-span-5',
    cover: 'https://i.ibb.co/3969tJ8w/3bhk-poster-design.png',
    summary:
      'Conversion-focused campaign posters spanning luxury real estate pre-bookings, cafe combo offers, and editorial split-typography covers designed for instant visual clarity and high engagement.',
    deliverables: [
      'Real Estate Pre-Booking Poster',
      'Cafe Combo Social Media Creative',
      'Editorial Split-Typography Cover',
    ],
    tools: ['Adobe Photoshop', 'Adobe Illustrator', 'Layout Systems'],
    gallery: [
      {
        title: 'Aurelia Residences — 3BHK Real Estate Poster',
        src: 'https://i.ibb.co/3969tJ8w/3bhk-poster-design.png',
        category: 'Real Estate Print',
        tools: 'Photoshop · Layout Design',
      },
      {
        title: 'Weekend Combo — Cold Coffee & Sandwich Ad',
        src: 'https://i.ibb.co/GQcGqKj1/new-portfolio-2027.jpg',
        category: 'Hospitality Ad',
        tools: 'Photoshop · Illustrator',
      },
      {
        title: 'Work Hard Dream Big — Typography Cover',
        src: 'https://i.ibb.co/77tzTV1/Whats-App-Image-2024-03-25-at-10-31-19-a7ca2355.jpg',
        category: 'Editorial Cover',
        tools: 'Photoshop · Typography',
      },
    ],
  },
  {
    id: 'photo-manipulation',
    title: 'Human Perspective',
    category: 'Photo Manipulation & Tributes',
    year: '2024',
    colSpan: 'md:col-span-5',
    cover: 'https://i.ibb.co/ycMhYmNf/odi-no-1.jpg',
    summary:
      'Cinematic photo-manipulation compositions and cultural tribute artworks crafted with atmospheric lighting, custom compositing, depth, and expressive typography for sports milestones and national occasions.',
    deliverables: [
      'Sports Milestone Poster',
      'National Tribute Creatives',
      'Festival Greeting Visuals',
    ],
    tools: ['Adobe Photoshop', 'Compositing', 'Color Grading'],
    gallery: [
      {
        title: 'ICC No.1 ODI Batsman — Photo Manipulation',
        src: 'https://i.ibb.co/ycMhYmNf/odi-no-1.jpg',
        category: 'Sports Manipulation',
        tools: 'Photoshop · Color Grading',
      },
      {
        title: "International Men's Day — Legends Tribute",
        src: 'https://i.ibb.co/20rBDZ7Y/mens-day-post3.jpg',
        category: 'Tribute Artwork',
        tools: 'Photoshop · Compositing',
      },
      {
        title: "International Men's Day — Soldiers Tribute",
        src: 'https://i.ibb.co/5hcRD16h/mens-day-post.jpg',
        category: 'Tribute Artwork',
        tools: 'Photoshop · Atmospheric Blend',
      },
      {
        title: 'Guru Nanak Jayanti — Festival Greeting',
        src: 'https://i.ibb.co/prrY9x1P/guru-nanak-jayanti.jpg',
        category: 'Festival Creative',
        tools: 'Photoshop · Illustrator',
      },
    ],
  },
  {
    id: 'brand-identity',
    title: 'Brand Identity',
    category: 'Nirav Furniture Campaign',
    year: '2025',
    colSpan: 'md:col-span-7',
    cover: 'https://i.ibb.co/vvKfqgkW/POST-4.jpg',
    summary:
      'A cohesive multi-post social media and seasonal campaign for Nirav Furniture blending minimalist architectural framing, festive concept art, and clean promotional hierarchy to drive inquiries and seasonal sales.',
    deliverables: [
      'New Arrivals 50% Off Hero Post',
      'Modern Furniture 40% Off Creative',
      'Festive Diwali Concept Manipulation',
    ],
    tools: ['Adobe Photoshop', 'Adobe Illustrator', 'Brand Direction'],
    gallery: [
      {
        title: 'Nirav Furniture — New Arrivals 50% Off',
        src: 'https://i.ibb.co/vvKfqgkW/POST-4.jpg',
        category: 'Brand Campaign',
        tools: 'Photoshop · Brand Direction',
      },
      {
        title: 'Nirav Furniture — Modern Furniture 40% Off',
        src: 'https://i.ibb.co/Xm4VFWG/post.jpg',
        category: 'Promotional Ad',
        tools: 'Photoshop · Layout Systems',
      },
      {
        title: 'Nirav Furniture — Happy Diwali Concept Creative',
        src: 'https://i.ibb.co/b5pn4Pfc/diwali-post.jpg',
        category: 'Festive Concept Art',
        tools: 'Photoshop · Manipulation',
      },
    ],
  },
];

const JOURNAL_ENTRIES: JournalEntry[] = [
  {
    id: 'typography-hierarchy',
    title: 'Mastering Typography & Visual Hierarchy in Scroll-Stopping Ad Creatives',
    category: 'Typography',
    readTime: '4 min read',
    date: 'Nov 2025',
    image:
      'https://i.ibb.co/77tzTV1/Whats-App-Image-2024-03-25-at-10-31-19-a7ca2355.jpg',
    excerpt:
      'How intentional contrast between display headlines and structured micro-copy guides the viewer from first glance to action in under two seconds.',
    body: [
      'Every high-performing social media poster or editorial cover obeys a simple visual rhythm: one unmistakable focal anchor, a secondary supporting statement, and a frictionless call to action.',
      'Across footwear launches and commercial campaigns, pairing heavy geometric sans-serifs with contrasting weights creates immediate tension without cluttering the canvas. Negative space is not empty space — it is the breathing room that makes a product feel premium.',
      'Before exporting any final creative, I run a 10% thumbnail test: if the main message and offer remain readable at tiny mobile scale, the layout hierarchy is doing its job.',
    ],
  },
  {
    id: 'cinematic-compositing',
    title: 'Lighting, Rim Highlights & Atmospheric Depth in Photo Manipulation',
    category: 'Compositing',
    readTime: '5 min read',
    date: 'Sep 2025',
    image: 'https://i.ibb.co/ycMhYmNf/odi-no-1.jpg',
    excerpt:
      'Turning separate stock photographs into a unified cinematic poster by matching light direction, shadows, and cohesive color grading.',
    body: [
      'A convincing photo manipulation rarely depends on complex cutouts alone — it lives or dies by consistent lighting. When building sports milestones or national tribute posters, every layer must share the same primary light source and shadow temperature.',
      'My workflow in Adobe Photoshop starts by locking the silhouette and atmospheric depth using tonal values in black and white. Once foreground, midground, and background separate cleanly, subtle rim lights and color lookup tables tie the entire frame together.',
      'That final 15% of tonal polish — matching grain, ambient bounce light, and micro-shadows — is what elevates a composite into artwork people remember and share.',
    ],
  },
  {
    id: 'real-estate-posters',
    title: 'Designing Conversion-Ready Real Estate & Commercial Brand Posters',
    category: 'Print & Layout',
    readTime: '3 min read',
    date: 'Jun 2025',
    image: 'https://i.ibb.co/3969tJ8w/3bhk-poster-design.png',
    excerpt:
      'Balancing architectural elegance with clear amenities, pre-booking details, and crisp CMYK print readiness.',
    body: [
      'Real estate and hospitality clients often need to communicate a lot of information — locations, pricing offers, amenities, and contact numbers — without losing a refined, aspirational feel.',
      'By anchoring the composition on a clean grid system in Illustrator and InDesign, architectural photography stays the hero while structured badges and crisp typographic alignment organize every detail cleanly.',
      'Delivering both web-optimized RGB social assets and press-ready CMYK layouts ensures a brand looks identical from Instagram feeds to physical outdoor hoardings.',
    ],
  },
  {
    id: 'colour-science-print',
    title: 'Colour Science & Craft: Moving Seamlessly Across Photoshop, Illustrator & CorelDRAW',
    category: 'Design Craft',
    readTime: '4 min read',
    date: 'Mar 2025',
    image: 'https://i.ibb.co/b5pn4Pfc/diwali-post.jpg',
    excerpt:
      'Lessons from formal training in Graphic & Print Design and two years of independent freelance work with Indian brands.',
    body: [
      'Choosing the right tool for each phase of a campaign saves hours and elevates quality. I rely on Adobe Photoshop for retouching and photo manipulation, Adobe Illustrator for crisp vector marks and iconography, Adobe InDesign for multi-page editorial layouts, and CorelDRAW for precision print production.',
      'Understanding colour science — how warm festive palettes evoke celebration while monochrome dark surfaces communicate luxury — allows every seasonal campaign like Diwali creatives to stay unmistakably aligned with the brand identity.',
      'Two years of freelancing under NiravCreative have taught me that technical skill matters most when paired with clear client communication and reliable turnaround.',
    ],
  },
];

const EXPLORATION_ITEMS: Array<Artwork & { rotation: number }> = [
  {
    title: "International Men's Day — Legends Tribute",
    src: 'https://i.ibb.co/20rBDZ7Y/mens-day-post3.jpg',
    category: 'Tribute Manipulation',
    tools: 'Adobe Photoshop',
    rotation: -4,
  },
  {
    title: 'Nike Air Jordan — Sneaker Hero Banner',
    src: 'https://i.ibb.co/n85pwm87/Whats-App-Image-2024-03-25-at-10-31-19-184e954a.jpg',
    category: 'UI & Web Graphic',
    tools: 'Photoshop · Illustrator',
    rotation: 3.5,
  },
  {
    title: 'Weekend Combo — Cafe Social Ad',
    src: 'https://i.ibb.co/GQcGqKj1/new-portfolio-2027.jpg',
    category: 'Social Media Ad',
    tools: 'Adobe Photoshop',
    rotation: 2.5,
  },
  {
    title: "International Men's Day — Soldiers Tribute",
    src: 'https://i.ibb.co/5hcRD16h/mens-day-post.jpg',
    category: 'Composite Art',
    tools: 'Photoshop · Color Grading',
    rotation: -3,
  },
  {
    title: 'Nirav Furniture — Happy Diwali Creative',
    src: 'https://i.ibb.co/b5pn4Pfc/diwali-post.jpg',
    category: 'Festive Concept Art',
    tools: 'Photoshop · Brand Direction',
    rotation: -2.5,
  },
  {
    title: 'Guru Nanak Jayanti — Festival Greeting',
    src: 'https://i.ibb.co/prrY9x1P/guru-nanak-jayanti.jpg',
    category: 'Festival Design',
    tools: 'Photoshop · Illustrator',
    rotation: 4,
  },
];

const STATS = [
  {
    value: '2+',
    label: 'Years Freelance Experience',
    sublabel: '2023 – 2025 · NiravCreative',
  },
  {
    value: '13+',
    label: 'Featured Design Works',
    sublabel: 'Campaigns, Print & Manipulation',
  },
  {
    value: 'A+',
    label: 'Certified Graphic Designer',
    sublabel: 'Kalapurnam Institute · Outstanding',
  },
];

const ROLES = [
  'Graphic Designer',
  'Brand Designer',
  'Visual Artist',
  'Freelancer',
];

// ============================================================================
// INLINE SVG ICONS (ZERO EXTERNAL DEPENDENCIES)
// ============================================================================

const ArrowRightIcon: React.FC<{ className?: string }> = ({
  className = 'w-4 h-4',
}) => (
  <svg
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth={1.75}
    strokeLinecap="round"
    strokeLinejoin="round"
    className={className}
    aria-hidden="true"
  >
    <path d="M5 12h14" />
    <path d="m13 5 7 7-7 7" />
  </svg>
);

const ArrowUpRightIcon: React.FC<{ className?: string }> = ({
  className = 'w-4 h-4',
}) => (
  <svg
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth={1.75}
    strokeLinecap="round"
    strokeLinejoin="round"
    className={className}
    aria-hidden="true"
  >
    <path d="M7 7h10v10" />
    <path d="M7 17 17 7" />
  </svg>
);

const CloseIcon: React.FC<{ className?: string }> = ({
  className = 'w-5 h-5',
}) => (
  <svg
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth={1.75}
    strokeLinecap="round"
    strokeLinejoin="round"
    className={className}
    aria-hidden="true"
  >
    <path d="M18 6 6 18" />
    <path d="m6 6 12 12" />
  </svg>
);

const CopyIcon: React.FC<{ className?: string }> = ({
  className = 'w-4 h-4',
}) => (
  <svg
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth={1.75}
    strokeLinecap="round"
    strokeLinejoin="round"
    className={className}
    aria-hidden="true"
  >
    <rect width="14" height="14" x="8" y="8" rx="2" />
    <path d="M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2" />
  </svg>
);

const CheckIcon: React.FC<{ className?: string }> = ({
  className = 'w-4 h-4',
}) => (
  <svg
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth={2}
    strokeLinecap="round"
    strokeLinejoin="round"
    className={className}
    aria-hidden="true"
  >
    <path d="M20 6 9 17l-5-5" />
  </svg>
);

// ============================================================================
// HLS VIDEO BACKGROUND COMPONENT (DYNAMIC CDN LOADER + NATIVE FALLBACK)
// ============================================================================

declare global {
  interface Window {
    Hls?: {
      isSupported: () => boolean;
      new (config?: Record<string, unknown>): {
        loadSource: (url: string) => void;
        attachMedia: (video: HTMLVideoElement) => void;
        destroy: () => void;
        on: (event: string, cb: (...args: unknown[]) => void) => void;
      };
      Events?: {
        MANIFEST_PARSED: string;
      };
    };
  }
}

let hlsScriptPromise: Promise<void> | null = null;

function ensureHlsScript(): Promise<void> {
  if (typeof window === 'undefined') return Promise.resolve();
  if (window.Hls) return Promise.resolve();
  if (hlsScriptPromise) return hlsScriptPromise;

  hlsScriptPromise = new Promise((resolve) => {
    const existing = document.querySelector<HTMLScriptElement>(
      'script[data-hls-cdn="true"]'
    );
    if (existing) {
      existing.addEventListener('load', () => resolve(), { once: true });
      existing.addEventListener('error', () => resolve(), { once: true });
      return;
    }

    const script = document.createElement('script');
    script.src = 'https://cdn.jsdelivr.net/npm/hls.js@1.5.15/dist/hls.min.js';
    script.async = true;
    script.dataset.hlsCdn = 'true';
    script.onload = () => resolve();
    script.onerror = () => resolve();
    document.head.appendChild(script);
  });

  return hlsScriptPromise;
}

interface HlsVideoBackgroundProps {
  src: string;
  flipped?: boolean;
  overlayClassName?: string;
}

const HlsVideoBackground: React.FC<HlsVideoBackgroundProps> = ({
  src,
  flipped = false,
  overlayClassName = 'bg-black/20',
}) => {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const [videoReady, setVideoReady] = useState(false);

  useEffect(() => {
    let isMounted = true;
    let hlsInstance: { destroy: () => void } | null = null;
    const video = videoRef.current;
    if (!video) return;

    const tryPlay = () => {
      video.play().catch(() => {
        // Autoplay may be blocked by browser policy; atmospheric fallback stays visible
      });
    };

    const init = async () => {
      await ensureHlsScript();
      if (!isMounted || !videoRef.current) return;

      const HlsCtor = window.Hls;
      if (HlsCtor && HlsCtor.isSupported()) {
        const hls = new HlsCtor({
          enableWorker: true,
          lowLatencyMode: false,
        });
        hlsInstance = hls;
        hls.loadSource(src);
        hls.attachMedia(video);
        const manifestEvent =
          HlsCtor.Events?.MANIFEST_PARSED || 'hlsManifestParsed';
        hls.on(manifestEvent, () => {
          tryPlay();
        });
      } else if (video.canPlayType('application/vnd.apple.mpegurl')) {
        video.src = src;
        video.addEventListener('loadedmetadata', tryPlay, { once: true });
      }
    };

    init();

    return () => {
      isMounted = false;
      if (hlsInstance) {
        try {
          hlsInstance.destroy();
        } catch {
          // Ignore cleanup errors
        }
      }
    };
  }, [src]);

  return (
    <div className="absolute inset-0 overflow-hidden pointer-events-none select-none">
      {/* Subtle atmospheric dark-blue fallback glow beneath video */}
      <div
        className="absolute inset-0"
        style={{
          background: flipped
            ? 'radial-gradient(ellipse 80% 60% at 50% 100%, rgba(78,133,191,0.16), rgba(10,10,10,0.95) 70%)'
            : 'radial-gradient(ellipse 75% 55% at 50% 30%, rgba(137,170,204,0.14), rgba(10,10,10,0.96) 72%)',
        }}
      />

      <video
        ref={videoRef}
        autoPlay
        muted
        loop
        playsInline
        onCanPlay={() => setVideoReady(true)}
        className={`absolute top-1/2 left-1/2 min-w-full min-h-full w-auto h-auto object-cover -translate-x-1/2 -translate-y-1/2 transition-opacity duration-1000 ${
          videoReady ? 'opacity-100' : 'opacity-0'
        } ${flipped ? 'scale-y-[-1]' : ''}`}
      />

      {/* Darkening Overlay */}
      <div className={`absolute inset-0 ${overlayClassName}`} />
    </div>
  );
};

// ============================================================================
// SCROLL REVEAL WRAPPER (MATCHING FRAMER MOTION whileInView)
// ============================================================================

interface RevealProps {
  children: React.ReactNode;
  className?: string;
  delay?: number;
  y?: number;
}

const Reveal: React.FC<RevealProps> = ({
  children,
  className = '',
  delay = 0,
  y = 30,
}) => {
  const ref = useRef<HTMLDivElement | null>(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el || typeof IntersectionObserver === 'undefined') {
      setVisible(true);
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setVisible(true);
          observer.disconnect();
        }
      },
      { rootMargin: '-80px 0px', threshold: 0.05 }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  return (
    <div
      ref={ref}
      className={className}
      style={{
        opacity: visible ? 1 : 0,
        transform: visible ? 'translate3d(0, 0, 0)' : `translate3d(0, ${y}px, 0)`,
        transition: `opacity 1s cubic-bezier(0.25, 0.1, 0.25, 1) ${delay}s, transform 1s cubic-bezier(0.25, 0.1, 0.25, 1) ${delay}s`,
        willChange: visible ? 'auto' : 'opacity, transform',
      }}
    >
      {children}
    </div>
  );
};

// ============================================================================
// SECTION 1: LOADING SCREEN
// ============================================================================

interface LoadingScreenProps {
  onComplete: () => void;
}

const LOADER_WORDS = ['Design', 'Create', 'Inspire'];

const LoadingScreen: React.FC<LoadingScreenProps> = ({ onComplete }) => {
  const [count, setCount] = useState(0);
  const [wordIndex, setWordIndex] = useState(0);
  const [isExiting, setIsExiting] = useState(false);

  useEffect(() => {
    document.body.style.overflow = 'hidden';

    const duration = 2700;
    const startTime = performance.now();
    let rafId = 0;
    let doneTimer: number | undefined;
    let fadeTimer: number | undefined;

    const tick = (now: number) => {
      const elapsed = now - startTime;
      const progress = Math.min(1, elapsed / duration);
      // Slight ease-out curve for smooth visual feel
      const nextCount = Math.min(100, Math.round(progress * 100));
      setCount(nextCount);

      if (progress < 1) {
        rafId = window.requestAnimationFrame(tick);
      } else {
        fadeTimer = window.setTimeout(() => {
          setIsExiting(true);
        }, 200);
        doneTimer = window.setTimeout(() => {
          document.body.style.overflow = '';
          onComplete();
        }, 480);
      }
    };

    rafId = window.requestAnimationFrame(tick);

    const wordInterval = window.setInterval(() => {
      setWordIndex((prev) => (prev + 1) % LOADER_WORDS.length);
    }, 900);

    return () => {
      window.cancelAnimationFrame(rafId);
      window.clearInterval(wordInterval);
      if (fadeTimer) window.clearTimeout(fadeTimer);
      if (doneTimer) window.clearTimeout(doneTimer);
      document.body.style.overflow = '';
    };
  }, [onComplete]);

  return (
    <div
      className={`fixed inset-0 z-[9999] bg-bg flex flex-col justify-between p-6 sm:p-10 md:p-14 transition-opacity duration-300 ${
        isExiting ? 'opacity-0 pointer-events-none' : 'opacity-100'
      }`}
    >
      {/* Top-Left Label */}
      <div className="flex items-center justify-between">
        <span className="text-xs text-muted uppercase tracking-[0.3em] animate-loader-label">
          Portfolio
        </span>
        <span className="text-xs text-muted uppercase tracking-[0.3em] animate-loader-label">
          NiravCreative &apos;26
        </span>
      </div>

      {/* Center Rotating Words */}
      <div className="flex items-center justify-center overflow-hidden py-4">
        <span
          key={wordIndex}
          className="text-4xl md:text-6xl lg:text-7xl font-display italic text-text-primary/80 animate-loader-word"
        >
          {LOADER_WORDS[wordIndex]}
        </span>
      </div>

      {/* Bottom Counter & Progress Bar */}
      <div className="flex flex-col gap-5">
        <div className="flex justify-end">
          <span className="text-6xl md:text-8xl lg:text-9xl font-display text-text-primary tabular-nums leading-none">
            {String(count).padStart(3, '0')}
          </span>
        </div>

        <div className="w-full h-[3px] bg-stroke/50 overflow-hidden rounded-full">
          <div
            className="h-full w-full accent-gradient origin-left"
            style={{
              transform: `scaleX(${count / 100})`,
              boxShadow: '0 0 8px rgba(137, 170, 204, 0.35)',
              transition: 'transform 60ms linear',
            }}
          />
        </div>
      </div>
    </div>
  );
};

// ============================================================================
// FLOATING PILL NAVBAR
// ============================================================================

interface NavbarProps {
  activeSection: 'home' | 'work' | 'resume';
  onOpenResume: () => void;
  onOpenContact: () => void;
}

const Navbar: React.FC<NavbarProps> = ({
  activeSection,
  onOpenResume,
  onOpenContact,
}) => {
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 100);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const scrollTo = (id: string) => {
    const el = document.getElementById(id);
    if (el) el.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <header className="fixed top-0 left-0 right-0 z-50 flex justify-center pt-4 md:pt-6 px-4 pointer-events-none">
      <nav
        aria-label="Primary Navigation"
        className={`pointer-events-auto inline-flex items-center rounded-full backdrop-blur-md border border-white/10 bg-surface/90 px-2 py-2 transition-shadow duration-300 ${
          scrolled ? 'shadow-md shadow-black/30' : ''
        }`}
      >
        {/* 1. Logo Circle ("NC") */}
        <button
          type="button"
          onClick={() => scrollTo('home')}
          aria-label="Scroll to top"
          className="group relative w-9 h-9 rounded-full p-[1.5px] transition-transform duration-300 hover:scale-110 cursor-pointer shrink-0"
        >
          <span className="absolute inset-0 rounded-full accent-gradient opacity-100 group-hover:opacity-0 transition-opacity duration-300" />
          <span className="absolute inset-0 rounded-full accent-gradient-reverse opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
          <span className="relative flex w-full h-full items-center justify-center rounded-full bg-bg font-display italic text-[13px] text-text-primary tracking-wide">
            NC
          </span>
        </button>

        {/* 2. Divider */}
        <span className="hidden sm:block w-px h-5 bg-stroke mx-2" />

        {/* 3. Nav Links */}
        <div className="inline-flex items-center gap-0.5 sm:gap-1 ml-1 sm:ml-0">
          <button
            type="button"
            onClick={() => scrollTo('home')}
            className={`text-xs sm:text-sm rounded-full px-3 sm:px-4 py-1.5 sm:py-2 transition-colors duration-200 cursor-pointer ${
              activeSection === 'home'
                ? 'text-text-primary bg-stroke/60'
                : 'text-muted hover:text-text-primary hover:bg-stroke/50'
            }`}
          >
            Home
          </button>

          <button
            type="button"
            onClick={() => scrollTo('work')}
            className={`text-xs sm:text-sm rounded-full px-3 sm:px-4 py-1.5 sm:py-2 transition-colors duration-200 cursor-pointer ${
              activeSection === 'work'
                ? 'text-text-primary bg-stroke/60'
                : 'text-muted hover:text-text-primary hover:bg-stroke/50'
            }`}
          >
            Work
          </button>

          <button
            type="button"
            onClick={onOpenResume}
            className={`text-xs sm:text-sm rounded-full px-3 sm:px-4 py-1.5 sm:py-2 transition-colors duration-200 cursor-pointer ${
              activeSection === 'resume'
                ? 'text-text-primary bg-stroke/60'
                : 'text-muted hover:text-text-primary hover:bg-stroke/50'
            }`}
          >
            Resume
          </button>
        </div>

        {/* 4. Divider */}
        <span className="w-px h-5 bg-stroke mx-1.5 sm:mx-2" />

        {/* 5. "Say hi ↗" Button with Gradient Hover Border Ring */}
        <button
          type="button"
          onClick={onOpenContact}
          className="group relative inline-flex items-center rounded-full cursor-pointer"
        >
          <span
            className="absolute rounded-full accent-gradient opacity-0 group-hover:opacity-100 transition-opacity duration-300"
            style={{ inset: '-2px' }}
          />
          <span className="relative inline-flex items-center gap-1 rounded-full bg-surface backdrop-blur-md text-xs sm:text-sm text-text-primary px-3 sm:px-4 py-1.5 sm:py-2">
            <span>Say hi</span>
            <span className="text-[11px] transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5">
              ↗
            </span>
          </span>
        </button>
      </nav>
    </header>
  );
};

// ============================================================================
// SECTION 2: HERO
// ============================================================================

interface HeroSectionProps {
  ready: boolean;
  onSeeWorks: () => void;
  onReachOut: () => void;
}

const HeroSection: React.FC<HeroSectionProps> = ({
  ready,
  onSeeWorks,
  onReachOut,
}) => {
  const [roleIndex, setRoleIndex] = useState(0);

  useEffect(() => {
    const timer = window.setInterval(() => {
      setRoleIndex((prev) => (prev + 1) % ROLES.length);
    }, 2000);
    return () => window.clearInterval(timer);
  }, []);

  const blurStyle = (delay: number): React.CSSProperties => ({
    transition: `opacity 1s cubic-bezier(0.215, 0.61, 0.355, 1) ${delay}s, filter 1s cubic-bezier(0.215, 0.61, 0.355, 1) ${delay}s, transform 1s cubic-bezier(0.215, 0.61, 0.355, 1) ${delay}s`,
  });

  return (
    <section
      id="home"
      className="relative min-h-screen w-full flex flex-col items-center justify-center overflow-hidden bg-bg px-6 pt-24 pb-20"
    >
      {/* HLS Video Background */}
      <HlsVideoBackground src={HLS_STREAM_URL} overlayClassName="bg-black/35" />

      {/* Bottom Fade */}
      <div className="pointer-events-none absolute inset-x-0 bottom-0 h-48 bg-gradient-to-t from-bg to-transparent z-[2]" />

      {/* Centered Content */}
      <div className="relative z-10 flex flex-col items-center text-center max-w-4xl mx-auto">
        {/* Eyebrow */}
        <p
          className={`text-xs text-muted uppercase tracking-[0.3em] mb-8 ${
            ready ? 'hero-blur-visible' : 'hero-blur-hidden'
          }`}
          style={blurStyle(0.3)}
        >
          COLLECTION &apos;26
        </p>

        {/* Display Name */}
        <h1
          className={`text-6xl sm:text-7xl md:text-8xl lg:text-9xl font-display italic leading-[0.9] tracking-tight text-text-primary mb-6 ${
            ready ? 'hero-name-visible' : 'hero-name-hidden'
          }`}
        >
          Nirav Chanchiya
        </h1>

        {/* Cycling Role Line */}
        <p
          className={`text-base sm:text-lg md:text-xl text-muted mb-5 ${
            ready ? 'hero-blur-visible' : 'hero-blur-hidden'
          }`}
          style={blurStyle(0.4)}
        >
          A{' '}
          <span
            key={roleIndex}
            className="font-display italic text-text-primary text-xl sm:text-2xl md:text-3xl animate-role-fade-in inline-block px-1"
          >
            {ROLES[roleIndex]}
          </span>{' '}
          based in Gujarat.
        </p>

        {/* Short Bio */}
        <p
          className={`text-sm md:text-base text-muted max-w-md mb-12 leading-relaxed ${
            ready ? 'hero-blur-visible' : 'hero-blur-hidden'
          }`}
          style={blurStyle(0.5)}
        >
          Crafting bold visuals, scroll-stopping campaigns, and unforgettable
          brand identities with colour science and sharp typographic systems.
        </p>

        {/* CTA Buttons */}
        <div
          className={`inline-flex flex-wrap items-center justify-center gap-4 ${
            ready ? 'hero-blur-visible' : 'hero-blur-hidden'
          }`}
          style={blurStyle(0.6)}
        >
          {/* Solid "See Works" Button */}
          <button
            type="button"
            onClick={onSeeWorks}
            className="group relative inline-flex items-center justify-center rounded-full transition-transform duration-300 hover:scale-105 cursor-pointer"
          >
            <span
              className="absolute rounded-full accent-gradient opacity-0 group-hover:opacity-100 transition-opacity duration-300"
              style={{ inset: '-2px' }}
            />
            <span className="relative rounded-full text-sm font-medium px-7 py-3.5 bg-text-primary text-bg group-hover:bg-bg group-hover:text-text-primary transition-colors duration-300">
              See Works
            </span>
          </button>

          {/* Outlined "Reach out..." Button */}
          <button
            type="button"
            onClick={onReachOut}
            className="group relative inline-flex items-center justify-center rounded-full transition-transform duration-300 hover:scale-105 cursor-pointer"
          >
            <span
              className="absolute rounded-full accent-gradient opacity-0 group-hover:opacity-100 transition-opacity duration-300"
              style={{ inset: '-2px' }}
            />
            <span className="relative rounded-full text-sm font-medium px-7 py-3.5 border-2 border-stroke bg-bg text-text-primary group-hover:border-transparent transition-colors duration-300">
              Reach out...
            </span>
          </button>
        </div>
      </div>

      {/* Scroll Indicator */}
      <div className="absolute bottom-7 left-1/2 -translate-x-1/2 z-10 flex flex-col items-center gap-3 pointer-events-none">
        <span className="text-[10px] text-muted uppercase tracking-[0.2em]">
          SCROLL
        </span>
        <div className="relative w-px h-10 bg-stroke overflow-hidden">
          <div className="absolute inset-x-0 top-0 h-1/2 accent-gradient animate-scroll-down" />
        </div>
      </div>
    </section>
  );
};

// ============================================================================
// SECTION 3: SELECTED WORKS (7 / 5 / 5 / 7 BENTO GRID)
// ============================================================================

interface SelectedWorksProps {
  onSelectProject: (project: FeaturedProject) => void;
  onViewAll: () => void;
}

const SelectedWorksSection: React.FC<SelectedWorksProps> = ({
  onSelectProject,
  onViewAll,
}) => {
  return (
    <section id="work" className="bg-bg py-16 md:py-24">
      <div className="max-w-[1200px] mx-auto px-6 md:px-10 lg:px-16">
        {/* Section Header */}
        <Reveal className="flex items-end justify-between gap-6 mb-12 md:mb-14">
          <div>
            <div className="flex items-center gap-3 mb-4">
              <span className="w-8 h-px bg-stroke" />
              <span className="text-xs text-muted uppercase tracking-[0.3em]">
                Selected Work
              </span>
            </div>
            <h2 className="text-4xl sm:text-5xl md:text-6xl font-light tracking-tight text-text-primary">
              Featured <span className="font-display italic">projects</span>
            </h2>
            <p className="text-sm md:text-base text-muted mt-3 max-w-lg">
              A selection of graphic design campaigns, print posters, and visual
              manipulations crafted from concept to launch.
            </p>
          </div>

          {/* Desktop "View all work" Button */}
          <button
            type="button"
            onClick={onViewAll}
            className="hidden md:inline-flex group relative items-center rounded-full cursor-pointer shrink-0"
          >
            <span
              className="absolute rounded-full accent-gradient opacity-0 group-hover:opacity-100 transition-opacity duration-300"
              style={{ inset: '-1.5px' }}
            />
            <span className="relative inline-flex items-center gap-2 rounded-full border border-stroke group-hover:border-transparent bg-surface px-5 py-2.5 text-xs uppercase tracking-[0.18em] text-text-primary transition-colors">
              <span>View all work</span>
              <ArrowRightIcon className="w-3.5 h-3.5 transition-transform duration-200 group-hover:translate-x-1" />
            </span>
          </button>
        </Reveal>

        {/* Bento Grid (7 / 5 / 5 / 7) */}
        <div className="grid grid-cols-1 md:grid-cols-12 gap-5 md:gap-6">
          {FEATURED_PROJECTS.map((project, idx) => (
            <Reveal
              key={project.id}
              delay={idx * 0.08}
              className={project.colSpan}
            >
              <article
                onClick={() => onSelectProject(project)}
                className="group relative h-[320px] sm:h-[380px] md:h-[420px] lg:h-[450px] w-full bg-surface border border-stroke rounded-3xl overflow-hidden cursor-pointer"
              >
                {/* Background Image */}
                <img
                  src={project.cover}
                  alt={project.title}
                  loading="lazy"
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover object-center transition-transform duration-700 ease-out group-hover:scale-105"
                />

                {/* Halftone Overlay */}
                <div className="absolute inset-0 halftone-overlay opacity-20 mix-blend-multiply pointer-events-none" />

                {/* Subtle Bottom Meta (fades out on hover) */}
                <div className="absolute inset-x-0 bottom-0 p-5 sm:p-6 bg-gradient-to-t from-black/85 via-black/35 to-transparent flex items-end justify-between transition-opacity duration-300 group-hover:opacity-0">
                  <div>
                    <p className="text-[11px] uppercase tracking-[0.22em] text-white/70 mb-1">
                      {project.category}
                    </p>
                    <h3 className="text-xl sm:text-2xl font-display italic text-white">
                      {project.title}
                    </h3>
                  </div>
                  <span className="text-xs text-white/60 tabular-nums">
                    {project.gallery.length} works
                  </span>
                </div>

                {/* Hover Blur Backdrop + Animated Gradient Border Pill */}
                <div className="absolute inset-0 bg-bg/70 backdrop-blur-lg opacity-0 group-hover:opacity-100 transition-all duration-500 flex items-center justify-center p-6">
                  <div className="relative inline-flex rounded-full p-[2px] accent-gradient-animated shadow-2xl transform translate-y-2 group-hover:translate-y-0 transition-transform duration-300">
                    <span className="inline-flex items-center gap-2 rounded-full bg-white text-[#0A0A0A] px-6 py-2.5 text-sm font-medium">
                      <span>View —</span>
                      <span className="font-display italic text-lg leading-none">
                        {project.title}
                      </span>
                    </span>
                  </div>
                </div>
              </article>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
};

// ============================================================================
// SECTION 4: JOURNAL (RECENT THOUGHTS)
// ============================================================================

interface JournalSectionProps {
  onSelectEntry: (entry: JournalEntry) => void;
}

const JournalSection: React.FC<JournalSectionProps> = ({ onSelectEntry }) => {
  return (
    <section id="journal" className="bg-bg py-16 md:py-24">
      <div className="max-w-[1200px] mx-auto px-6 md:px-10 lg:px-16">
        {/* Header */}
        <Reveal className="flex items-end justify-between gap-6 mb-12 md:mb-14">
          <div>
            <div className="flex items-center gap-3 mb-4">
              <span className="w-8 h-px bg-stroke" />
              <span className="text-xs text-muted uppercase tracking-[0.3em]">
                Journal
              </span>
            </div>
            <h2 className="text-4xl sm:text-5xl md:text-6xl font-light tracking-tight text-text-primary">
              Recent <span className="font-display italic">thoughts</span>
            </h2>
            <p className="text-sm md:text-base text-muted mt-3 max-w-lg">
              Notes on typography, colour science, compositing craft, and brand
              storytelling from the studio.
            </p>
          </div>

          <button
            type="button"
            onClick={() => onSelectEntry(JOURNAL_ENTRIES[0])}
            className="hidden md:inline-flex group relative items-center rounded-full cursor-pointer shrink-0"
          >
            <span
              className="absolute rounded-full accent-gradient opacity-0 group-hover:opacity-100 transition-opacity duration-300"
              style={{ inset: '-1.5px' }}
            />
            <span className="relative inline-flex items-center gap-2 rounded-full border border-stroke group-hover:border-transparent bg-surface px-5 py-2.5 text-xs uppercase tracking-[0.18em] text-text-primary transition-colors">
              <span>View all</span>
              <ArrowRightIcon className="w-3.5 h-3.5 transition-transform duration-200 group-hover:translate-x-1" />
            </span>
          </button>
        </Reveal>

        {/* Horizontal Pill Entries */}
        <div className="flex flex-col gap-4">
          {JOURNAL_ENTRIES.map((entry, idx) => (
            <Reveal key={entry.id} delay={idx * 0.08}>
              <article
                onClick={() => onSelectEntry(entry)}
                className="group flex flex-col sm:flex-row sm:items-center gap-4 sm:gap-6 p-4 rounded-[32px] sm:rounded-full bg-surface/30 hover:bg-surface border border-stroke hover:border-white/15 transition-all duration-300 cursor-pointer"
              >
                {/* Thumbnail */}
                <div className="w-full sm:w-20 h-40 sm:h-20 rounded-[24px] sm:rounded-full overflow-hidden shrink-0 border border-stroke bg-bg">
                  <img
                    src={entry.image}
                    alt={entry.title}
                    loading="lazy"
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
                  />
                </div>

                {/* Title & Category */}
                <div className="flex-1 min-w-0 px-1 sm:px-0">
                  <span className="text-[11px] uppercase tracking-[0.25em] text-muted block mb-1">
                    {entry.category}
                  </span>
                  <h3 className="text-base sm:text-lg md:text-xl font-normal text-text-primary group-hover:text-white transition-colors line-clamp-2 sm:truncate">
                    {entry.title}
                  </h3>
                </div>

                {/* Meta & Arrow */}
                <div className="flex items-center justify-between sm:justify-end gap-4 sm:gap-6 px-1 sm:pr-4 shrink-0">
                  <div className="flex items-center gap-3 text-xs text-muted tabular-nums">
                    <span>{entry.readTime}</span>
                    <span className="w-1 h-1 rounded-full bg-stroke" />
                    <span>{entry.date}</span>
                  </div>
                  <div className="w-9 h-9 rounded-full border border-stroke flex items-center justify-center text-muted group-hover:text-text-primary group-hover:border-white/25 transition-all">
                    <ArrowUpRightIcon className="w-4 h-4 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                  </div>
                </div>
              </article>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
};

// ============================================================================
// SECTION 5: EXPLORATIONS (300VH PINNED CENTER + PARALLAX GALLERY)
// ============================================================================

interface ExplorationsSectionProps {
  onSelectArtwork: (artwork: Artwork) => void;
}

const ExplorationsSection: React.FC<ExplorationsSectionProps> = ({
  onSelectArtwork,
}) => {
  const sectionRef = useRef<HTMLElement | null>(null);
  const leftColRef = useRef<HTMLDivElement | null>(null);
  const rightColRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    let rafId: number | null = null;

    const updateParallax = () => {
      rafId = null;
      const section = sectionRef.current;
      if (!section) return;

      const rect = section.getBoundingClientRect();
      const totalScroll = Math.max(1, section.offsetHeight - window.innerHeight);
      const progress = Math.min(1, Math.max(0, -rect.top / totalScroll));

      if (leftColRef.current) {
        const yLeft = (0.5 - progress) * 140;
        leftColRef.current.style.transform = `translate3d(0, ${yLeft}px, 0)`;
      }
      if (rightColRef.current) {
        const yRight = (progress - 0.5) * 180;
        rightColRef.current.style.transform = `translate3d(0, ${yRight}px, 0)`;
      }
    };

    const handleScroll = () => {
      if (rafId === null) {
        rafId = window.requestAnimationFrame(updateParallax);
      }
    };

    updateParallax();
    window.addEventListener('scroll', handleScroll, { passive: true });
    window.addEventListener('resize', handleScroll, { passive: true });

    return () => {
      window.removeEventListener('scroll', handleScroll);
      window.removeEventListener('resize', handleScroll);
      if (rafId !== null) window.cancelAnimationFrame(rafId);
    };
  }, []);

  const leftItems = EXPLORATION_ITEMS.filter((_, i) => i % 2 === 0);
  const rightItems = EXPLORATION_ITEMS.filter((_, i) => i % 2 === 1);

  return (
    <section
      ref={sectionRef}
      id="explorations"
      className="relative min-h-[240vh] md:min-h-[300vh] bg-bg overflow-x-clip"
    >
      {/* Layer 1: Pinned Center Content (z-10) */}
      <div className="sticky top-0 h-screen z-10 flex flex-col items-center justify-center text-center px-6 pointer-events-none">
        <div className="max-w-md mx-auto bg-bg/55 backdrop-blur-sm rounded-3xl px-6 py-8 border border-white/[0.04]">
          <p className="text-xs text-muted uppercase tracking-[0.3em] mb-4">
            Explorations
          </p>
          <h2 className="text-4xl sm:text-5xl md:text-6xl font-light tracking-tight text-text-primary mb-4">
            Visual <span className="font-display italic">playground</span>
          </h2>
          <p className="text-sm text-muted leading-relaxed mb-7">
            Experimental posters, cultural tributes, and festive brand
            manipulations. Click any piece to inspect full resolution.
          </p>

          <a
            href="https://instagram.com/niravcreative"
            target="_blank"
            rel="noopener noreferrer"
            className="pointer-events-auto group relative inline-flex items-center rounded-full"
          >
            <span
              className="absolute rounded-full accent-gradient opacity-0 group-hover:opacity-100 transition-opacity duration-300"
              style={{ inset: '-1.5px' }}
            />
            <span className="relative inline-flex items-center gap-2 rounded-full border border-stroke group-hover:border-transparent bg-surface px-5 py-2.5 text-xs uppercase tracking-[0.18em] text-text-primary transition-colors">
              <span>@niravcreative</span>
              <ArrowUpRightIcon className="w-3.5 h-3.5" />
            </span>
          </a>
        </div>
      </div>

      {/* Layer 2: Parallax Columns (z-20, absolute over the 300vh scroll track) */}
      <div className="absolute inset-0 z-20 pointer-events-none">
        <div className="max-w-[1400px] mx-auto h-full px-4 sm:px-8 md:px-12 py-28 md:py-36 grid grid-cols-2 gap-6 sm:gap-12 md:gap-40 lg:gap-56">
          {/* Left Parallax Column */}
          <div
            ref={leftColRef}
            className="flex flex-col justify-between items-start gap-24 md:gap-40 will-change-transform"
          >
            {leftItems.map((item) => (
              <button
                key={item.title}
                type="button"
                onClick={() => onSelectArtwork(item)}
                style={{ transform: `rotate(${item.rotation}deg)` }}
                className="pointer-events-auto group relative w-full max-w-[320px] aspect-square rounded-2xl overflow-hidden border border-stroke bg-surface shadow-2xl shadow-black/60 transition-transform duration-500 hover:scale-105 hover:rotate-0 cursor-pointer text-left"
              >
                <img
                  src={item.src}
                  alt={item.title}
                  loading="lazy"
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-end p-4">
                  <div>
                    <p className="text-[10px] uppercase tracking-[0.2em] text-white/70">
                      {item.category}
                    </p>
                    <p className="text-sm font-display italic text-white">
                      {item.title}
                    </p>
                  </div>
                </div>
              </button>
            ))}
          </div>

          {/* Right Parallax Column */}
          <div
            ref={rightColRef}
            className="flex flex-col justify-between items-end gap-24 md:gap-40 pt-24 md:pt-44 will-change-transform"
          >
            {rightItems.map((item) => (
              <button
                key={item.title}
                type="button"
                onClick={() => onSelectArtwork(item)}
                style={{ transform: `rotate(${item.rotation}deg)` }}
                className="pointer-events-auto group relative w-full max-w-[320px] aspect-square rounded-2xl overflow-hidden border border-stroke bg-surface shadow-2xl shadow-black/60 transition-transform duration-500 hover:scale-105 hover:rotate-0 cursor-pointer text-left"
              >
                <img
                  src={item.src}
                  alt={item.title}
                  loading="lazy"
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-end p-4">
                  <div>
                    <p className="text-[10px] uppercase tracking-[0.2em] text-white/70">
                      {item.category}
                    </p>
                    <p className="text-sm font-display italic text-white">
                      {item.title}
                    </p>
                  </div>
                </div>
              </button>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
};

// ============================================================================
// SECTION 6: STATS & CREDENTIALS
// ============================================================================

interface StatsSectionProps {
  onOpenResume: () => void;
}

const StatsSection: React.FC<StatsSectionProps> = ({ onOpenResume }) => {
  return (
    <section className="bg-bg py-16 md:py-24 border-t border-stroke">
      <div className="max-w-[1200px] mx-auto px-6 md:px-10 lg:px-16">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-10 md:gap-8">
          {STATS.map((stat, idx) => (
            <Reveal
              key={stat.label}
              delay={idx * 0.1}
              className="flex flex-col items-start md:items-center md:text-center border-l md:border-l-0 md:border-t border-stroke pl-6 md:pl-0 md:pt-8"
            >
              <span className="text-6xl sm:text-7xl lg:text-8xl font-display italic text-text-primary leading-none mb-3">
                {stat.value}
              </span>
              <span className="text-sm sm:text-base font-medium text-text-primary tracking-tight">
                {stat.label}
              </span>
              <span className="text-xs text-muted mt-1">{stat.sublabel}</span>
            </Reveal>
          ))}
        </div>

        <Reveal delay={0.2} className="mt-14 flex justify-center">
          <button
            type="button"
            onClick={onOpenResume}
            className="group inline-flex items-center gap-2 text-xs uppercase tracking-[0.25em] text-muted hover:text-text-primary transition-colors cursor-pointer"
          >
            <span>Explore Experience, Education &amp; A+ Certification</span>
            <ArrowRightIcon className="w-3.5 h-3.5 transition-transform duration-200 group-hover:translate-x-1" />
          </button>
        </Reveal>
      </div>
    </section>
  );
};

// ============================================================================
// SECTION 7: CONTACT / FOOTER (VERTICALLY FLIPPED HLS VIDEO + MARQUEE)
// ============================================================================

interface FooterSectionProps {
  onOpenResume: () => void;
}

const FooterSection: React.FC<FooterSectionProps> = ({ onOpenResume }) => {
  const [copied, setCopied] = useState(false);

  const handleCopyEmail = () => {
    try {
      navigator.clipboard.writeText('chanchiyanirav@gmail.com');
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      // Clipboard API unavailable
    }
  };

  const marqueeItems = Array.from({ length: 10 }, (_, i) => i);

  return (
    <footer
      id="contact"
      className="relative bg-bg pt-16 md:pt-20 pb-8 md:pb-12 overflow-hidden border-t border-stroke"
    >
      {/* Flipped HLS Background Video */}
      <HlsVideoBackground
        src={HLS_STREAM_URL}
        flipped
        overlayClassName="bg-black/60"
      />

      {/* Top Gradient Fade */}
      <div className="pointer-events-none absolute inset-x-0 top-0 h-32 bg-gradient-to-b from-bg to-transparent z-[2]" />

      {/* Infinite Marquee */}
      <div className="relative z-10 overflow-hidden py-6 md:py-10 border-y border-white/10 mb-14 md:mb-20">
        <div className="animate-marquee-40s">
          {[0, 1].map((track) => (
            <div key={track} className="flex items-center shrink-0">
              {marqueeItems.map((idx) => (
                <span
                  key={`${track}-${idx}`}
                  className="text-4xl sm:text-6xl md:text-7xl font-display italic text-text-primary/85 whitespace-nowrap px-4"
                >
                  BUILDING THE FUTURE{' '}
                  <span className="text-[#89AACC] not-italic mx-2">•</span>
                </span>
              ))}
            </div>
          ))}
        </div>
      </div>

      {/* Main CTA Block */}
      <div className="relative z-10 max-w-[1200px] mx-auto px-6 md:px-10 lg:px-16">
        <Reveal className="flex flex-col items-center text-center mb-16 md:mb-24">
          <p className="text-xs text-muted uppercase tracking-[0.3em] mb-4">
            Start a conversation
          </p>
          <h2 className="text-4xl sm:text-5xl md:text-6xl font-light text-text-primary mb-8 max-w-2xl">
            Let&apos;s craft your next{' '}
            <span className="font-display italic">visual identity</span>
          </h2>

          {/* Primary Email CTA Button with Gradient Hover Ring */}
          <div className="flex flex-wrap items-center justify-center gap-3">
            <a
              href="mailto:chanchiyanirav@gmail.com"
              className="group relative inline-flex items-center rounded-full transition-transform duration-300 hover:scale-105"
            >
              <span
                className="absolute rounded-full accent-gradient opacity-60 group-hover:opacity-100 transition-opacity duration-300"
                style={{ inset: '-2px' }}
              />
              <span className="relative inline-flex items-center gap-2.5 rounded-full bg-surface/95 backdrop-blur-md px-7 py-3.5 text-sm sm:text-base text-text-primary">
                <span>chanchiyanirav@gmail.com</span>
                <ArrowUpRightIcon className="w-4 h-4 text-[#89AACC]" />
              </span>
            </a>

            <button
              type="button"
              onClick={handleCopyEmail}
              aria-label="Copy email address"
              className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-surface/80 hover:bg-surface px-4 py-3.5 text-xs uppercase tracking-[0.18em] text-text-primary transition-colors cursor-pointer"
            >
              {copied ? (
                <>
                  <CheckIcon className="w-4 h-4 text-emerald-400" />
                  <span className="text-emerald-400">Copied</span>
                </>
              ) : (
                <>
                  <CopyIcon className="w-4 h-4 text-muted" />
                  <span>Copy</span>
                </>
              )}
            </button>
          </div>

          <a
            href="https://wa.me/916351957531"
            target="_blank"
            rel="noopener noreferrer"
            className="mt-5 text-xs uppercase tracking-[0.22em] text-muted hover:text-text-primary transition-colors"
          >
            WhatsApp · +91 63519 57531
          </a>
        </Reveal>

        {/* Bottom Footer Bar */}
        <div className="pt-8 border-t border-white/10 flex flex-col md:flex-row items-center justify-between gap-6 text-xs text-muted">
          {/* Social & Quick Links */}
          <div className="flex flex-wrap items-center justify-center gap-6">
            <a
              href="https://instagram.com/niravcreative"
              target="_blank"
              rel="noopener noreferrer"
              className="hover:text-text-primary transition-colors"
            >
              Instagram
            </a>
            <a
              href="https://wa.me/916351957531"
              target="_blank"
              rel="noopener noreferrer"
              className="hover:text-text-primary transition-colors"
            >
              WhatsApp
            </a>
            <a
              href="mailto:chanchiyanirav@gmail.com"
              className="hover:text-text-primary transition-colors"
            >
              Email
            </a>
            <button
              type="button"
              onClick={onOpenResume}
              className="hover:text-text-primary transition-colors cursor-pointer"
            >
              Resume
            </button>
          </div>

          {/* Availability Pill */}
          <div className="flex items-center gap-2.5 text-text-primary">
            <span className="relative flex h-2.5 w-2.5">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
              <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-emerald-400" />
            </span>
            <span>Available for projects</span>
          </div>

          {/* Copyright */}
          <p className="text-muted/80">
            &copy; 2026 Nirav Chanchiya · Gujarat, India
          </p>
        </div>
      </div>
    </footer>
  );
};

// ============================================================================
// INTERACTIVE MODALS (PROJECT CASE STUDY, JOURNAL READER, RESUME, LIGHTBOX)
// ============================================================================

const ProjectModal: React.FC<{
  project: FeaturedProject | null;
  onClose: () => void;
  onInspectArtwork: (art: Artwork) => void;
}> = ({ project, onClose, onInspectArtwork }) => {
  const [activeIdx, setActiveIdx] = useState(0);

  useEffect(() => {
    setActiveIdx(0);
  }, [project]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    if (project) {
      window.addEventListener('keydown', onKey);
      document.body.style.overflow = 'hidden';
    }
    return () => {
      window.removeEventListener('keydown', onKey);
      document.body.style.overflow = '';
    };
  }, [project, onClose]);

  if (!project) return null;
  const activeArt = project.gallery[activeIdx] || project.gallery[0];

  return (
    <div
      onClick={onClose}
      className="fixed inset-0 z-[100] bg-black/85 backdrop-blur-md flex items-center justify-center p-4 sm:p-6 overflow-y-auto modal-fade"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-5xl rounded-3xl border border-white/10 bg-surface p-5 sm:p-8 relative my-auto modal-rise"
      >
        <button
          type="button"
          onClick={onClose}
          aria-label="Close modal"
          className="absolute top-5 right-5 w-10 h-10 rounded-full border border-stroke flex items-center justify-center text-muted hover:text-text-primary hover:bg-bg transition-colors cursor-pointer"
        >
          <CloseIcon />
        </button>

        <div className="pr-12 mb-6">
          <p className="text-xs uppercase tracking-[0.25em] text-muted mb-1">
            {project.category} · {project.year}
          </p>
          <h3 className="text-3xl sm:text-4xl font-display italic text-text-primary">
            {project.title}
          </h3>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-7 flex flex-col gap-3">
            <button
              type="button"
              onClick={() => onInspectArtwork(activeArt)}
              className="relative h-[280px] sm:h-[380px] rounded-2xl overflow-hidden bg-bg border border-stroke flex items-center justify-center cursor-zoom-in group"
            >
              <img
                src={activeArt.src}
                alt={activeArt.title}
                referrerPolicy="no-referrer"
                className="w-full h-full object-contain"
              />
              <span className="absolute bottom-3 right-3 text-[11px] uppercase tracking-[0.18em] bg-black/70 text-white px-3 py-1.5 rounded-full border border-white/15 opacity-80 group-hover:opacity-100">
                Fullscreen ↗
              </span>
            </button>
            <p className="text-xs text-muted text-center">{activeArt.title}</p>

            <div className="grid grid-cols-3 sm:grid-cols-4 gap-2.5">
              {project.gallery.map((item, i) => (
                <button
                  key={item.title}
                  type="button"
                  onClick={() => setActiveIdx(i)}
                  className={`aspect-[4/3] rounded-xl overflow-hidden border-2 bg-bg cursor-pointer transition-all ${
                    i === activeIdx
                      ? 'border-[#89AACC] opacity-100'
                      : 'border-transparent opacity-50 hover:opacity-90'
                  }`}
                >
                  <img
                    src={item.src}
                    alt={item.title}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover"
                  />
                </button>
              ))}
            </div>
          </div>

          <div className="lg:col-span-5 flex flex-col justify-between gap-6">
            <div className="space-y-6">
              <div>
                <h4 className="text-xs uppercase tracking-[0.25em] text-muted mb-2">
                  Overview
                </h4>
                <p className="text-sm text-text-primary/85 leading-relaxed">
                  {project.summary}
                </p>
              </div>

              <div>
                <h4 className="text-xs uppercase tracking-[0.25em] text-muted mb-2.5">
                  Deliverables
                </h4>
                <ul className="space-y-1.5">
                  {project.deliverables.map((item) => (
                    <li
                      key={item}
                      className="text-sm text-text-primary/85 flex items-center gap-2.5"
                    >
                      <span className="w-1.5 h-1.5 rounded-full accent-gradient shrink-0" />
                      {item}
                    </li>
                  ))}
                </ul>
              </div>

              <div>
                <h4 className="text-xs uppercase tracking-[0.25em] text-muted mb-2.5">
                  Tools
                </h4>
                <div className="flex flex-wrap gap-2">
                  {project.tools.map((tool) => (
                    <span
                      key={tool}
                      className="text-xs px-3 py-1 rounded-full bg-bg border border-stroke text-muted"
                    >
                      {tool}
                    </span>
                  ))}
                </div>
              </div>
            </div>

            <a
              href="mailto:chanchiyanirav@gmail.com?subject=Project%20Inquiry%20—%20NiravCreative"
              className="group relative inline-flex justify-center rounded-full"
            >
              <span
                className="absolute rounded-full accent-gradient opacity-80 group-hover:opacity-100 transition-opacity"
                style={{ inset: '-1.5px' }}
              />
              <span className="relative w-full text-center rounded-full bg-bg py-3 text-xs uppercase tracking-[0.2em] text-text-primary">
                Commission Similar Work ↗
              </span>
            </a>
          </div>
        </div>
      </div>
    </div>
  );
};

const JournalModal: React.FC<{
  entry: JournalEntry | null;
  onClose: () => void;
}> = ({ entry, onClose }) => {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    if (entry) {
      window.addEventListener('keydown', onKey);
      document.body.style.overflow = 'hidden';
    }
    return () => {
      window.removeEventListener('keydown', onKey);
      document.body.style.overflow = '';
    };
  }, [entry, onClose]);

  if (!entry) return null;

  return (
    <div
      onClick={onClose}
      className="fixed inset-0 z-[100] bg-black/85 backdrop-blur-md flex items-center justify-center p-4 sm:p-6 overflow-y-auto modal-fade"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-2xl rounded-3xl border border-white/10 bg-surface p-6 sm:p-10 relative my-auto modal-rise"
      >
        <button
          type="button"
          onClick={onClose}
          aria-label="Close journal entry"
          className="absolute top-5 right-5 w-10 h-10 rounded-full border border-stroke flex items-center justify-center text-muted hover:text-text-primary hover:bg-bg transition-colors cursor-pointer"
        >
          <CloseIcon />
        </button>

        <div className="flex items-center gap-3 text-xs uppercase tracking-[0.22em] text-muted mb-3">
          <span>{entry.category}</span>
          <span>•</span>
          <span>{entry.readTime}</span>
          <span>•</span>
          <span>{entry.date}</span>
        </div>

        <h3 className="text-3xl sm:text-4xl font-display italic text-text-primary leading-tight mb-6 pr-8">
          {entry.title}
        </h3>

        <div className="w-full h-56 sm:h-64 rounded-2xl overflow-hidden border border-stroke bg-bg mb-6">
          <img
            src={entry.image}
            alt={entry.title}
            referrerPolicy="no-referrer"
            className="w-full h-full object-cover"
          />
        </div>

        <div className="space-y-4 text-sm sm:text-base text-text-primary/85 leading-relaxed">
          {entry.body.map((para, idx) => (
            <p key={idx}>{para}</p>
          ))}
        </div>
      </div>
    </div>
  );
};

const ResumeModal: React.FC<{
  isOpen: boolean;
  onClose: () => void;
  onInspectArtwork: (art: Artwork) => void;
}> = ({ isOpen, onClose, onInspectArtwork }) => {
  const [activeTab, setActiveTab] = useState<'document' | 'overview'>(
    'document'
  );

  useEffect(() => {
    if (isOpen) {
      setActiveTab('document');
    }
  }, [isOpen]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    if (isOpen) {
      window.addEventListener('keydown', onKey);
      document.body.style.overflow = 'hidden';
    }
    return () => {
      window.removeEventListener('keydown', onKey);
      document.body.style.overflow = '';
    };
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const resumeArtwork: Artwork = {
    title: 'Nirav Chanchiya — Resume 2026',
    src: RESUME_IMAGE_URL,
    category: 'Curriculum Vitae',
    tools: 'Graphic & Print Designer',
  };

  return (
    <div
      onClick={onClose}
      className="fixed inset-0 z-[100] bg-black/85 backdrop-blur-md flex items-center justify-center p-4 sm:p-6 overflow-y-auto modal-fade"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-3xl rounded-3xl border border-white/10 bg-surface p-6 sm:p-8 relative my-auto modal-rise"
      >
        <button
          type="button"
          onClick={onClose}
          aria-label="Close resume"
          className="absolute top-5 right-5 w-10 h-10 rounded-full border border-stroke flex items-center justify-center text-muted hover:text-text-primary hover:bg-bg transition-colors cursor-pointer"
        >
          <CloseIcon />
        </button>

        {/* Top Profile Row */}
        <div className="flex flex-col sm:flex-row sm:items-center gap-5 pb-6 border-b border-stroke pr-10">
          <div className="w-20 h-20 rounded-full p-[2px] accent-gradient shrink-0">
            <div className="w-full h-full rounded-full overflow-hidden bg-bg">
              <img
                src={HERO_PORTRAIT_URL}
                alt="Nirav Chanchiya"
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover object-top"
              />
            </div>
          </div>
          <div>
            <p className="text-xs uppercase tracking-[0.25em] text-muted mb-1">
              Resume &amp; Credentials
            </p>
            <h3 className="text-3xl sm:text-4xl font-display italic text-text-primary leading-none">
              Nirav Chanchiya
            </h3>
            <p className="text-sm text-muted mt-1.5">
              Graphic &amp; Print Designer · NiravCreative · Gujarat, India
            </p>
          </div>
        </div>

        {/* View Switcher & Open Original Action */}
        <div className="flex flex-wrap items-center justify-between gap-3 py-4 border-b border-stroke">
          <div className="inline-flex items-center rounded-full bg-bg border border-stroke p-1">
            <button
              type="button"
              onClick={() => setActiveTab('document')}
              className={`text-xs uppercase tracking-[0.18em] px-4 py-1.5 rounded-full transition-colors cursor-pointer ${
                activeTab === 'document'
                  ? 'bg-surface text-text-primary border border-white/10'
                  : 'text-muted hover:text-text-primary'
              }`}
            >
              Resume 2026
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('overview')}
              className={`text-xs uppercase tracking-[0.18em] px-4 py-1.5 rounded-full transition-colors cursor-pointer ${
                activeTab === 'overview'
                  ? 'bg-surface text-text-primary border border-white/10'
                  : 'text-muted hover:text-text-primary'
              }`}
            >
              Overview &amp; Skills
            </button>
          </div>

          <a
            href={RESUME_IMAGE_URL}
            target="_blank"
            rel="noopener noreferrer"
            download="Nirav-Chanchiya-Resume-2026.jpg"
            className="group relative inline-flex items-center rounded-full"
          >
            <span
              className="absolute rounded-full accent-gradient opacity-75 group-hover:opacity-100 transition-opacity"
              style={{ inset: '-1.5px' }}
            />
            <span className="relative inline-flex items-center gap-1.5 rounded-full bg-bg px-4 py-1.5 text-xs uppercase tracking-[0.18em] text-text-primary">
              <span>Open Full Resume</span>
              <ArrowUpRightIcon className="w-3.5 h-3.5 text-[#89AACC]" />
            </span>
          </a>
        </div>

        {activeTab === 'document' ? (
          <div className="pt-6 flex flex-col items-center gap-3">
            <button
              type="button"
              onClick={() => onInspectArtwork(resumeArtwork)}
              className="group relative w-full rounded-2xl overflow-hidden border border-stroke bg-bg cursor-zoom-in"
            >
              <img
                src={RESUME_IMAGE_URL}
                alt="Nirav Chanchiya — Resume 2026"
                referrerPolicy="no-referrer"
                className="w-full h-auto max-h-[62vh] object-contain mx-auto"
              />
              <span className="absolute bottom-3 right-3 text-[11px] uppercase tracking-[0.18em] bg-black/75 text-white px-3.5 py-1.5 rounded-full border border-white/15 opacity-85 group-hover:opacity-100 transition-opacity">
                Click to Zoom Fullscreen ↗
              </span>
            </button>
            <p className="text-xs text-muted text-center">
              Official Resume 2026 · Click the document to inspect at full resolution
            </p>
          </div>
        ) : (
          <>
            {/* Body Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8 py-7 border-b border-stroke">
              {/* Experience */}
              <div>
                <h4 className="text-xs uppercase tracking-[0.25em] text-[#89AACC] mb-4">
                  Experience
                </h4>
                <div className="space-y-2">
                  <div className="flex items-baseline justify-between gap-2">
                    <p className="text-base font-medium text-text-primary">
                      Freelance Graphic &amp; Print Designer
                    </p>
                    <span className="text-xs text-muted tabular-nums shrink-0">
                      2023 – 2025
                    </span>
                  </div>
                  <p className="text-xs uppercase tracking-[0.2em] text-muted">
                    NiravCreative · Independent (2 Years)
                  </p>
                  <p className="text-sm text-text-primary/80 leading-relaxed pt-1">
                    Designed social media ad campaigns, brand visuals, festive
                    creatives, real estate posters, product launch banners, print
                    layouts, and cinematic photo manipulations for clients and
                    commercial projects.
                  </p>
                </div>
              </div>

              {/* Education & Certification */}
              <div className="space-y-6">
                <div>
                  <h4 className="text-xs uppercase tracking-[0.25em] text-[#89AACC] mb-3">
                    Education
                  </h4>
                  <div className="flex items-baseline justify-between gap-2">
                    <p className="text-sm font-medium text-text-primary">
                      Maharaja Krishnakumarsinhji Bhavnagar University (MKBU)
                    </p>
                    <span className="text-xs text-muted tabular-nums shrink-0">
                      2022 – 2025
                    </span>
                  </div>
                </div>

                <div>
                  <h4 className="text-xs uppercase tracking-[0.25em] text-[#89AACC] mb-3">
                    Certification
                  </h4>
                  <div className="rounded-2xl border border-stroke bg-bg p-4">
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <p className="text-sm font-medium text-text-primary">
                          Certificate of Merit — Graphic &amp; Print Design
                        </p>
                        <p className="text-xs text-muted mt-0.5">
                          Kalapurnam Institute · Jun 2023 – Nov 2023
                        </p>
                      </div>
                      <span className="text-xs font-medium px-2.5 py-1 rounded-full accent-gradient text-bg shrink-0">
                        Grade A+
                      </span>
                    </div>
                    <p className="text-xs text-muted mt-2.5 leading-relaxed">
                      Fundamentals of Design, Colour Science, Applied Arts,
                      Typography, Logo &amp; Layout Design, Photoshop, Illustrator,
                      InDesign, CorelDRAW &amp; Portfolio.
                    </p>
                  </div>
                </div>
              </div>
            </div>

            {/* Tools & Specialties */}
            <div className="pt-6 space-y-4">
              <h4 className="text-xs uppercase tracking-[0.25em] text-muted">
                Core Software &amp; Specialties
              </h4>
              <div className="flex flex-wrap gap-2">
                {[
                  'Adobe Photoshop',
                  'Adobe Illustrator',
                  'Adobe InDesign',
                  'CorelDRAW',
                  'Brand Identity',
                  'Social Media Creatives',
                  'Poster & Print Design',
                  'Photo Manipulation',
                  'Colour Science',
                  'UI & Web Graphics',
                ].map((skill) => (
                  <span
                    key={skill}
                    className="text-xs px-3.5 py-1.5 rounded-full bg-bg border border-stroke text-text-primary/90"
                  >
                    {skill}
                  </span>
                ))}
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
};

const LightboxModal: React.FC<{
  artwork: Artwork | null;
  onClose: () => void;
}> = ({ artwork, onClose }) => {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    if (artwork) {
      window.addEventListener('keydown', onKey);
      document.body.style.overflow = 'hidden';
    }
    return () => {
      window.removeEventListener('keydown', onKey);
      document.body.style.overflow = '';
    };
  }, [artwork, onClose]);

  if (!artwork) return null;

  return (
    <div
      onClick={onClose}
      className="fixed inset-0 z-[120] bg-black/95 backdrop-blur-md flex flex-col items-center justify-center p-4 sm:p-8 modal-fade"
    >
      <button
        type="button"
        onClick={onClose}
        aria-label="Close lightbox"
        className="fixed top-5 right-5 w-11 h-11 rounded-full border border-white/20 bg-black/60 flex items-center justify-center text-white hover:bg-white/15 transition-colors cursor-pointer"
      >
        <CloseIcon />
      </button>

      <div
        onClick={(e) => e.stopPropagation()}
        className="max-w-5xl max-h-[86vh] flex flex-col items-center gap-4 modal-rise"
      >
        <img
          src={artwork.src}
          alt={artwork.title}
          referrerPolicy="no-referrer"
          className="max-w-full max-h-[76vh] object-contain rounded-2xl border border-white/10 shadow-2xl"
        />
        <div className="text-center">
          <p className="text-lg font-display italic text-text-primary">
            {artwork.title}
          </p>
          <p className="text-xs uppercase tracking-[0.22em] text-muted mt-0.5">
            {artwork.category} · {artwork.tools}
          </p>
        </div>
      </div>
    </div>
  );
};

// ============================================================================
// MAIN APP
// ============================================================================

export default function App() {
  const [isLoading, setIsLoading] = useState(true);
  const [activeSection, setActiveSection] = useState<
    'home' | 'work' | 'resume'
  >('home');
  const [selectedProject, setSelectedProject] =
    useState<FeaturedProject | null>(null);
  const [selectedJournal, setSelectedJournal] = useState<JournalEntry | null>(
    null
  );
  const [isResumeOpen, setIsResumeOpen] = useState(false);
  const [lightboxArtwork, setLightboxArtwork] = useState<Artwork | null>(null);

  const handleLoaderComplete = useCallback(() => {
    setIsLoading(false);
  }, []);

  useEffect(() => {
    document.title = 'Nirav Chanchiya — Graphic & Print Designer';
  }, []);

  useEffect(() => {
    const onScroll = () => {
      const workEl = document.getElementById('work');
      if (!workEl) return;
      const top = workEl.getBoundingClientRect().top;
      if (isResumeOpen) {
        setActiveSection('resume');
      } else if (top <= window.innerHeight * 0.45) {
        setActiveSection('work');
      } else {
        setActiveSection('home');
      }
    };

    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, [isResumeOpen]);

  const scrollToSection = (id: string) => {
    const el = document.getElementById(id);
    if (el) el.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <>
      <style>{GLOBAL_STYLES}</style>

      {isLoading && <LoadingScreen onComplete={handleLoaderComplete} />}

      <div className="min-h-screen bg-bg text-text-primary font-body selection:bg-[#89AACC]/30 selection:text-white">
        <Navbar
          activeSection={activeSection}
          onOpenResume={() => setIsResumeOpen(true)}
          onOpenContact={() => scrollToSection('contact')}
        />

        <main>
          <HeroSection
            ready={!isLoading}
            onSeeWorks={() => scrollToSection('work')}
            onReachOut={() => scrollToSection('contact')}
          />

          <SelectedWorksSection
            onSelectProject={(project) => setSelectedProject(project)}
            onViewAll={() => scrollToSection('explorations')}
          />

          <JournalSection
            onSelectEntry={(entry) => setSelectedJournal(entry)}
          />

          <ExplorationsSection
            onSelectArtwork={(art) => setLightboxArtwork(art)}
          />

          <StatsSection onOpenResume={() => setIsResumeOpen(true)} />
        </main>

        <FooterSection onOpenResume={() => setIsResumeOpen(true)} />
      </div>

      {/* Modals */}
      <ProjectModal
        project={selectedProject}
        onClose={() => setSelectedProject(null)}
        onInspectArtwork={(art) => setLightboxArtwork(art)}
      />

      <JournalModal
        entry={selectedJournal}
        onClose={() => setSelectedJournal(null)}
      />

      <ResumeModal
        isOpen={isResumeOpen}
        onClose={() => setIsResumeOpen(false)}
        onInspectArtwork={(art) => setLightboxArtwork(art)}
      />

      <LightboxModal
        artwork={lightboxArtwork}
        onClose={() => setLightboxArtwork(null)}
      />
    </>
  );
}
