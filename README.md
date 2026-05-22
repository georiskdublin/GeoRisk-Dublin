# UrbanFoundry

UrbanFoundry is a simple MVP web map for checking which climate risk polygons overlap a clicked point.

The app opens a dark MapLibre map centred on Dublin. When a user clicks the map, the app sends the clicked longitude and latitude to Supabase/PostGIS, calls `get_risks_at_point(lon, lat)`, and displays matching `climate_risks` records in a popup.

## File structure

```text
urbanfoundry/
  index.html
  package.json
  .env.example
  README.md
  sql/
    climate_risks.sql
  scripts/
    scrape_wu_dublin_pws.py
  public/
    data/
      nifm_dublin1.geojson
      nifm_dublin2.geojson
      nifm_dublin3.geojson
      ncfhm_dublin_low1.geojson
      ncfhm_dublin_low2.geojson
      ncfhm_dublin_low3.geojson
      ncfhm_dublin_low4.geojson
      ncfhm_dublin_low5.geojson
      ncfhm_dublin_high1.geojson
      ncfhm_dublin_high2.geojson
      ncfhm_dublin_high3.geojson
      heatcool_dublin.geojson
      gsi_surface_water_dublin.geojson
      gsi_groundwater_dublin.geojson
      power_outages_dublin.geojson
      power_outages_idw_dublin.geojson
      power_outages_idw_dublin.png
      wu_dublin_latest_valid_year.geojson
  src/
    App.jsx
    main.jsx
    styles.css
    supabaseClient.js
  output/
    generated Weather Underground CSV and GeoJSON files
```

## Requirements

- Node.js 18 or newer
- A Supabase project with PostGIS enabled

## Setup

1. Install dependencies:

```bash
npm install
```

2. Create a local environment file:

```bash
cp .env.example .env.local
```

3. Add your Supabase credentials to `.env.local`:

```bash
VITE_SUPABASE_URL=https://your-project-ref.supabase.co
VITE_SUPABASE_ANON_KEY=your-anon-public-key
VITE_AQICN_TOKEN=your-aqicn-token
```

Use the Supabase anon public key. Do not put the service role key in the frontend.

The AQICN token is optional. It enables the air quality toggle for nearby Dublin stations including Sandymount Green, Dun Laoghaire, Dublin Port, Rathmines, Ballyfermot, Cabra, and Pearse Street. You can request a token from `https://aqicn.org/data-platform/token/`.

4. In Supabase, open the SQL Editor and run:

```text
sql/climate_risks.sql
```

This creates the `climate_risks` table, adds a spatial index, creates the `get_risks_at_point` helper function, enables read access for the anon role, and inserts one sample Dublin polygon.

5. Start the app:

```bash
npm run dev
```

6. Open the local URL shown in the terminal. Click near central Dublin to confirm the sample polygon returns:

```text
Climate risks at this location:

Coastal Flooding 1% AEP
```

Click outside the sample polygon to confirm:

```text
No mapped climate risks found at this location.
```

## Supabase table

Expected table:

```text
climate_risks
  id
  risk_name
  risk_type
  severity
  source
  geom
```

The geometry is stored as `geometry(multipolygon, 4326)`.

## Loaded NIFM file

The file `nifm_ext_f_c.zip` was converted into three Dublin-area GeoJSON overlays in `public/data/`:

```text
nifm_dublin1.geojson  1 in 20 year flood extent
nifm_dublin2.geojson  1 in 100 year flood extent
nifm_dublin3.geojson  1 in 1000 year flood extent
```

The source shapefiles use Irish Transverse Mercator, so they were reprojected to WGS84 for MapLibre and clipped to the Dublin map area. Clicks on the map also check these loaded file layers locally, even before Supabase credentials are configured.

## Loaded NCFHM coastal files

The files `ncfhm_itm_ext_c_c_1000yr_200yr_10yr.zip` and `ncfhm_itm_ext_c_c_2yr_5yr_20yr_50yr_100yr.zip` were also converted into Dublin-area GeoJSON overlays:

```text
ncfhm_dublin_low1.geojson   1 in 2 year coastal flood extent
ncfhm_dublin_low2.geojson   1 in 5 year coastal flood extent
ncfhm_dublin_high1.geojson  1 in 10 year coastal flood extent
ncfhm_dublin_low3.geojson   1 in 20 year coastal flood extent
ncfhm_dublin_low4.geojson   1 in 50 year coastal flood extent
ncfhm_dublin_low5.geojson   1 in 100 year coastal flood extent
ncfhm_dublin_high2.geojson  1 in 200 year coastal flood extent
ncfhm_dublin_high3.geojson  1 in 1000 year coastal flood extent
```

