import React from 'react';
import WeatherOverlay from '../components/WeatherOverlay.jsx';

const WEBMAP_ROUTE = '/webmap';

const iconPaths = {
  arrow: 'M5 12h14M13 5l7 7-7 7',
  shield: 'M12 3l7 3v6c0 4.5-3 7.5-7 9-4-1.5-7-4.5-7-9V6l7-3zM9 12l2 2 4-5',
  eye: 'M2 12s3.5-6 10-6 10 6 10 6-3.5 6-10 6S2 12 2 12zM12 9a3 3 0 100 6 3 3 0 000-6z',
  layers: 'M12 3l9 5-9 5-9-5 9-5zM3 12l9 5 9-5M3 16l9 5 9-5',
  database: 'M4 6c0-2 16-2 16 0v12c0 2-16 2-16 0V6zM4 6c0 2 16 2 16 0M4 12c0 2 16 2 16 0',
  waves: 'M3 14c2 2 4 2 6 0s4-2 6 0 4 2 6 0M3 19c2 2 4 2 6 0s4-2 6 0 4 2 6 0',
  rain: 'M7 17l-1 3M12 17l-1 3M17 17l-1 3M6 13h12a4 4 0 00-1-7 6 6 0 00-11 2 3 3 0 000 5z',
  heat: 'M12 3v3M18.4 5.6l-2.1 2.1M21 12h-3M18.4 18.4l-2.1-2.1M12 21v-3M5.6 18.4l2.1-2.1M3 12h3M5.6 5.6l2.1 2.1M12 8a4 4 0 100 8 4 4 0 000-8z',
  wind: 'M3 8h11a3 3 0 100-6M3 13h16a3 3 0 110 6M3 18h8',
};