These layers are shown in the map legend and are included in click popup results.

## Derived Heat And Cold Exposure

The file `HeatCoolingDemand2021_ESPG3857.zip` was converted into `public/data/heatcool_dublin.geojson` for the Dublin NUTS3 region.

UrbanFoundry derives two plain-language layers from the dataset:

```text
Cold exposure / heating need = derived from totalh_m2
Heat exposure / cooling need = derived from totalc_m2
```

The derived classes are `Lower`, `Moderate`, `High`, and `Very high`, based on Dublin-region quantile breaks from the source data. These layers should be read as energy-demand exposure indicators, not direct health vulnerability scores.

## Surface Water Flooding

The archive `IE_GSI_Historic_Flooding_Data_20k_IE26_ITM.zip` was converted into local Dublin-area flood overlays:

```text
gsi_surface_water_dublin.geojson  Winter 2015/2016 surface-water flooding
gsi_groundwater_dublin.geojson    Historic groundwater flooding
```

The surface-water layer shows fluvial and pluvial flooding observed during winter 2015/2016. The source metadata notes that urban areas are excluded, so it should be treated as observed evidence rather than a complete citywide surface-water flood model.

## Power Outage History

The site `https://wattsgoinon.com/` publishes `location_stats.json`, including coordinates and historical outage summary fields.

UrbanFoundry converts the Dublin-area subset into:

```text
public/data/power_outages_dublin.geojson
```

The available source range at the time of import was `23 Jan 2025` to `19 May 2026`, so the layer is labelled as available outage history rather than a complete two-year archive.

The map uses an IDW interpolation surface derived from `totalOutageHours`. The visible layer is a smooth transparent PNG clipped to the Dublin NUTS3 boundary from the heating/cooling demand layer. A hidden grid supports click popups, and small dark reference dots show the original outage locations.

## Noise Monitoring

UrbanFoundry includes a `Noise levels` toggle for Dublin City Council's Sonitus environmental sound monitors.

The layer uses the Smart Dublin Sonitus API:

```text
https://data.smartdublin.ie/sonitus-api/api/monitors
```

The public API credentials are listed in the Smart Dublin dataset metadata and are included in the app code for this open-data layer. If live readings are unavailable, the map still shows the known Dublin noise monitor locations so the layer remains usable.

Noise colours are simplified for a non-technical audience:

```text
Quiet         under 45 dB
Noticeable    45-55 dB
Busy          55-65 dB
Loud          65-75 dB
Very loud     75+ dB
```

## Weather Underground Station Scraper

The script [scripts/scrape_wu_dublin_pws.py](C:/Users/cdefe/Documents/Codex/2026-05-20/build-a-simple-mvp-webmap-called-2/scripts/scrape_wu_dublin_pws.py) prepares annual Weather Underground PWS summaries for Dublin station heatmaps and IDW interpolation.

Install the scraper dependencies:

```bash
python -m pip install -r requirements-scraper.txt
```

Run a small test first:

```bash
python scripts/scrape_wu_dublin_pws.py --limit 2
```

Run the full scrape:

```bash
python scripts/scrape_wu_dublin_pws.py
```

Outputs are written to `output/`:

```text
output/wu_dublin_annual_summary.csv
output/wu_dublin_daily_records.csv
output/wu_dublin_annual_station_year.geojson
output/wu_dublin_latest_valid_year.geojson
output/wu_dublin_interpolation_ready.csv
```

The scraper uses the Weather.com PWS JSON endpoints exposed by the Weather Underground dashboard page source. This avoids the blank rendered table issue. It retries failed requests, waits between requests, skips stations with no data, writes progress after each station, and saves backups every 10 stations. The `output/` folder is ignored by git because the generated files can become large.

For map testing, copy the latest-valid-year GeoJSON into `public/data/`:

```bash
copy output\wu_dublin_latest_valid_year.geojson public\data\wu_dublin_latest_valid_year.geojson
```

The `Weather stations` toggle reads that file. The current test output has no station rows, so the layer loads but does not draw points until the scraper successfully collects station data.

## SQL

The full SQL lives in `sql/climate_risks.sql`.

The lookup function uses a WGS84 point from the clicked map coordinates:

```sql
st_setsrid(st_point(lon, lat), 4326)
```

and checks it against polygon geometry with `st_intersects`.

## Notes

- The dark basemap uses Carto Dark Matter through MapLibre GL JS.
- The frontend only uses `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY`.
- The optional air quality layer uses `VITE_AQICN_TOKEN` and fetches nearby Dublin stations from the World Air Quality Index / AQICN API.
- The noise layer uses Dublin City Council / Smart Dublin open data from the Sonitus monitoring network.
- No login, dashboard, analytics, or AI features are included.