function Icon({ name, className = 'h-5 w-5' }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path
        d={iconPaths[name]}
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function GeoRiskLogo() {
  return (
    <div className="flex items-center rounded-2xl border border-white/10 bg-slate-950/80 px-4 py-3 shadow-2xl shadow-cyan-950/30 backdrop-blur-md">
      <img
        src="/georisk.png"
        alt="GeoRisk Dublin logo"
        className="h-20 w-auto object-contain md:h-24"
      />
    </div>
  );
}

const purposeCards = [
  {
    icon: 'eye',
    title: 'Simple risk view',
    text: 'Click a location and see which hazards overlap the area.',
  },
  {
    icon: 'layers',
    title: 'Layered evidence',
    text: 'View coastal flooding, river flooding, rainfall, heat, wind, and other hazards together.',
  },
  {
    icon: 'database',
    title: 'Trusted data sources',
    text: 'Bring together Irish national data, local information, environmental monitoring, and EU datasets.',
  },
];

const hazardCards = [
  { icon: 'waves', title: 'Coastal flooding' },
  { icon: 'rain', title: 'River and rainfall risk' },
  { icon: 'heat', title: 'Heat stress' },
  { icon: 'wind', title: 'Storm and wind exposure' },
];

export default function LandingPage() {
  return (
    <main className="relative min-h-screen overflow-hidden bg-[#07111f] text-white">
      <WeatherOverlay />

      <div className="fixed inset-0 z-0 bg-[#07111f]/10 pointer-events-none" />
      <section className="relative z-10 min-h-screen px-6 py-6 lg:px-16">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_left,_rgba(23,174,185,0.22),_transparent_34%),radial-gradient(circle_at_bottom_right,_rgba(124,77,255,0.2),_transparent_30%)]" />
        <div className="absolute inset-0 opacity-20 bg-[linear-gradient(rgba(255,255,255,0.05)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.05)_1px,transparent_1px)] bg-[size:48px_48px]" />

        <div className="relative z-10 mx-auto max-w-7xl">
          <div className="mb-6 flex items-center justify-between gap-4 rounded-2xl border border-cyan-300/20 bg-cyan-300/10 px-5 py-4 backdrop-blur">
            <div>
              <p className="text-sm font-medium text-cyan-100">
                GeoRisk Dublin is currently in active development.
              </p>
              <p className="mt-1 text-sm text-slate-300">
                New datasets, weather overlays, and climate hazard layers are being added continuously.
              </p>
            </div>

            <div className="hidden rounded-full border border-emerald-300/20 bg-emerald-400/10 px-4 py-2 text-sm font-medium text-emerald-200 md:block">
              Live beta
            </div>
          </div>

          <nav className="flex items-center justify-between gap-4 rounded-[1.75rem] border border-white/10 bg-slate-950/55 px-4 py-3 shadow-2xl shadow-slate-950/30 backdrop-blur-xl md:px-5">
            <GeoRiskLogo />
            <a
              href={WEBMAP_ROUTE}
              className="group hidden items-center gap-3 rounded-full border border-cyan-300/30 bg-gradient-to-r from-cyan-300 to-blue-400 px-7 py-3 text-base font-semibold text-slate-950 shadow-[0_0_35px_rgba(34,211,238,0.35)] transition duration-300 hover:scale-[1.03] hover:shadow-[0_0_45px_rgba(34,211,238,0.55)] md:inline-flex"
            >
              Open Webmap
              <Icon name="arrow" className="h-5 w-5 transition-transform duration-300 group-hover:translate-x-1" />
            </a>
          </nav>

          <div className="grid min-h-[78vh] items-center gap-12 py-16 lg:grid-cols-[1.05fr_0.95fr]">
            <div className="landing-fade-up">
              <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-cyan-300/20 bg-cyan-300/10 px-4 py-2 text-sm text-cyan-100">
                <Icon name="shield" className="h-4 w-4" />
                Inspired by Georisques France
              </div>
              <h1 className="max-w-4xl text-5xl font-semibold leading-tight tracking-normal md:text-7xl">
                See Dublin's climate risks in one place.
              </h1>
              <p className="mt-6 max-w-2xl text-lg leading-8 text-slate-300">
                GeoRisk Dublin brings Irish, local authority, environmental, and European Union datasets
                into a single webmap. Search a place, click the map, and understand the hazards affecting
                that location in a simple way.
              </p>
              <div className="mt-8 flex flex-col gap-3 sm:flex-row">
                <a
                  href={WEBMAP_ROUTE}
                  className="inline-flex items-center justify-center gap-2 rounded-full bg-cyan-300 px-6 py-3 font-medium text-slate-950 shadow-lg shadow-cyan-500/20 transition hover:bg-cyan-200"
                >
                  Explore risks
                  <Icon name="arrow" className="h-4 w-4" />
                </a>
                <a
                  href="#about"
                  className="inline-flex items-center justify-center rounded-full border border-white/10 bg-white/5 px-6 py-3 font-medium text-white transition hover:bg-white/10"
                >
                  Learn why it matters
                </a>
              </div>
            </div>

            <div className="landing-scale-in relative">
              <div className="rounded-[2rem] border border-white/10 bg-slate-950/70 p-4 shadow-2xl shadow-cyan-950/50 backdrop-blur">
                <div className="rounded-[1.5rem] border border-white/10 bg-[#0b1728] p-4">
                  <div className="mb-4 flex items-center justify-between">
                    <div>
                      <p className="text-sm text-slate-400">Selected area</p>
                      <p className="font-medium">Dublin Bay</p>
                    </div>
                    <div className="rounded-full bg-orange-400 px-3 py-1 text-xs font-semibold text-slate-950">
                      4 hazards
                    </div>
                  </div>
                  <div className="relative h-[360px] overflow-hidden rounded-2xl bg-[#101f35]">
                    <div className="absolute inset-0 opacity-30 bg-[linear-gradient(rgba(255,255,255,0.08)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.08)_1px,transparent_1px)] bg-[size:36px_36px]" />
                    <img
                      src="/images/dublin-map.png"
                      alt="Dublin map silhouette"
                      className="absolute left-1/2 top-1/2 z-[1] h-[76%] w-auto -translate-x-1/2 -translate-y-1/2 opacity-80 mix-blend-screen drop-shadow-[0_0_28px_rgba(255,255,255,0.18)]"
                    />
                    <div className="absolute left-10 top-12 z-[2] h-40 w-56 rounded-full bg-cyan-300/20 blur-xl" />
                    <div className="absolute bottom-10 right-8 z-[2] h-36 w-48 rounded-full bg-violet-400/20 blur-xl" />
                    <div className="absolute left-14 top-20 z-[3] h-44 w-64 rounded-[42%] border border-cyan-300/60 bg-cyan-300/10" />
                    <div className="absolute bottom-16 right-12 z-[3] h-36 w-56 rounded-[44%] border border-orange-300/60 bg-orange-300/10" />
                    <div className="absolute left-1/2 top-1/2 z-[4] flex -translate-x-1/2 -translate-y-1/2 flex-col items-center">
                      <svg width="52" height="68" viewBox="0 0 24 32" fill="none" aria-hidden="true">
                        <path d="M12 0C5.4 0 0 5.4 0 12c0 9 12 20 12 20s12-11 12-20C24 5.4 18.6 0 12 0Z" fill="#ff9d1c" />
                        <circle cx="12" cy="12" r="4" fill="#07111f" />
                      </svg>
                      <div className="mt-2 rounded-xl border border-white/10 bg-slate-950/80 px-4 py-3 text-sm shadow-xl backdrop-blur">
                        <p className="font-medium">Climate risk summary</p>
                        <p className="text-slate-400">Flood, heat, storm, rainfall</p>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section id="about" className="relative z-10 px-6 py-20 lg:px-16">
        <div className="mx-auto max-w-7xl">
          <div className="grid gap-8 lg:grid-cols-[0.9fr_1.1fr]">
            <div>
              <p className="mb-3 text-sm uppercase tracking-[0.32em] text-cyan-300">Purpose</p>
              <h2 className="text-3xl font-semibold tracking-normal md:text-5xl">
                Climate data should be easy to understand.
              </h2>
            </div>
            <p className="text-lg leading-8 text-slate-300">
              GeoRisk Dublin was created to close the gap between climate data availability and public access.
              It turns fragmented technical datasets into a clear spatial tool, helping people grasp the risks
              they face where they live, work, travel, or plan future projects.
            </p>
          </div>

          <div className="mt-12 grid gap-4 md:grid-cols-3">
            {purposeCards.map((item) => (
              <div key={item.title} className="rounded-3xl border border-white/10 bg-white/[0.04] p-6">
                <Icon name={item.icon} className="mb-5 h-7 w-7 text-cyan-300" />
                <h3 className="text-xl font-semibold">{item.title}</h3>
                <p className="mt-3 leading-7 text-slate-400">{item.text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="relative z-10 px-6 pb-24 lg:px-16">
        <div className="mx-auto max-w-7xl rounded-[2rem] border border-white/10 bg-white/[0.04] p-8 md:p-10">
          <div className="mb-8 flex flex-col justify-between gap-4 md:flex-row md:items-end">
            <div>
              <p className="mb-3 text-sm uppercase tracking-[0.32em] text-cyan-300">Hazards</p>
              <h2 className="text-3xl font-semibold tracking-normal md:text-4xl">
                Designed for Dublin's climate pressures.
              </h2>
            </div>
            <a href={WEBMAP_ROUTE} className="inline-flex w-fit items-center gap-2 rounded-full bg-white px-5 py-3 font-medium text-slate-950">
              Launch webmap
              <Icon name="arrow" className="h-4 w-4" />
            </a>
          </div>

          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {hazardCards.map((item) => (
              <div key={item.title} className="rounded-2xl bg-slate-950/50 p-5">
                <Icon name={item.icon} className="mb-4 h-7 w-7 text-orange-300" />
                <p className="font-medium">{item.title}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="relative z-10 border-t border-white/10 px-6 py-20 lg:px-16">
        <div className="mx-auto max-w-5xl rounded-[2rem] border border-white/10 bg-white/[0.04] p-8 backdrop-blur md:p-12">
          <div className="grid gap-10 md:grid-cols-[220px_1fr] md:items-center">
            <div className="flex justify-center md:justify-start">
              <div className="flex h-40 w-40 items-center justify-center rounded-3xl border border-cyan-300/20 bg-gradient-to-br from-cyan-400/10 to-violet-500/10 shadow-xl shadow-cyan-950/30">
                <div className="text-center">
                  <p className="text-5xl font-semibold text-cyan-300">CF</p>
                  <p className="mt-2 text-xs uppercase tracking-[0.4em] text-slate-400">Author</p>
                </div>
              </div>
            </div>

            <div>
              <p className="mb-3 text-sm uppercase tracking-[0.32em] text-cyan-300">About the author</p>
              <h2 className="text-3xl font-semibold tracking-normal text-white md:text-4xl">
                Charlotte de Ferrars
              </h2>

              <p className="mt-6 leading-8 text-slate-300">
                Charlotte de Ferrars works across climate resilience, geospatial systems, digital twins,
                public engagement, and urban sustainability. Her work focuses on making complex environmental
                and climate information more accessible through interactive tools, mapping platforms, and
                participatory approaches.
              </p>

              <p className="mt-4 leading-8 text-slate-400">
                GeoRisk Dublin was developed to help bridge the gap between technical climate datasets and
                public understanding, allowing users to quickly explore and understand environmental risks
                affecting Dublin.
              </p>

              <div className="mt-8 flex flex-wrap gap-3">
                <a
                  href="https://www.linkedin.com/in/charlotte-de-ferrars-217a91203/"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 rounded-full bg-cyan-300 px-5 py-3 font-medium text-slate-950 transition hover:bg-cyan-200"
                >
                  View LinkedIn
                  <Icon name="arrow" className="h-4 w-4" />
                </a>

                <a
                  href="https://buymeacoffee.com/georiskdublin"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 rounded-full border border-orange-300/30 bg-orange-400/10 px-5 py-3 font-medium text-orange-200 backdrop-blur transition hover:bg-orange-400/20"
                >
                  Buy Me a Coffee
                </a>
              </div>

              <p className="mt-5 max-w-2xl text-sm leading-7 text-slate-500">
                GeoRisk Dublin is an independent project. Contributions help support hosting, new datasets,
                maintenance, and future development.
              </p>
            </div>
          </div>
        </div>
      </section>

      <section className="relative z-10 px-6 pb-24 lg:px-16">
        <div className="mx-auto max-w-5xl rounded-[2rem] border border-white/10 bg-slate-950/40 p-8 backdrop-blur md:p-10">
          <div className="flex flex-col gap-6 md:flex-row md:items-center md:justify-between">
            <div>
              <p className="text-sm uppercase tracking-[0.32em] text-cyan-300">Community contribution</p>
              <h2 className="mt-2 text-3xl font-semibold tracking-normal text-white">Suggest a dataset</h2>
              <p className="mt-4 max-w-3xl leading-8 text-slate-400">
                Know of a useful environmental, climate, infrastructure, or community dataset that should
                appear on GeoRisk Dublin? Submit suggestions for future integration into the platform.
              </p>
            </div>

            <a
              href="mailto:hello@georiskdublin.ie?subject=Dataset%20Suggestion"
              className="inline-flex h-fit items-center gap-2 rounded-full border border-cyan-300/20 bg-cyan-300/10 px-5 py-3 font-medium text-cyan-100 transition hover:bg-cyan-300/20"
            >
              Suggest a Dataset
              <Icon name="arrow" className="h-4 w-4" />
            </a>
          </div>
        </div>
      </section>
    </main>
  );
}
