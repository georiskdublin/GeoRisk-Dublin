import React, { useEffect, useRef, useState } from 'react';
import maplibregl from 'maplibre-gl';
import { hasSupabaseConfig, supabase } from './supabaseClient';
import LandingPage from './pages/LandingPage.jsx';

const DUBLIN_CENTER = [-6.2603, 53.3498];
const DARK_BASEMAP_STYLE =
  'https://basemaps.cartocdn.com/gl/dark-matter-gl-style/style.json';
const EXPOSURE_SOURCE_ID = 'heat-cold-exposure';
const COLD_EXPOSURE_LAYER_ID = 'cold-exposure';
const HEAT_EXPOSURE_LAYER_ID = 'heat-exposure';
const SURFACE_WATER_SOURCE_ID = 'gsi-surface-water-flooding';
const SURFACE_WATER_FILL_LAYER_ID = 'gsi-surface-water-flooding-fill';
const SURFACE_WATER_LINE_LAYER_ID = 'gsi-surface-water-flooding-line';
const GROUNDWATER_SOURCE_ID = 'gsi-groundwater-flooding';
const GROUNDWATER_FILL_LAYER_ID = 'gsi-groundwater-flooding-fill';
const GROUNDWATER_LINE_LAYER_ID = 'gsi-groundwater-flooding-line';
const FLOODINFO_WMS_BASE_URL = 'https://www.floodinfo.ie/geoserver/wms';
const POWER_OUTAGE_SOURCE_ID = 'power-outages';
const POWER_OUTAGE_IDW_LAYER_ID = 'power-outages-idw';
const POWER_OUTAGE_IMAGE_SOURCE_ID = 'power-outages-idw-image';
const POWER_OUTAGE_IMAGE_LAYER_ID = 'power-outages-idw-image';
const POWER_OUTAGE_POINT_LAYER_ID = 'power-outages-reference-points';
const NOISE_SOURCE_ID = 'noise-monitors';
const NOISE_LAYER_ID = 'noise-monitor';
const RADON_SOURCE_ID = 'radon-risk';
const RADON_FILL_LAYER_ID = 'radon-risk-fill';
const RADON_LINE_LAYER_ID = 'radon-risk-line';
const LANDSLIDE_EXTENTS_SOURCE_ID = 'gsi-landslide-extents';
const LANDSLIDE_EXTENTS_FILL_LAYER_ID = 'gsi-landslide-extents-fill';
const LANDSLIDE_EXTENTS_LINE_LAYER_ID = 'gsi-landslide-extents-line';
const LANDSLIDE_LOCATIONS_SOURCE_ID = 'gsi-landslide-locations';
const LANDSLIDE_LOCATIONS_LAYER_ID = 'gsi-landslide-locations-point';
const WEATHER_SOURCE_ID = 'wu-weather-stations';
const WEATHER_LAYER_ID = 'wu-weather-station';
const WEATHER_DATA_URL = '/data/wu_dublin_latest_valid_year.geojson';
const WEATHER_IDW_SOURCE_ID = 'wu-weather-idw';
const WEATHER_IDW_DATA_URL = '/data/wu_weather_idw_dublin.geojson';
const WEATHER_HOT_IDW_LAYER_ID = 'wu-weather-hot-idw';
const WEATHER_COLD_IDW_LAYER_ID = 'wu-weather-cold-idw';
const WEATHER_RAIN_IDW_LAYER_ID = 'wu-weather-rain-idw';
const WEATHER_WIND_IDW_LAYER_ID = 'wu-weather-wind-idw';
const WEATHER_IDW_RASTER_COORDINATES = [
  [-6.54781, 53.63491],
  [-5.99727, 53.63491],
  [-5.99727, 53.17847],
  [-6.54781, 53.17847],
];
const HIDDEN_QUERY_OPACITY = 0.001;
const SONITUS_API_BASE_URL = 'https://data.smartdublin.ie/sonitus-api/api';
// Public API credentials published with the Smart Dublin Sonitus dataset.
const SONITUS_API_CREDENTIALS = {
  username: 'dublincityapi',
  password: 'Xpa5vAQ9ki',
};
const POWER_OUTAGE_LEVELS = [
  { label: 'Lower', color: '#22c55e' },
  { label: 'Moderate', color: '#d9f99d' },
  { label: 'High', color: '#f59e0b' },
  { label: 'Very high', color: '#dc2626' },
];
const NOISE_LEVELS = [
  { label: 'Quiet', range: 'under 45 dB', color: '#38bdf8' },
  { label: 'Noticeable', range: '45-55 dB', color: '#22c55e' },
  { label: 'Busy', range: '55-65 dB', color: '#facc15' },
  { label: 'Loud', range: '65-75 dB', color: '#f97316' },
  { label: 'Very loud', range: '75+ dB', color: '#ef4444' },
];
const RADON_LEVELS = [
  { label: '1 in 20 homes', color: '#fef3c7' },
  { label: '1 in 10 homes', color: '#fb923c' },
  { label: '1 in 5 homes', color: '#dc2626' },
];
const LANDSLIDE_LEVELS = [
  { label: 'Mapped extent', color: '#a16207' },
  { label: 'Recorded location', color: '#facc15' },
];
const NOISE_ROUND4_LEVELS = [
  { label: '40-44 dB', color: '#7dd3fc' },
  { label: '45-49 dB', color: '#38bdf8' },
  { label: '50-54 dB', color: '#22c55e' },
  { label: '55-59 dB', color: '#facc15' },
  { label: '60-64 dB', color: '#fb923c' },
  { label: '65-69 dB', color: '#f97316' },
  { label: '70+ dB', color: '#dc2626' },
];
const NOISE_CONTOURS_SOURCE_ID = 'epa-noise-contours-combined';
const NOISE_CONTOURS_FILL_LAYER_ID = 'epa-noise-contours-fill';
const NOISE_CONTOURS_LINE_LAYER_ID = 'epa-noise-contours-line';
const NOISE_ROUND4_LAYERS = [
  {
    id: 'noise-round4-airport',
    label: 'Round 4 airport',
    sourceId: 'noise-round4-airport',
    fillLayerId: 'noise-round4-airport-fill',
    lineLayerId: 'noise-round4-airport-line',
    file: '/data/noise_airport_dublin.geojson',
  },
  {
    id: 'noise-round4-industry',
    label: 'Round 4 industry',
    sourceId: 'noise-round4-industry',
    fillLayerId: 'noise-round4-industry-fill',
    lineLayerId: 'noise-round4-industry-line',
    file: '/data/noise_industry_dublin.geojson',
  },
  {
    id: 'noise-round4-rail',
    label: 'Round 4 rail',
    sourceId: 'noise-round4-rail',
    fillLayerId: 'noise-round4-rail-fill',
    lineLayerId: 'noise-round4-rail-line',
    file: '/data/noise_rail_dublin.geojson',
  },
  {
    id: 'noise-round3-airport',
    label: 'Round 3 airport',
    sourceId: 'noise-round3-airport',
    fillLayerId: 'noise-round3-airport-fill',
    lineLayerId: 'noise-round3-airport-line',
    file: '/data/noise_round3_airport_dublin.geojson',
  },
  {
    id: 'noise-round3-rail',
    label: 'Round 3 rail',
    sourceId: 'noise-round3-rail',
    fillLayerId: 'noise-round3-rail-fill',
    lineLayerId: 'noise-round3-rail-line',
    file: '/data/noise_round3_rail_dublin.geojson',
  },
  {
    id: 'noise-round3-road',
    label: 'Round 3 road',
    sourceId: 'noise-round3-road',
    fillLayerId: 'noise-round3-road-fill',
    lineLayerId: 'noise-round3-road-line',
    file: '/data/noise_round3_road_dublin.geojson',
  },
];
const WEATHER_IDW_LAYERS = [
  {
    id: WEATHER_HOT_IDW_LAYER_ID,
    label: 'Hottest day',
    helpText: 'IDW annual maximum temperature',
    field: 'hotDayC',
    classField: 'hotDayClass',
    imageSourceId: 'wu-weather-hot-idw-image',
    imageLayerId: 'wu-weather-hot-idw-raster',
    imageUrl: '/data/wu_weather_hot_idw_dublin.png',
    unit: 'C',
    levels: [
      { label: 'Cooler', color: '#38bdf8' },
      { label: 'Warm', color: '#a3e635' },
      { label: 'Hot', color: '#f59e0b' },
      { label: 'Hottest', color: '#dc2626' },
    ],
  },
  {
    id: WEATHER_COLD_IDW_LAYER_ID,
    label: 'Coldest day',
    helpText: 'IDW annual minimum temperature',
    field: 'coldDayC',
    classField: 'coldDayClass',
    imageSourceId: 'wu-weather-cold-idw-image',
    imageLayerId: 'wu-weather-cold-idw-raster',
    imageUrl: '/data/wu_weather_cold_idw_dublin.png',
    unit: 'C',
    levels: [
      { label: 'Coldest', color: '#1d4ed8' },
      { label: 'Cold', color: '#38bdf8' },
      { label: 'Milder', color: '#a3e635' },
      { label: 'Mildest', color: '#f59e0b' },
    ],
  },
  {
    id: WEATHER_RAIN_IDW_LAYER_ID,
    label: 'Total rainfall',
    helpText: 'IDW annual rainfall total',
    field: 'rainfallMm',
    classField: 'rainfallClass',
    imageSourceId: 'wu-weather-rain-idw-image',
    imageLayerId: 'wu-weather-rain-idw-raster',
    imageUrl: '/data/wu_weather_rain_idw_dublin.png',
    unit: 'mm',
    levels: [
      { label: 'Drier', color: '#38bdf8' },
      { label: 'Moderate', color: '#22c55e' },
      { label: 'Wet', color: '#f59e0b' },
      { label: 'Wettest', color: '#dc2626' },
    ],
  },
  {
    id: WEATHER_WIND_IDW_LAYER_ID,
    label: 'Maximum wind speed',
    helpText: 'QA-passed IDW annual maximum wind gust',
    field: 'maxWindKph',
    classField: 'maxWindClass',
    imageSourceId: 'wu-weather-wind-idw-image',
    imageLayerId: 'wu-weather-wind-idw-raster',
    imageUrl: '/data/wu_weather_wind_idw_dublin.png',
    unit: 'kph',
    levels: [
      { label: 'Lower', color: '#38bdf8' },
      { label: 'Moderate', color: '#a3e635' },
      { label: 'High', color: '#f59e0b' },
      { label: 'Very high', color: '#dc2626' },
    ],
  },
];
const NOISE_MONITORS = [
  {
    serial: 'DCC-001',
    name: 'Noise 1',
    place: 'Drumcondra Library',
    description: 'Public library in Drumcondra, close to recreational park and local traffic.',
    coordinates: [-6.259, 53.3699],
    url: 'https://dublincityairandnoise.ie/monitor/DCC-001',
  },
  {
    serial: '01749',
    name: 'Noise 2',
    place: 'Bull Island',
    description: 'Nature conservation area and wildlife habitat.',
    coordinates: [-6.1493, 53.3687],
    url: 'https://dublincityairandnoise.ie/monitor/01749',
  },
  {
    serial: '01508',
    name: 'Noise 3',
    place: 'Ballyfermot Civic Centre',
    description: 'Civic centre monitor in Ballyfermot.',
    coordinates: [-6.3629, 53.3433],
    url: 'https://dublincityairandnoise.ie/monitor/01508',
  },
  {
    serial: '10118',
    name: 'Noise 4',
    place: 'Ballymun',
    description: 'Public library near a busy route into the city.',
    coordinates: [-6.2648, 53.3904],
    url: 'https://dublincityairandnoise.ie/monitor/10118',
  },
  {
    serial: '01548',
    name: 'Noise 5',
    place: 'DCC Rowing Club',
    description: 'Rowing club close to Phoenix Park and local traffic.',
    coordinates: [-6.321, 53.3461],
    url: 'https://dublincityairandnoise.ie/monitor/01548',
  },
  {
    serial: '10115',
    name: 'Noise 6',
    place: 'Walkinstown',
    description: 'Public library in Walkinstown, influenced by local traffic.',
    coordinates: [-6.3219, 53.3195],
    url: 'https://dublincityairandnoise.ie/monitor/10115',
  },
  {
    serial: 'DCC-007',
    name: 'Noise 7',
    place: 'Woodstock Gardens',
    description: 'Retirement village in Ranelagh near a busy route.',
    coordinates: [-6.2477, 53.3235],
    url: 'https://dublincityairandnoise.ie/monitor/DCC-007',
  },
  {
    serial: '01870',
    name: 'Noise 8',
    place: 'Navan Road',
    description: 'Busy artery into the city, near Phoenix Park and homes.',
    coordinates: [-6.3256, 53.3708],
    url: 'https://dublincityairandnoise.ie/monitor/01870',
  },
  {
    serial: '01575',
    name: 'Noise 9',
    place: 'Raheny',
    description: 'Public library in Raheny, influenced by local traffic.',
    coordinates: [-6.1728, 53.38],
    url: 'https://dublincityairandnoise.ie/monitor/01575',
  },
  {
    serial: '01737',
    name: 'Noise 10',
    place: 'Ringsend Sports Centre',
    description: 'Sports centre close to a busy traffic route.',
    coordinates: [-6.22, 53.34],
    url: 'https://dublincityairandnoise.ie/monitor/01737',
  },
  {
    serial: 'DCC-011',
    name: 'Noise 11',
    place: 'Chancery Park',
    description: 'City-centre green area close to Luas and busy quays.',
    coordinates: [-6.2722, 53.3467],
    url: 'https://dublincityairandnoise.ie/monitor/DCC-011',
  },
  {
    serial: 'DCC-012',
    name: 'Noise 12',
    place: 'Blessington Basin',
    description: 'Designated quiet urban area in a city-centre park.',
    coordinates: [-6.2709, 53.3572],
    url: 'https://dublincityairandnoise.ie/monitor/DCC-012',
  },
  {
    serial: '01550',
    name: 'Noise 13',
    place: 'Dolphins Barn',
    description: 'Residential area influenced by local traffic.',
    coordinates: [-6.2925, 53.3311],
    url: 'https://dublincityairandnoise.ie/monitor/01550',
  },
  {
    serial: '01549',
    name: 'Noise 15',
    place: 'Mellows Park',
    description: 'Residential area influenced by local traffic.',
    coordinates: [-6.3039, 53.3903],
    url: 'https://dublincityairandnoise.ie/monitor/01549',
  },
  {
    serial: '01509',
    name: 'Noise 17',
    place: 'Strand Road',
    description: 'Roadside monitor near Sandymount and Irishtown.',
    coordinates: [-6.2088, 53.328],
    url: 'https://dublincityairandnoise.ie/monitor/01509',
  },
];
const EXPOSURE_LAYERS = [
  {
    id: COLD_EXPOSURE_LAYER_ID,
    label: 'Cold exposure',
    helpText: 'Heating need',
    field: 'coldExposure',
    valueField: 'heatingNeed',
    unit: 'heating intensity',
    colors: {
      Lower: '#dbeafe',
      Moderate: '#93c5fd',
      High: '#3b82f6',
      'Very high': '#1e3a8a',
    },
  },
  {
    id: HEAT_EXPOSURE_LAYER_ID,
    label: 'Heat exposure',
    helpText: 'Cooling need',
    field: 'heatExposure',
    valueField: 'coolingNeed',
    unit: 'cooling intensity',
    colors: {
      Lower: '#fef3c7',
      Moderate: '#fbbf24',
      High: '#f97316',
      'Very high': '#b91c1c',
    },
  },
];
const FILE_RISK_LAYERS = [
  {
    id: 'nifm-0020',
    label: 'NIFM 1 in 20',
    displayLabel: '1 in 20 chance',
    group: 'River flooding',
    sourceName: 'NIFM file',
    riskType: 'Flood extent',
    returnPeriod: '1 in 20 year',
    file: '/data/nifm_dublin1.geojson',
    color: '#38bdf8',
  },
  {
    id: 'nifm-0100',
    label: 'NIFM 1 in 100',
    displayLabel: '1 in 100 chance',
    group: 'River flooding',
    sourceName: 'NIFM file',
    riskType: 'Flood extent',
    returnPeriod: '1 in 100 year',
    file: '/data/nifm_dublin2.geojson',
    color: '#f59e0b',
  },
  {
    id: 'nifm-1000',
    label: 'NIFM 1 in 1000',
    displayLabel: '1 in 1000 chance',
    group: 'River flooding',
    sourceName: 'NIFM file',
    riskType: 'Flood extent',
    returnPeriod: '1 in 1000 year',
    file: '/data/nifm_dublin3.geojson',
    color: '#ef4444',
  },
  {
    id: 'ncfhm-0002',
    label: 'NCFHM 1 in 2',
    displayLabel: '1 in 2 chance',
    group: 'Coastal flooding',
    sourceName: 'NCFHM coastal file',
    riskType: 'Coastal flood extent',
    returnPeriod: '1 in 2 year',
    file: '/data/ncfhm_dublin_low1.geojson',
    color: '#7dd3fc',
  },
  {
    id: 'ncfhm-0005',
    label: 'NCFHM 1 in 5',
    displayLabel: '1 in 5 chance',
    group: 'Coastal flooding',
    sourceName: 'NCFHM coastal file',
    riskType: 'Coastal flood extent',
    returnPeriod: '1 in 5 year',
    file: '/data/ncfhm_dublin_low2.geojson',
    color: '#38bdf8',
  },
  {
    id: 'ncfhm-0010',
    label: 'NCFHM 1 in 10',
    displayLabel: '1 in 10 chance',
    group: 'Coastal flooding',
    sourceName: 'NCFHM coastal file',
    riskType: 'Coastal flood extent',
    returnPeriod: '1 in 10 year',
    file: '/data/ncfhm_dublin_high1.geojson',
    color: '#0ea5e9',
  },
  {
    id: 'ncfhm-0020',
    label: 'NCFHM 1 in 20',
    displayLabel: '1 in 20 chance',
    group: 'Coastal flooding',
    sourceName: 'NCFHM coastal file',
    riskType: 'Coastal flood extent',
    returnPeriod: '1 in 20 year',
    file: '/data/ncfhm_dublin_low3.geojson',
    color: '#0284c7',
  },
  {
    id: 'ncfhm-0050',
    label: 'NCFHM 1 in 50',
    displayLabel: '1 in 50 chance',
    group: 'Coastal flooding',
    sourceName: 'NCFHM coastal file',
    riskType: 'Coastal flood extent',
    returnPeriod: '1 in 50 year',
    file: '/data/ncfhm_dublin_low4.geojson',
    color: '#2563eb',
  },
  {
    id: 'ncfhm-0100',
    label: 'NCFHM 1 in 100',
    displayLabel: '1 in 100 chance',
    group: 'Coastal flooding',
    sourceName: 'NCFHM coastal file',
    riskType: 'Coastal flood extent',
    returnPeriod: '1 in 100 year',
    file: '/data/ncfhm_dublin_low5.geojson',
    color: '#4f46e5',
  },
  {
    id: 'ncfhm-0200',
    label: 'NCFHM 1 in 200',
    displayLabel: '1 in 200 chance',
    group: 'Coastal flooding',
    sourceName: 'NCFHM coastal file',
    riskType: 'Coastal flood extent',
    returnPeriod: '1 in 200 year',
    file: '/data/ncfhm_dublin_high2.geojson',
    color: '#7c3aed',
  },
  {
    id: 'ncfhm-1000',
    label: 'NCFHM 1 in 1000',
    displayLabel: '1 in 1000 chance',
    group: 'Coastal flooding',
    sourceName: 'NCFHM coastal file',
    riskType: 'Coastal flood extent',
    returnPeriod: '1 in 1000 year',
    file: '/data/ncfhm_dublin_high3.geojson',
    color: '#c026d3',
  },
];
const FILE_RISK_FILL_LAYER_IDS = FILE_RISK_LAYERS.map((layer) => `${layer.id}-fill`);
const FILE_RISK_LINE_LAYER_IDS = FILE_RISK_LAYERS.map((layer) => `${layer.id}-line`);
const RAINFALL_FLOOD_LAYERS = [
  {
    id: 'rainfall-flood-low',
    label: 'Rainfall - Low',
    displayLabel: 'Low probability',
    layerName: 'esds_floodmaps:ext_p_c_1000',
    color: '#dbeafe',
    filter: 'sepia(1) saturate(4) hue-rotate(170deg) brightness(1.2)',
    opacity: 0.36,
  },
  {
    id: 'rainfall-flood-medium',
    label: 'Rainfall - Medium',
    displayLabel: 'Medium probability',
    layerName: 'esds_floodmaps:ext_p_c_0100',
    color: '#facc15',
    filter: 'sepia(1) saturate(5) hue-rotate(350deg) brightness(1.05)',
    opacity: 0.54,
  },
  {
    id: 'rainfall-flood-high',
    label: 'Rainfall - High',
    displayLabel: 'High probability',
    layerName: 'esds_floodmaps:ext_p_c_0010',
    color: '#dc2626',
    filter: 'sepia(1) saturate(6) hue-rotate(320deg) brightness(0.9)',
    opacity: 0.82,
  },
];
const LEGEND_GROUPS = [
  {
    title: 'River flooding',
    description: 'Flood water from rivers and streams.',
    layers: FILE_RISK_LAYERS.filter((layer) => layer.group === 'River flooding'),
  },
  {
    title: 'Coastal flooding',
    description: 'Flood water from the sea.',
    layers: FILE_RISK_LAYERS.filter((layer) => layer.group === 'Coastal flooding'),
  },
  {
    title: 'Rainfall flooding',
    description: 'Modelled direct rainfall, also called pluvial flooding.',
    layers: RAINFALL_FLOOD_LAYERS,
  },
];

const FLOOD_GROUP_SOURCES = {
  'River flooding': 'OPW National Indicative Fluvial Mapping',
  'Coastal flooding': 'OPW National Coastal Flood Hazard Mapping',
};

const EXPOSURE_LAYER_SOURCES = {
  [COLD_EXPOSURE_LAYER_ID]: 'GeoRisk Dublin derived layer',
  [HEAT_EXPOSURE_LAYER_ID]: 'GeoRisk Dublin derived layer',
};

function getFloodGroupSource(title) {
  return FLOOD_GROUP_SOURCES[title] || 'OPW flood mapping';
}

function getExposureLayerSource(layerId) {
  return EXPOSURE_LAYER_SOURCES[layerId] || 'GeoRisk Dublin';
}

function getWeatherLayerSource() {
  return 'Weather Underground PWS';
}

function getNoiseLevel(decibels) {
  if (!Number.isFinite(decibels)) return { label: 'Monitor location', color: '#94a3b8' };
  if (decibels < 45) return { label: 'Quiet', color: '#38bdf8' };
  if (decibels < 55) return { label: 'Noticeable', color: '#22c55e' };
  if (decibels < 65) return { label: 'Busy', color: '#facc15' };
  if (decibels < 75) return { label: 'Loud', color: '#f97316' };
  return { label: 'Very loud', color: '#ef4444' };
}

function formatPopupContent(climateRisks, fileRisks, supabaseConfigured) {
  if (!climateRisks.length && !fileRisks.length) {
    return '<strong>No mapped climate risks found at this location.</strong>';
  }

  const climateItems = climateRisks
    .map((risk) => `
        <li>
          <strong>${escapeHtml(risk.risk_name)}</strong>
          <span>${escapeHtml(risk.risk_type || 'Unknown type')} · ${escapeHtml(risk.severity || 'Unknown severity')}</span>
          ${risk.source ? `<small>Source: ${escapeHtml(risk.source)}</small>` : ''}
        </li>
      `)
    .join('');
  const fileItems = fileRisks
    .map((risk) => `
        <li>
          <strong>${escapeHtml(risk.label)}</strong>
          <span>${escapeHtml(risk.riskType)} · ${escapeHtml(risk.returnPeriod)}</span>
          <small>Source: ${escapeHtml(risk.sourceName)}</small>
        </li>
      `)
    .join('');
  const missingConfig = supabaseConfigured
    ? ''
    : '<p class="popup-note">Add Supabase credentials to include database climate risk records.</p>';

  return `
    <strong>Climate risks at this location:</strong>
    <ul>${climateItems}${fileItems}</ul>
    ${missingConfig}
  `;
}

function formatNoisePopup(properties) {
  const decibels = Number(properties.decibels);
  const readingText = Number.isFinite(decibels)
    ? `${decibels.toFixed(1)} dB(A)`
    : 'Latest reading not available';

  return `
    <strong>Noise level at this monitor:</strong>
    <ul>
      <li>
        <strong>${escapeHtml(properties.place || properties.name)}</strong>
        <span>${escapeHtml(readingText)} - ${escapeHtml(properties.level)}</span>
        ${properties.description ? `<small>${escapeHtml(properties.description)}</small>` : ''}
        ${properties.updatedAt ? `<small>Updated: ${escapeHtml(properties.updatedAt)}</small>` : ''}
      </li>
    </ul>
    <p class="popup-note">Source: Dublin City Council / Smart Dublin Sonitus noise monitoring network.</p>
  `;
}

function formatRadonPopup(properties) {
  return `
    <strong>Radon risk area</strong>
    <ul>
      <li>
        <strong>${escapeHtml(properties.riskClass || 'Mapped risk')}</strong>
        <span>${escapeHtml(properties.Risk || 'Risk class not listed')}</span>
      </li>
    </ul>
    <p class="popup-note">Source: EPA Radon Risk Map of Ireland. The class estimates the share of homes likely to have high radon levels.</p>
  `;
}

function formatNoiseRound4Popup(properties) {
  const source = [properties.Type, properties.Time].filter(Boolean).join(' - ') || 'Noise contour';
  const dB =
    properties.DbValue ||
    properties.dB_Value ||
    `${properties.Db_Low || properties.dB_Low || ''}-${properties.Db_High || properties.dB_High || ''}`;
  const period = properties.ReportPeri ? ` (${properties.ReportPeri})` : '';

  return `
    <strong>EPA noise contour${escapeHtml(period)}</strong>
    <ul>
      <li>
        <strong>${escapeHtml(source)}</strong>
        <span>${escapeHtml(dB)} dB</span>
        ${properties.Name ? `<small>${escapeHtml(properties.Name)}</small>` : ''}
        ${properties.LocalAutho ? `<small>${escapeHtml(properties.LocalAutho)}</small>` : ''}
      </li>
    </ul>
    <p class="popup-note">Source: EPA strategic noise mapping datasets. Round 4 currently includes airport, industry, and rail; Round 3 includes airport, rail, and road.</p>
  `;
}

function readNoiseContourLow(properties) {
  const value = Number(properties.noiseDbLow ?? properties.Db_Low ?? properties.dB_Low ?? 0);
  return Number.isFinite(value) ? value : 0;
}

function buildNoiseContourFeature(feature, layer) {
  const properties = feature.properties || {};
  const noiseDbLow = readNoiseContourLow(properties);

  return {
    ...feature,
    properties: {
      ...properties,
      noiseDbLow,
      noiseSource: layer.label,
      noiseSort: noiseDbLow,
    },
  };
}

async function queryLayersAtPoint(map, point, layerIds) {
  const existingLayerIds = layerIds.filter((layerId) => map.getLayer(layerId));
  if (!existingLayerIds.length) return [];

  return map.queryRenderedFeatures(point, { layers: existingLayerIds });
}

function formatWeatherPopup(properties) {
  return `
    <strong>Weather station annual summary</strong>
    <ul>
      <li>
        <strong>${escapeHtml(properties.station_id)}</strong>
        <span>Latest year: ${escapeHtml(properties.year || 'Unknown')}</span>
        <small>Hottest day: ${escapeHtml(properties.annual_temp_max_c ?? 'No value')} °C</small>
        <small>Coldest day: ${escapeHtml(properties.annual_temp_min_c ?? 'No value')} °C</small>
        <small>Total rainfall: ${escapeHtml(properties.annual_rainfall_total_mm ?? 'No value')} mm</small>
        <small>Days available: ${escapeHtml(properties.days_available ?? 'No value')}</small>
      </li>
    </ul>
    <p class="popup-note">Source: Weather Underground PWS daily tables. Prepared for IDW heatmap testing.</p>
  `;
}

function formatWeatherIdwPopup(properties, layer) {
  const value = Number(properties[layer.field]);
  const valueText = Number.isFinite(value) ? `${value.toFixed(layer.unit === 'mm' ? 0 : 1)} ${layer.unit}` : 'No value';
  return `
    <strong>${escapeHtml(layer.label)} estimate</strong>
    <ul>
      <li>
        <strong>${escapeHtml(properties[layer.classField] || 'Estimated surface')}</strong>
        <span>${escapeHtml(valueText)}</span>
      </li>
    </ul>
    <p class="popup-note">IDW interpolation from the latest valid Weather Underground PWS annual station summaries, using the same Dublin grid as the power outage layer.</p>
  `;
}

function formatExposurePopup(properties, layer) {
  return `
    <strong>${escapeHtml(layer.label)} / ${escapeHtml(layer.helpText)}</strong>
    <ul>
      <li>
        <strong>${escapeHtml(properties.areaName || 'Dublin small area')}</strong>
        <span>${escapeHtml(properties[layer.field])} - ${escapeHtml(properties[layer.valueField])} ${escapeHtml(layer.unit)}</span>
        <small>${escapeHtml(properties.county || 'Dublin')}</small>
      </li>
    </ul>
    <p class="popup-note">Derived from 2021 heating and cooling demand intensity.</p>
  `;
}

function formatSurfaceWaterPopup(properties) {
  const area = Number(properties.areaSqM);
  const areaText = Number.isFinite(area) ? `${Math.round(area).toLocaleString()} sq m` : 'Area not listed';
  const title = properties.floodType || 'Flooding';
  const event = properties.event || 'Observed flood extent';

  return `
    <strong>${escapeHtml(title)}</strong>
    <ul>
      <li>
        <strong>${escapeHtml(event)}</strong>
        <span>${escapeHtml(areaText)}</span>
        <small>Source: ${escapeHtml(properties.source || 'Geological Survey Ireland')}</small>
      </li>
    </ul>
    <p class="popup-note">GSI historic flood mapping. The surface-water layer shows winter 2015/2016 observed flooding and excludes urban areas.</p>
  `;
}

function formatFloodInfoPopup() {
  return `
    <strong>FloodInfo past flood events</strong>
    <p>Historic mapped flood event extents are shown from the OPW FloodInfo live map service.</p>
    <p class="popup-note">The source layer is a live WMS image overlay, so use the FloodInfo site for full record details and supporting documents.</p>
  `;
}

function formatPowerOutagePopup(properties) {
  return `
    <strong>Power outage time</strong>
    <ul>
      <li>
        <strong>${escapeHtml(properties.location)}</strong>
        <small>Total outage time: ${escapeHtml(properties.totalOutageHours)} hours</small>
      </li>
    </ul>
    <p class="popup-note">Available source range: ${escapeHtml(properties.displayStart)} to ${escapeHtml(properties.displayEnd)}. Source: Watts Goin On / ESB PowerCheck.</p>
  `;
}

function formatPowerOutageIdwPopup(properties) {
  return `
    <strong>Estimated outage pressure</strong>
    <ul>
      <li>
        <strong>${escapeHtml(properties.outageClass)}</strong>
        <span>${escapeHtml(properties.outageHoursIdw)} estimated outage hours</span>
      </li>
    </ul>
    <p class="popup-note">IDW interpolation from available Dublin outage-location totals. Clipped to the County Dublin boundary.</p>
  `;
}

function removeMapItems(map, layerIds, sourceIds) {
  layerIds.forEach((layerId) => {
    if (map.getLayer(layerId)) map.removeLayer(layerId);
  });
  sourceIds.forEach((sourceId) => {
    if (map.getSource(sourceId)) map.removeSource(sourceId);
  });
}

function escapeHtml(value) {
  return String(value)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#039;');
}

function buildFloodInfoViewportUrl(map, layerNames) {
  const bounds = map.getBounds();
  const canvas = map.getCanvas();
  const width = Math.max(1, Math.round(canvas.clientWidth * window.devicePixelRatio));
  const height = Math.max(1, Math.round(canvas.clientHeight * window.devicePixelRatio));
  const [minX, minY] = lonLatToWebMercator([bounds.getWest(), bounds.getSouth()]);
  const [maxX, maxY] = lonLatToWebMercator([bounds.getEast(), bounds.getNorth()]);
  const params = new URLSearchParams({
    SERVICE: 'WMS',
    VERSION: '1.1.1',
    REQUEST: 'GetMap',
    LAYERS: Array.isArray(layerNames) ? layerNames.join(',') : layerNames,
    STYLES: '',
    FORMAT: 'image/png',
    TRANSPARENT: 'true',
    SRS: 'EPSG:3857',
    WIDTH: String(width),
    HEIGHT: String(height),
    BBOX: [minX, minY, maxX, maxY].join(','),
  });

  return `${FLOODINFO_WMS_BASE_URL}?${params.toString()}`;
}

function lonLatToWebMercator([longitude, latitude]) {
  const x = (longitude * 20037508.34) / 180;
  const y =
    (Math.log(Math.tan(((90 + latitude) * Math.PI) / 360)) / (Math.PI / 180) * 20037508.34) /
    180;
  return [x, y];
}

function buildFallbackNoiseData() {
  return {
    type: 'FeatureCollection',
    features: NOISE_MONITORS.map((monitor) => {
      const level = getNoiseLevel(null);

      return {
        type: 'Feature',
        geometry: {
          type: 'Point',
          coordinates: monitor.coordinates,
        },
        properties: {
          ...monitor,
          decibels: null,
          level: level.label,
          levelColor: level.color,
          updatedAt: '',
        },
      };
    }),
  };
}

function getMonitorValue(monitor, keys) {
  const match = keys.find((key) => monitor?.[key] !== undefined && monitor?.[key] !== null);
  return match ? monitor[match] : undefined;
}

function normaliseNoiseMonitor(rawMonitor) {
  const serial = String(
    getMonitorValue(rawMonitor, ['serial', 'serial_number', 'serialNumber', 'monitor_serial']) || '',
  );
  const fallback = NOISE_MONITORS.find((monitor) => monitor.serial === serial);
  const latitude = Number(getMonitorValue(rawMonitor, ['lat', 'latitude', 'y']));
  const longitude = Number(getMonitorValue(rawMonitor, ['lon', 'lng', 'longitude', 'x']));
  const decibels = Number(
    getMonitorValue(rawMonitor, ['laeq', 'laeq1min', 'latestReading', 'latest_reading', 'value', 'db']),
  );
  const level = getNoiseLevel(decibels);

  return {
    type: 'Feature',
    geometry: {
      type: 'Point',
      coordinates:
        Number.isFinite(longitude) && Number.isFinite(latitude)
          ? [longitude, latitude]
          : fallback?.coordinates,
    },
    properties: {
      serial: serial || fallback?.serial || '',
      name:
        getMonitorValue(rawMonitor, ['name', 'monitor_name', 'label']) ||
        fallback?.name ||
        'Noise monitor',
      place:
        getMonitorValue(rawMonitor, ['location', 'place', 'address', 'site']) ||
        fallback?.place ||
        'Dublin noise monitor',
      description: getMonitorValue(rawMonitor, ['description']) || fallback?.description || '',
      decibels: Number.isFinite(decibels) ? decibels : null,
      level: level.label,
      levelColor: level.color,
      updatedAt: getMonitorValue(rawMonitor, ['datetime', 'time', 'timestamp', 'last_upload']) || '',
      url: fallback?.url || '',
    },
  };
}

export default function App() {
  if (window.location.pathname === '/') {
    return <LandingPage />;
  }

  const mapContainerRef = useRef(null);
  const mapRef = useRef(null);
  const popupRef = useRef(null);
  const selectedMarkerRef = useRef(null);
  const fileRiskLayersRef = useRef({});
  const exposureLayersRef = useRef({});
  const weatherLayersRef = useRef({});
  const surfaceWaterEnabledRef = useRef(false);
  const floodInfoEnabledRef = useRef(false);
  const rainfallFloodEnabledRef = useRef(false);
  const powerOutagesEnabledRef = useRef(false);
  const noiseEnabledRef = useRef(false);
  const radonEnabledRef = useRef(false);
  const noiseRound4EnabledRef = useRef(false);
  const weatherEnabledRef = useRef(false);
  const [mapLoaded, setMapLoaded] = useState(false);
  const [noiseEnabled, setNoiseEnabled] = useState(false);
  const [noiseStatus, setNoiseStatus] = useState('Off');
  const [radonEnabled, setRadonEnabled] = useState(false);
  const [landslideEnabled, setLandslideEnabled] = useState(false);
  const [noiseRound4Enabled, setNoiseRound4Enabled] = useState(false);
  const [weatherEnabled, setWeatherEnabled] = useState(false);
  const [weatherStatus, setWeatherStatus] = useState('Off');
  const [fileRiskLayers, setFileRiskLayers] = useState(
    FILE_RISK_LAYERS.reduce(
      (current, layer) => ({
        ...current,
        [layer.id]: true,
      }),
      {},
    ),
  );
  const [weatherLayers, setWeatherLayers] = useState({
    [WEATHER_HOT_IDW_LAYER_ID]: false,
    [WEATHER_COLD_IDW_LAYER_ID]: false,
    [WEATHER_RAIN_IDW_LAYER_ID]: false,
    [WEATHER_WIND_IDW_LAYER_ID]: false,
  });
  const [exposureLayers, setExposureLayers] = useState({
    [COLD_EXPOSURE_LAYER_ID]: false,
    [HEAT_EXPOSURE_LAYER_ID]: false,
  });
  const [surfaceWaterEnabled, setSurfaceWaterEnabled] = useState(false);
  const [floodInfoEnabled, setFloodInfoEnabled] = useState(false);
  const [floodInfoOverlayUrl, setFloodInfoOverlayUrl] = useState('');
  const [rainfallFloodEnabled, setRainfallFloodEnabled] = useState(false);
  const [rainfallFloodOverlayUrls, setRainfallFloodOverlayUrls] = useState({});
  const [powerOutagesEnabled, setPowerOutagesEnabled] = useState(false);
  const [selectedLocation, setSelectedLocation] = useState(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [searchStatus, setSearchStatus] = useState('');

  useEffect(() => {
    fileRiskLayersRef.current = fileRiskLayers;
  }, [fileRiskLayers]);

  useEffect(() => {
    exposureLayersRef.current = exposureLayers;
  }, [exposureLayers]);

  useEffect(() => {
    weatherLayersRef.current = weatherLayers;
  }, [weatherLayers]);

  useEffect(() => {
    surfaceWaterEnabledRef.current = surfaceWaterEnabled;
  }, [surfaceWaterEnabled]);

  useEffect(() => {
    floodInfoEnabledRef.current = floodInfoEnabled;
  }, [floodInfoEnabled]);

  useEffect(() => {
    rainfallFloodEnabledRef.current = rainfallFloodEnabled;
  }, [rainfallFloodEnabled]);

  useEffect(() => {
    powerOutagesEnabledRef.current = powerOutagesEnabled;
  }, [powerOutagesEnabled]);

  useEffect(() => {
    noiseEnabledRef.current = noiseEnabled;
  }, [noiseEnabled]);

  useEffect(() => {
    radonEnabledRef.current = radonEnabled;
  }, [radonEnabled]);

  useEffect(() => {
    noiseRound4EnabledRef.current = noiseRound4Enabled;
  }, [noiseRound4Enabled]);

  useEffect(() => {
    weatherEnabledRef.current = weatherEnabled;
  }, [weatherEnabled]);
  const [status, setStatus] = useState(
    hasSupabaseConfig
      ? 'Click anywhere on the map to check mapped climate risk polygons.'
      : 'Add Supabase credentials to .env.local to enable climate risk lookups.',
  );

  useEffect(() => {
    if (mapRef.current) return;

    const map = new maplibregl.Map({
      container: mapContainerRef.current,
      style: DARK_BASEMAP_STYLE,
      center: DUBLIN_CENTER,
      zoom: 11,
      attributionControl: false,
    });

    map.addControl(new maplibregl.NavigationControl({ showCompass: false }), 'top-right');
    map.addControl(new maplibregl.AttributionControl({ compact: true }), 'bottom-right');

    map.on('load', () => {
      FILE_RISK_LAYERS.forEach((layer) => {
        map.addSource(layer.id, {
          type: 'geojson',
          data: layer.file,
          generateId: true,
        });

        map.addLayer({
          id: `${layer.id}-fill`,
          type: 'fill',
          source: layer.id,
          paint: {
            'fill-color': layer.color,
            'fill-opacity': 0.28,
          },
        });

        map.addLayer({
          id: `${layer.id}-line`,
          type: 'line',
          source: layer.id,
          paint: {
            'line-color': layer.color,
            'line-width': 1.3,
            'line-opacity': 0.92,
          },
        });
      });

      map.addSource(EXPOSURE_SOURCE_ID, {
        type: 'geojson',
        data: '/data/heatcool_dublin.geojson',
        generateId: true,
      });

      EXPOSURE_LAYERS.forEach((layer) => {
        map.addLayer({
          id: layer.id,
          type: 'fill',
          source: EXPOSURE_SOURCE_ID,
          layout: {
            visibility: 'none',
          },
          paint: {
            'fill-color': [
              'match',
              ['get', layer.field],
              'Lower',
              layer.colors.Lower,
              'Moderate',
              layer.colors.Moderate,
              'High',
              layer.colors.High,
              'Very high',
              layer.colors['Very high'],
              '#94a3b8',
            ],
            'fill-opacity': 0.52,
            'fill-outline-color': 'rgba(255, 255, 255, 0.18)',
          },
        });
      });

      map.addSource(SURFACE_WATER_SOURCE_ID, {
        type: 'geojson',
        data: '/data/gsi_surface_water_dublin.geojson',
        generateId: true,
      });

      map.addLayer({
        id: SURFACE_WATER_FILL_LAYER_ID,
        type: 'fill',
        source: SURFACE_WATER_SOURCE_ID,
        layout: {
          visibility: 'none',
        },
        paint: {
          'fill-color': '#14b8a6',
          'fill-opacity': 0.5,
        },
      });

      map.addLayer({
        id: SURFACE_WATER_LINE_LAYER_ID,
        type: 'line',
        source: SURFACE_WATER_SOURCE_ID,
        layout: {
          visibility: 'none',
        },
        paint: {
          'line-color': '#ccfbf1',
          'line-width': 1.4,
        },
      });

      map.addSource(GROUNDWATER_SOURCE_ID, {
        type: 'geojson',
        data: '/data/gsi_groundwater_dublin.geojson',
        generateId: true,
      });

      map.addLayer({
        id: GROUNDWATER_FILL_LAYER_ID,
        type: 'fill',
        source: GROUNDWATER_SOURCE_ID,
        layout: {
          visibility: 'none',
        },
        paint: {
          'fill-color': '#a855f7',
          'fill-opacity': 0.42,
        },
      });

      map.addLayer({
        id: GROUNDWATER_LINE_LAYER_ID,
        type: 'line',
        source: GROUNDWATER_SOURCE_ID,
        layout: {
          visibility: 'none',
        },
        paint: {
          'line-color': '#f5d0fe',
          'line-width': 1.2,
        },
      });

      map.addSource(POWER_OUTAGE_SOURCE_ID, {
        type: 'geojson',
        data: '/data/power_outages_idw_dublin.geojson',
        generateId: true,
      });

      map.addSource(POWER_OUTAGE_IMAGE_SOURCE_ID, {
        type: 'image',
        url: '/data/power_outages_idw_dublin.png',
        coordinates: [
          [-6.54781, 53.63491],
          [-5.99727, 53.63491],
          [-5.99727, 53.17847],
          [-6.54781, 53.17847],
        ],
      });

      map.addLayer({
        id: POWER_OUTAGE_IMAGE_LAYER_ID,
        type: 'raster',
        source: POWER_OUTAGE_IMAGE_SOURCE_ID,
        layout: {
          visibility: 'none',
        },
        paint: {
          'raster-opacity': 0.82,
        },
      });

      map.addLayer({
        id: POWER_OUTAGE_IDW_LAYER_ID,
        type: 'fill',
        source: POWER_OUTAGE_SOURCE_ID,
        layout: {
          visibility: 'none',
        },
        paint: {
          'fill-color': [
            'match',
            ['get', 'outageClass'],
            'Lower',
            '#22c55e',
            'Moderate',
            '#d9f99d',
            'High',
            '#f59e0b',
            'Very high',
            '#dc2626',
            '#94a3b8',
          ],
          'fill-opacity': 0.01,
          'fill-outline-color': 'rgba(255, 255, 255, 0)',
        },
      });

      map.addSource('power-outage-points', {
        type: 'geojson',
        data: '/data/power_outages_dublin.geojson',
        generateId: true,
      });

      map.addLayer({
        id: POWER_OUTAGE_POINT_LAYER_ID,
        type: 'circle',
        source: 'power-outage-points',
        layout: {
          visibility: 'none',
        },
        paint: {
          'circle-radius': 2.5,
          'circle-stroke-color': '#f8fafc',
          'circle-stroke-width': 0.8,
          'circle-color': '#111827',
          'circle-opacity': 0.62,
        },
      });

      map.addSource(NOISE_SOURCE_ID, {
        type: 'geojson',
        data: buildFallbackNoiseData(),
      });

      map.addLayer({
        id: NOISE_LAYER_ID,
        type: 'circle',
        source: NOISE_SOURCE_ID,
        layout: {
          visibility: 'none',
        },
        paint: {
          'circle-color': ['get', 'levelColor'],
          'circle-radius': [
            'case',
            ['>', ['to-number', ['coalesce', ['get', 'decibels'], 0]], 0],
            ['interpolate', ['linear'], ['to-number', ['get', 'decibels']], 35, 8, 75, 16],
            9,
          ],
          'circle-stroke-color': '#f8fafc',
          'circle-stroke-width': 2,
          'circle-stroke-opacity': 0.9,
          'circle-opacity': 0.9,
        },
      });

      map.addSource(WEATHER_SOURCE_ID, {
        type: 'geojson',
        data: WEATHER_DATA_URL,
        generateId: true,
      });

      map.addSource(WEATHER_IDW_SOURCE_ID, {
        type: 'geojson',
        data: WEATHER_IDW_DATA_URL,
        generateId: true,
      });

      WEATHER_IDW_LAYERS.forEach((layer) => {
        map.addSource(layer.imageSourceId, {
          type: 'image',
          url: layer.imageUrl,
          coordinates: WEATHER_IDW_RASTER_COORDINATES,
        });

        map.addLayer({
          id: layer.imageLayerId,
          type: 'raster',
          source: layer.imageSourceId,
          layout: {
            visibility: 'none',
          },
          paint: {
            'raster-opacity': 0.82,
          },
        });

        map.addLayer({
          id: layer.id,
          type: 'fill',
          source: WEATHER_IDW_SOURCE_ID,
          layout: {
            visibility: 'none',
          },
          paint: {
            'fill-color': [
              'match',
              ['get', layer.classField],
              'Lower',
              layer.levels[0].color,
              'Moderate',
              layer.levels[1].color,
              'High',
              layer.levels[2].color,
              'Very high',
              layer.levels[3].color,
              '#94a3b8',
            ],
            'fill-opacity': 0.01,
            'fill-outline-color': 'rgba(255, 255, 255, 0)',
          },
        });
      });

      map.addLayer({
        id: WEATHER_LAYER_ID,
        type: 'circle',
        source: WEATHER_SOURCE_ID,
        layout: {
          visibility: 'none',
        },
        paint: {
          'circle-color': [
            'step',
            ['to-number', ['coalesce', ['get', 'annual_rainfall_total_mm'], 0]],
            '#38bdf8',
            500,
            '#22c55e',
            800,
            '#f59e0b',
            1100,
            '#ef4444',
          ],
          'circle-radius': [
            'interpolate',
            ['linear'],
            ['to-number', ['coalesce', ['get', 'days_available'], 0]],
            0,
            1.6,
            365,
            3.2,
          ],
          'circle-stroke-color': '#f8fafc',
          'circle-stroke-width': 0.7,
          'circle-opacity': 0.72,
        },
      });

      map.addSource(RADON_SOURCE_ID, {
        type: 'geojson',
        data: '/data/radon_risk_dublin.geojson',
        generateId: true,
      });

      map.addLayer({
        id: RADON_FILL_LAYER_ID,
        type: 'fill',
        source: RADON_SOURCE_ID,
        paint: {
          'fill-color': [
            'match',
            ['get', 'riskClass'],
            '1 in 20',
            '#fef3c7',
            '1 in 10',
            '#fb923c',
            '1 in 5',
            '#dc2626',
            '#94a3b8',
          ],
          'fill-opacity': HIDDEN_QUERY_OPACITY,
        },
      });

      map.addLayer({
        id: RADON_LINE_LAYER_ID,
        type: 'line',
        source: RADON_SOURCE_ID,
        layout: {
          visibility: 'none',
        },
        paint: {
          'line-color': '#fff7ed',
          'line-width': 0.7,
          'line-opacity': 0.52,
        },
      });

      map.addSource(LANDSLIDE_EXTENTS_SOURCE_ID, {
        type: 'geojson',
        data: '/data/gsi_landslide_extents_dublin.geojson',
        generateId: true,
      });

      map.addLayer({
        id: LANDSLIDE_EXTENTS_FILL_LAYER_ID,
        type: 'fill',
        source: LANDSLIDE_EXTENTS_SOURCE_ID,
        paint: {
          'fill-color': '#a16207',
          'fill-opacity': HIDDEN_QUERY_OPACITY,
        },
      });

      map.addLayer({
        id: LANDSLIDE_EXTENTS_LINE_LAYER_ID,
        type: 'line',
        source: LANDSLIDE_EXTENTS_SOURCE_ID,
        layout: {
          visibility: 'none',
        },
        paint: {
          'line-color': '#fde68a',
          'line-width': 1.1,
          'line-opacity': 0.85,
        },
      });

      map.addSource(LANDSLIDE_LOCATIONS_SOURCE_ID, {
        type: 'geojson',
        data: '/data/gsi_landslide_locations_dublin.geojson',
        generateId: true,
      });

      map.addLayer({
        id: LANDSLIDE_LOCATIONS_LAYER_ID,
        type: 'circle',
        source: LANDSLIDE_LOCATIONS_SOURCE_ID,
        paint: {
          'circle-color': '#facc15',
          'circle-radius': 5,
          'circle-stroke-color': '#422006',
          'circle-stroke-width': 0.8,
          'circle-stroke-opacity': HIDDEN_QUERY_OPACITY,
          'circle-opacity': HIDDEN_QUERY_OPACITY,
        },
      });

      setMapLoaded(true);
    });

    map.on('click', async (event) => {
      const { lng, lat } = event.lngLat;
      setStatus(`Checking ${lng.toFixed(5)}, ${lat.toFixed(5)}...`);
      popupRef.current?.remove();
      await buildLocationSummary(map, event.point, [lng, lat]);
    });

    mapRef.current = map;

    return () => {
      popupRef.current?.remove();
      selectedMarkerRef.current?.remove();
      map.remove();
      mapRef.current = null;
      selectedMarkerRef.current = null;
    };
  }, []);

  useEffect(() => {
    if (!mapLoaded || !mapRef.current) return;

    FILE_RISK_LAYERS.forEach((layer) => {
      const visible = fileRiskLayers[layer.id];
      const fillLayerId = `${layer.id}-fill`;
      const lineLayerId = `${layer.id}-line`;

      if (mapRef.current.getLayer(fillLayerId)) {
        mapRef.current.setLayoutProperty(fillLayerId, 'visibility', 'visible');
        mapRef.current.setPaintProperty(fillLayerId, 'fill-opacity', visible ? 0.28 : HIDDEN_QUERY_OPACITY);
      }
      if (mapRef.current.getLayer(lineLayerId)) {
        mapRef.current.setLayoutProperty(lineLayerId, 'visibility', visible ? 'visible' : 'none');
      }
    });
  }, [fileRiskLayers, mapLoaded]);

  useEffect(() => {
    if (!mapLoaded || !mapRef.current) return;

    EXPOSURE_LAYERS.forEach((layer) => {
      if (!mapRef.current.getLayer(layer.id)) return;
      mapRef.current.setLayoutProperty(layer.id, 'visibility', 'visible');
      mapRef.current.setPaintProperty(layer.id, 'fill-opacity', exposureLayers[layer.id] ? 0.52 : HIDDEN_QUERY_OPACITY);
    });
  }, [exposureLayers, mapLoaded]);

  useEffect(() => {
    if (!mapLoaded || !mapRef.current) return;
    [SURFACE_WATER_FILL_LAYER_ID, GROUNDWATER_FILL_LAYER_ID].forEach((layerId) => {
      if (!mapRef.current.getLayer(layerId)) return;
      mapRef.current.setLayoutProperty(layerId, 'visibility', 'visible');
      mapRef.current.setPaintProperty(
        layerId,
        'fill-opacity',
        surfaceWaterEnabled ? (layerId === SURFACE_WATER_FILL_LAYER_ID ? 0.5 : 0.42) : HIDDEN_QUERY_OPACITY,
      );
    });
    [SURFACE_WATER_LINE_LAYER_ID, GROUNDWATER_LINE_LAYER_ID].forEach((layerId) => {
      if (!mapRef.current.getLayer(layerId)) return;
      mapRef.current.setLayoutProperty(layerId, 'visibility', surfaceWaterEnabled ? 'visible' : 'none');
    });
  }, [surfaceWaterEnabled, mapLoaded]);

  useEffect(() => {
    if (!mapLoaded || !mapRef.current) return;

    const map = mapRef.current;
    const updateOverlay = () =>
      setFloodInfoOverlayUrl(
        buildFloodInfoViewportUrl(map, 'opw:past_flood_event_app_fhmfloods_polygon_view'),
      );

    if (!floodInfoEnabled) {
      setFloodInfoOverlayUrl('');
      return undefined;
    }

    updateOverlay();
    setStatus('FloodInfo past flood events overlay is on.');
    map.on('moveend', updateOverlay);
    map.on('zoomend', updateOverlay);
    map.on('resize', updateOverlay);

    return () => {
      map.off('moveend', updateOverlay);
      map.off('zoomend', updateOverlay);
      map.off('resize', updateOverlay);
    };
  }, [floodInfoEnabled, mapLoaded]);

  useEffect(() => {
    if (!mapLoaded || !mapRef.current) return;

    const map = mapRef.current;

    const updateOverlays = () => {
      const nextUrls = {};
      RAINFALL_FLOOD_LAYERS.forEach((layer) => {
        nextUrls[layer.id] = buildFloodInfoViewportUrl(map, layer.layerName);
      });
      setRainfallFloodOverlayUrls(nextUrls);
    };

    if (!rainfallFloodEnabled) {
      setRainfallFloodOverlayUrls({});
      return undefined;
    }

    updateOverlays();
    setStatus('Rainfall flooding is on with low, medium and high probability scenarios.');
    map.on('moveend', updateOverlays);
    map.on('zoomend', updateOverlays);
    map.on('resize', updateOverlays);

    return () => {
      map.off('moveend', updateOverlays);
      map.off('zoomend', updateOverlays);
      map.off('resize', updateOverlays);
    };
  }, [rainfallFloodEnabled, mapLoaded]);

  useEffect(() => {
    if (!mapLoaded || !mapRef.current) return;
    if (mapRef.current.getLayer(POWER_OUTAGE_IMAGE_LAYER_ID)) {
      mapRef.current.setLayoutProperty(
        POWER_OUTAGE_IMAGE_LAYER_ID,
        'visibility',
        powerOutagesEnabled ? 'visible' : 'none',
      );
    }
    if (mapRef.current.getLayer(POWER_OUTAGE_POINT_LAYER_ID)) {
      mapRef.current.setLayoutProperty(POWER_OUTAGE_POINT_LAYER_ID, 'visibility', 'none');
    }
    if (mapRef.current.getLayer(POWER_OUTAGE_IDW_LAYER_ID)) {
      mapRef.current.setLayoutProperty(POWER_OUTAGE_IDW_LAYER_ID, 'visibility', 'visible');
      mapRef.current.setPaintProperty(
        POWER_OUTAGE_IDW_LAYER_ID,
        'fill-opacity',
        powerOutagesEnabled ? 0.01 : HIDDEN_QUERY_OPACITY,
      );
    }
  }, [powerOutagesEnabled, mapLoaded]);

  useEffect(() => {
    if (!mapLoaded || !mapRef.current) return;

    const map = mapRef.current;
    if (!map.getLayer(NOISE_LAYER_ID)) return;

    map.setLayoutProperty(NOISE_LAYER_ID, 'visibility', 'visible');
    map.setPaintProperty(NOISE_LAYER_ID, 'circle-opacity', noiseEnabled ? 0.9 : HIDDEN_QUERY_OPACITY);
    map.setPaintProperty(
      NOISE_LAYER_ID,
      'circle-stroke-opacity',
      noiseEnabled ? 0.9 : HIDDEN_QUERY_OPACITY,
    );

    if (!noiseEnabled) {
      popupRef.current?.remove();
      setNoiseStatus('Off');
      return;
    }

    let cancelled = false;
    setNoiseStatus('Loading...');

    async function loadNoiseMonitors() {
      try {
        const response = await fetch(`${SONITUS_API_BASE_URL}/monitors`, {
          method: 'POST',
          headers: {
            'content-type': 'application/json',
          },
          body: JSON.stringify(SONITUS_API_CREDENTIALS),
        });

        if (!response.ok) {
          throw new Error('The noise service did not respond.');
        }

        const result = await response.json();
        const monitors = Array.isArray(result) ? result : result.monitors || result.data || [];
        const features = monitors
          .map(normaliseNoiseMonitor)
          .filter((feature) => Array.isArray(feature.geometry.coordinates));

        if (!features.length) {
          throw new Error('No noise monitors were returned.');
        }

        if (cancelled) return;
        map.getSource(NOISE_SOURCE_ID).setData({
          type: 'FeatureCollection',
          features,
        });
        setNoiseStatus(`On - ${features.length} monitors`);
      } catch (error) {
        if (cancelled) return;
        map.getSource(NOISE_SOURCE_ID).setData(buildFallbackNoiseData());
        setNoiseStatus(`On - ${NOISE_MONITORS.length} monitor locations`);
        setStatus('Noise monitor locations are shown. Live readings are not available right now.');
      }
    }

    loadNoiseMonitors();

    return () => {
      cancelled = true;
    };
  }, [noiseEnabled, mapLoaded]);

  useEffect(() => {
    if (!mapLoaded || !mapRef.current) return;

    const map = mapRef.current;
    if (map.getLayer(RADON_FILL_LAYER_ID)) {
      map.setLayoutProperty(RADON_FILL_LAYER_ID, 'visibility', 'visible');
      map.setPaintProperty(RADON_FILL_LAYER_ID, 'fill-opacity', radonEnabled ? 0.48 : HIDDEN_QUERY_OPACITY);
    }
    if (map.getLayer(RADON_LINE_LAYER_ID)) {
      map.setLayoutProperty(RADON_LINE_LAYER_ID, 'visibility', radonEnabled ? 'visible' : 'none');
    }

    if (radonEnabled) {
      setStatus('Radon risk map layer is on.');
    }
  }, [radonEnabled, mapLoaded]);

  useEffect(() => {
    if (!mapLoaded || !mapRef.current) return;

    const map = mapRef.current;
    if (map.getLayer(LANDSLIDE_EXTENTS_FILL_LAYER_ID)) {
      map.setLayoutProperty(LANDSLIDE_EXTENTS_FILL_LAYER_ID, 'visibility', 'visible');
      map.setPaintProperty(
        LANDSLIDE_EXTENTS_FILL_LAYER_ID,
        'fill-opacity',
        landslideEnabled ? 0.42 : HIDDEN_QUERY_OPACITY,
      );
    }
    if (map.getLayer(LANDSLIDE_EXTENTS_LINE_LAYER_ID)) {
      map.setLayoutProperty(LANDSLIDE_EXTENTS_LINE_LAYER_ID, 'visibility', landslideEnabled ? 'visible' : 'none');
    }
    if (map.getLayer(LANDSLIDE_LOCATIONS_LAYER_ID)) {
      map.setLayoutProperty(LANDSLIDE_LOCATIONS_LAYER_ID, 'visibility', 'visible');
      map.setPaintProperty(LANDSLIDE_LOCATIONS_LAYER_ID, 'circle-opacity', landslideEnabled ? 0.92 : HIDDEN_QUERY_OPACITY);
      map.setPaintProperty(
        LANDSLIDE_LOCATIONS_LAYER_ID,
        'circle-stroke-opacity',
        landslideEnabled ? 0.92 : HIDDEN_QUERY_OPACITY,
      );
      map.setPaintProperty(LANDSLIDE_LOCATIONS_LAYER_ID, 'circle-radius', landslideEnabled ? 3.5 : 5);
    }

    if (landslideEnabled) {
      setStatus('GSI landslide inventory layer is on.');
    }
  }, [landslideEnabled, mapLoaded]);

  useEffect(() => {
    if (!mapLoaded || !mapRef.current) return;

    const map = mapRef.current;
    const legacyLayerIds = NOISE_ROUND4_LAYERS.flatMap((layer) => [layer.lineLayerId, layer.fillLayerId]);
    const legacySourceIds = NOISE_ROUND4_LAYERS.map((layer) => layer.sourceId);

    removeMapItems(map, legacyLayerIds, legacySourceIds);

    let cancelled = false;

    async function loadNoiseContours() {
      try {
        const datasets = await Promise.all(
          NOISE_ROUND4_LAYERS.map(async (layer) => {
            const response = await fetch(layer.file);
            if (!response.ok) {
              throw new Error(`${layer.label} could not load.`);
            }
            const data = await response.json();
            return { layer, data };
          }),
        );
        if (cancelled) return;

        const features = datasets
          .flatMap(({ layer, data }) =>
            Array.isArray(data.features)
              ? data.features.map((feature) => buildNoiseContourFeature(feature, layer))
              : [],
          )
          .sort((a, b) => readNoiseContourLow(a.properties) - readNoiseContourLow(b.properties));

        if (!map.getSource(NOISE_CONTOURS_SOURCE_ID)) {
          map.addSource(NOISE_CONTOURS_SOURCE_ID, {
            type: 'geojson',
            data: {
              type: 'FeatureCollection',
              features,
            },
            generateId: true,
          });
        } else {
          map.getSource(NOISE_CONTOURS_SOURCE_ID).setData({
            type: 'FeatureCollection',
            features,
          });
        }

        if (!map.getLayer(NOISE_CONTOURS_FILL_LAYER_ID)) {
        map.addLayer({
          id: NOISE_CONTOURS_FILL_LAYER_ID,
          type: 'fill',
          source: NOISE_CONTOURS_SOURCE_ID,
          layout: {
            'fill-sort-key': ['get', 'noiseSort'],
            visibility: 'visible',
          },
          paint: {
            'fill-color': [
              'step',
              ['to-number', ['coalesce', ['get', 'noiseDbLow'], 0]],
              '#7dd3fc',
              45,
              '#38bdf8',
              50,
              '#22c55e',
              55,
              '#facc15',
              60,
              '#fb923c',
              65,
              '#f97316',
              70,
              '#dc2626',
            ],
            'fill-opacity': noiseRound4Enabled ? 0.48 : HIDDEN_QUERY_OPACITY,
          },
        });
      }

        if (!map.getLayer(NOISE_CONTOURS_LINE_LAYER_ID)) {
        map.addLayer({
          id: NOISE_CONTOURS_LINE_LAYER_ID,
          type: 'line',
          source: NOISE_CONTOURS_SOURCE_ID,
          layout: {
            'line-sort-key': ['get', 'noiseSort'],
            visibility: noiseRound4Enabled ? 'visible' : 'none',
          },
          paint: {
            'line-color': '#f8fafc',
            'line-width': 0.35,
            'line-opacity': 0.4,
          },
        });
      }

        [NOISE_CONTOURS_FILL_LAYER_ID, NOISE_CONTOURS_LINE_LAYER_ID].forEach((layerId) => {
          if (map.getLayer(layerId)) {
            if (layerId === NOISE_CONTOURS_FILL_LAYER_ID) {
              map.setLayoutProperty(layerId, 'visibility', 'visible');
              map.setPaintProperty(layerId, 'fill-opacity', noiseRound4Enabled ? 0.48 : HIDDEN_QUERY_OPACITY);
            } else {
              map.setLayoutProperty(layerId, 'visibility', noiseRound4Enabled ? 'visible' : 'none');
            }
          }
        });

        if (noiseRound4Enabled) {
          setStatus(
            `EPA noise contours are on as one merged layer. ${features.length.toLocaleString()} contours loaded; overlaps show the highest dB band.`,
          );
        }
      } catch (error) {
        if (cancelled) return;
        setNoiseRound4Enabled(false);
        setStatus(`EPA noise contours could not load: ${error.message}`);
      }
    }

    loadNoiseContours();

    return () => {
      cancelled = true;
    };
  }, [noiseRound4Enabled, mapLoaded]);

  useEffect(() => {
    if (!mapLoaded || !mapRef.current) return;

    const map = mapRef.current;
    if (!map.getLayer(WEATHER_LAYER_ID)) return;
    const anyWeatherIdwEnabled = WEATHER_IDW_LAYERS.some((layer) => weatherLayers[layer.id]);

    map.setLayoutProperty(WEATHER_LAYER_ID, 'visibility', weatherEnabled ? 'visible' : 'none');
    WEATHER_IDW_LAYERS.forEach((layer) => {
      if (map.getLayer(layer.imageLayerId)) {
        map.setLayoutProperty(layer.imageLayerId, 'visibility', weatherLayers[layer.id] ? 'visible' : 'none');
      }
      if (map.getLayer(layer.id)) {
        map.setLayoutProperty(layer.id, 'visibility', 'visible');
        map.setPaintProperty(layer.id, 'fill-opacity', weatherLayers[layer.id] ? 0.01 : HIDDEN_QUERY_OPACITY);
      }
    });

    if (!weatherEnabled && !anyWeatherIdwEnabled) {
      popupRef.current?.remove();
      setWeatherStatus('Off');
      return;
    }

    let cancelled = false;
    setWeatherStatus(anyWeatherIdwEnabled ? 'IDW surface on' : 'Loading...');

    async function countWeatherStations() {
      try {
        if (!weatherEnabled) {
          const surfaceCount = WEATHER_IDW_LAYERS.filter((layer) => weatherLayers[layer.id]).length;
          setStatus(`${surfaceCount} weather IDW layer${surfaceCount === 1 ? '' : 's'} on.`);
          return;
        }

        const response = await fetch(WEATHER_DATA_URL);
        const data = await response.json();
        if (cancelled) return;
        const count = Array.isArray(data.features) ? data.features.length : 0;
        const surfaceCount = WEATHER_IDW_LAYERS.filter((layer) => weatherLayers[layer.id]).length;
        setWeatherStatus(
          count
            ? `${surfaceCount ? `${surfaceCount} IDW, ` : ''}${count} stations`
            : 'No station rows yet',
        );
        setStatus(
          count
            ? `Weather layer loaded with ${count} station${count === 1 ? '' : 's'}.`
            : 'Weather layer loaded, but the current output file has no station rows yet.',
        );
      } catch (error) {
        if (cancelled) return;
        setWeatherStatus('Could not load');
        setStatus('Weather station output could not be loaded.');
      }
    }

    countWeatherStations();

    return () => {
      cancelled = true;
    };
  }, [weatherEnabled, weatherLayers, mapLoaded]);

  function showPopup(map, coordinates, html) {
    popupRef.current?.remove();
    popupRef.current = new maplibregl.Popup({ closeButton: true, maxWidth: '320px' })
      .setLngLat(coordinates)
      .setHTML(html)
      .addTo(map);
  }

  function setSelectedMarker(coordinates) {
    const map = mapRef.current;
    if (!map) return;

    selectedMarkerRef.current?.remove();
    selectedMarkerRef.current = new maplibregl.Marker({ color: '#f97316' })
      .setLngLat(coordinates)
      .addTo(map);
  }

  async function buildLocationSummary(map, point, coordinates, label = 'Selected location') {
    const [lng, lat] = coordinates;
    const hazards = [];

    const addHazard = (group, title, detail, severity = 'info') => {
      hazards.push({ group, title, detail, severity });
    };

    const allFileRiskLayers = FILE_RISK_LAYERS.reduce(
      (layers, layer) => ({ ...layers, [layer.id]: true }),
      {},
    );
    const fileRisks = await getFileRiskFeaturesAtPoint(map, point, allFileRiskLayers);
    fileRisks.forEach((risk) => {
      addHazard(
        'Flooding',
        risk.label,
        `${risk.riskType} · ${risk.returnPeriod}`,
        risk.group === 'River flooding' ? 'high' : 'moderate',
      );
    });

    const floodFeatures = await queryLayersAtPoint(map, point, [
      SURFACE_WATER_FILL_LAYER_ID,
      GROUNDWATER_FILL_LAYER_ID,
    ]);
    floodFeatures.slice(0, 2).forEach((feature) => {
      const properties = feature.properties;
      addHazard(
        'Flooding',
        properties.floodType || 'Surface water flooding',
        properties.event || properties.source || 'Mapped flood extent',
        'high',
      );
    });

    if (rainfallFloodEnabledRef.current) {
      addHazard(
        'Flooding',
        'Rainfall flooding overlay',
        'Low, medium and high probability image overlays are visible. Use the map shading to read the local scenario.',
        'moderate',
      );
    }

    if (floodInfoEnabledRef.current) {
      addHazard(
        'Flooding',
        'FloodInfo past events',
        'Historic event overlay is visible. The image service is not queryable here, so check the map shading at this point.',
        'moderate',
      );
    }

    const exposureFeatures = await queryLayersAtPoint(
      map,
      point,
      EXPOSURE_LAYERS.map((layer) => layer.id),
    );
    if (exposureFeatures.length) {
      exposureFeatures.forEach((feature) => {
        const layer = EXPOSURE_LAYERS.find((item) => item.id === feature.layer.id);
        if (!layer) return;
        const properties = feature.properties;
        addHazard(
          'Climate exposure',
          layer.label,
          `${properties[layer.field] || 'Mapped'} · ${properties[layer.valueField] || 'No value'} ${layer.unit}`,
          properties[layer.field] === 'Very high' || properties[layer.field] === 'High' ? 'high' : 'moderate',
        );
      });
    }

    const weatherIdwFeatures = await queryLayersAtPoint(
      map,
      point,
      WEATHER_IDW_LAYERS.map((layer) => layer.id),
    );
    if (weatherIdwFeatures.length) {
      weatherIdwFeatures.forEach((feature) => {
        const layer = WEATHER_IDW_LAYERS.find((item) => item.id === feature.layer.id);
        if (!layer) return;
        const properties = feature.properties;
        const value = Number(properties[layer.field]);
        const valueText = Number.isFinite(value)
          ? `${value.toFixed(layer.unit === 'mm' ? 0 : 1)} ${layer.unit}`
          : 'Estimated surface';
        addHazard('Weather', layer.label, `${properties[layer.classField] || 'Mapped'} · ${valueText}`, 'moderate');
      });
    }

    const idwFeatures = await queryLayersAtPoint(map, point, [POWER_OUTAGE_IDW_LAYER_ID]);
    if (idwFeatures.length) {
        const properties = idwFeatures[0].properties;
        addHazard(
          'Utilities',
          'Power outage pressure',
          `${properties.outageClass || 'Mapped'} · ${properties.outageHoursIdw || 'No value'} estimated outage hours`,
          properties.outageClass === 'Very high' || properties.outageClass === 'High' ? 'high' : 'moderate',
        );
    }

    const noiseFeatures = await queryLayersAtPoint(map, point, [NOISE_LAYER_ID]);
    if (noiseFeatures.length) {
        const properties = noiseFeatures[0].properties;
        const decibels = Number(properties.decibels);
        addHazard(
          'Noise',
          properties.place || 'Noise monitor',
          Number.isFinite(decibels) ? `${decibels.toFixed(1)} dB(A) · ${properties.level}` : properties.level,
          properties.level === 'Very loud' || properties.level === 'Loud' ? 'high' : 'moderate',
        );
    }

    const noiseContourFeatures = await queryLayersAtPoint(map, point, [NOISE_CONTOURS_FILL_LAYER_ID]);
    if (noiseContourFeatures.length) {
        const properties = noiseContourFeatures.reduce((highest, feature) =>
          readNoiseContourLow(feature.properties) > readNoiseContourLow(highest.properties) ? feature : highest,
        ).properties;
        addHazard(
          'Noise',
          'EPA noise contour',
          `${properties.Type || 'Noise'} · ${properties.DbValue || properties.dB_Value || 'Mapped dB band'} dB`,
          readNoiseContourLow(properties) >= 65 ? 'high' : 'moderate',
        );
    }

    const radonFeatures = await queryLayersAtPoint(map, point, [RADON_FILL_LAYER_ID]);
    if (radonFeatures.length) {
        const properties = radonFeatures[0].properties;
        addHazard(
          'Radon',
          properties.riskClass || 'Mapped radon risk',
          properties.Risk || 'EPA risk class',
          properties.riskClass === '1 in 5 homes' ? 'high' : 'moderate',
        );
    }

    const landslideExtentFeatures = await queryLayersAtPoint(map, point, [LANDSLIDE_EXTENTS_FILL_LAYER_ID]);
    landslideExtentFeatures.slice(0, 3).forEach((feature) => {
      const properties = feature.properties || {};
      addHazard(
        'Ground movement',
        'GSI landslide extent',
        `${properties.TYPE_LANDS || 'Mapped landslide'} - ${properties.STATUS || 'Inventory record'}`,
        'moderate',
      );
    });

    const landslideLocationFeatures = await queryLayersAtPoint(map, point, [LANDSLIDE_LOCATIONS_LAYER_ID]);
    landslideLocationFeatures.slice(0, 3).forEach((feature) => {
      const properties = feature.properties || {};
      addHazard(
        'Ground movement',
        properties.EVENT_ID || 'GSI landslide location',
        `${properties.LANDSIDE_M || properties.MATERIAL || 'Recorded location'} - ${properties.STATUS || 'Inventory record'}`,
        'moderate',
      );
    });

    if (hasSupabaseConfig) {
      try {
        const { data, error } = await supabase.rpc('get_risks_at_point', { lon: lng, lat });
        if (!error && Array.isArray(data)) {
          data.forEach((risk) => {
            addHazard(
              risk.risk_type || 'Database risk',
              risk.risk_name || 'Mapped climate risk',
              `${risk.severity || 'Severity not listed'}${risk.source ? ` · ${risk.source}` : ''}`,
              String(risk.severity || '').toLowerCase().includes('high') ? 'high' : 'moderate',
            );
          });
        }
      } catch {
        addHazard('Lookup', 'Database lookup unavailable', 'The local map layers were still checked.', 'info');
      }
    }

    const uniqueHazards = hazards.filter(
      (hazard, index, allHazards) =>
        index ===
        allHazards.findIndex(
          (item) =>
            item.group === hazard.group &&
            item.title === hazard.title &&
            item.detail === hazard.detail,
        ),
    );

    setSelectedLocation({
      label,
      coordinates,
      hazards: uniqueHazards,
      checkedAt: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    });
    setSelectedMarker(coordinates);
    setStatus(
      uniqueHazards.length
        ? `${uniqueHazards.length} mapped hazard${uniqueHazards.length === 1 ? '' : 's'} found at this location.`
        : 'No mapped hazards found at this location.',
    );
  }

  async function handleSearchSubmit(event) {
    event.preventDefault();
    const query = searchQuery.trim();
    if (!query || !mapRef.current) return;

    setSearchStatus('Searching...');

    try {
      const url = new URL('https://nominatim.openstreetmap.org/search');
      url.searchParams.set('q', query);
      url.searchParams.set('format', 'jsonv2');
      url.searchParams.set('limit', '1');
      url.searchParams.set('countrycodes', 'ie');
      url.searchParams.set('addressdetails', '1');

      const response = await fetch(url.toString(), {
        headers: {
          Accept: 'application/json',
        },
      });
      if (!response.ok) throw new Error('Address lookup failed.');

      const results = await response.json();
      if (!Array.isArray(results) || !results.length) {
        setSearchStatus('No matching address found.');
        return;
      }

      const result = results[0];
      const lng = Number(result.lon);
      const lat = Number(result.lat);
      if (!Number.isFinite(lng) || !Number.isFinite(lat)) {
        setSearchStatus('No map location found.');
        return;
      }

      const map = mapRef.current;
      const coordinates = [lng, lat];
      map.easeTo({ center: coordinates, zoom: Math.max(map.getZoom(), 14), duration: 700 });
      setSearchStatus(result.display_name || 'Address found.');

      map.once('idle', () => {
        buildLocationSummary(map, map.project(coordinates), coordinates, result.display_name || query);
      });
    } catch (error) {
      setSearchStatus(error.message || 'Search failed.');
    }
  }

  const activeFileLegendGroups = LEGEND_GROUPS.map((group) => ({
    ...group,
    layers: group.layers.filter((layer) => fileRiskLayers[layer.id]),
  })).filter((group) => group.layers.length);
  const activeWeatherIdwLayers = WEATHER_IDW_LAYERS.filter((layer) => weatherLayers[layer.id]);
  const activeExposureLegendLayers = EXPOSURE_LAYERS.filter((layer) => exposureLayers[layer.id]);
  const activeRainfallFloodLayers = rainfallFloodEnabled ? RAINFALL_FLOOD_LAYERS : [];
  const hasActiveLegend =
    activeFileLegendGroups.length ||
    surfaceWaterEnabled ||
    floodInfoEnabled ||
    activeRainfallFloodLayers.length ||
    activeExposureLegendLayers.length ||
    powerOutagesEnabled ||
    noiseEnabled ||
    noiseRound4Enabled ||
    radonEnabled ||
    landslideEnabled ||
    activeWeatherIdwLayers.length;

  return (
    <main className="app-shell">
      <div className="left-ui-stack">
      <header className="topbar">
        <div className="brand-lockup">
          <img src="/georisk.png" alt="Georisk Dublin" />
          <p>{status}</p>
        </div>
        <form className="searchbar" onSubmit={handleSearchSubmit}>
          <label htmlFor="address-search">Address or Eircode</label>
          <div>
            <input
              id="address-search"
              type="search"
              value={searchQuery}
              onChange={(event) => setSearchQuery(event.target.value)}
              placeholder="Search an address or Eircode"
            />
            <button type="submit">Search</button>
          </div>
          {searchStatus ? <small>{searchStatus}</small> : null}
        </form>
      </header>
      {selectedLocation ? (
        <aside className="location-summary" aria-label="Location hazard summary">
          <div className="summary-header">
            <div>
              <h2>Location summary</h2>
              <p>{selectedLocation.label}</p>
            </div>
            <button
              type="button"
              onClick={() => {
                selectedMarkerRef.current?.remove();
                selectedMarkerRef.current = null;
                setSelectedLocation(null);
              }}
              aria-label="Clear selected location"
            >
              x
            </button>
          </div>
          <p className="summary-coordinates">
            {selectedLocation.coordinates[1].toFixed(5)}, {selectedLocation.coordinates[0].toFixed(5)}
            {selectedLocation.checkedAt ? ` · checked ${selectedLocation.checkedAt}` : ''}
          </p>
          {selectedLocation.hazards.length ? (
            <div className="hazard-list">
              {selectedLocation.hazards.map((hazard, index) => (
                <div key={`${hazard.group}-${hazard.title}-${index}`} className={`hazard-card ${hazard.severity}`}>
                  <small>{hazard.group}</small>
                  <strong>{hazard.title}</strong>
                  <span>{hazard.detail}</span>
                </div>
              ))}
            </div>
          ) : (
            <p className="summary-empty">No mapped hazards were found at this point.</p>
          )}
        </aside>
      ) : null}
      </div>
      <aside className="exposure-control" aria-label="Derived exposure layers">
        <h2>Map layers</h2>
        <section className="control-section">
          <h3>Flood maps</h3>
          {LEGEND_GROUPS.filter((group) => group.title !== 'Rainfall flooding').map((group) => {
            const checked = group.layers.every((layer) => fileRiskLayers[layer.id]);
            return (
              <label key={group.title} className="layer-toggle compact-toggle">
                <input
                  type="checkbox"
                  checked={checked}
                  onChange={(event) =>
                    setFileRiskLayers((current) => ({
                      ...current,
                      ...group.layers.reduce(
                        (next, layer) => ({
                          ...next,
                          [layer.id]: event.target.checked,
                        }),
                        {},
                      ),
                    }))
                  }
                />
                <span>{group.title}</span>
                <small>{getFloodGroupSource(group.title)}</small>
              </label>
            );
          })}
          <label className="layer-toggle rainfall-flood-toggle">
            <input
              type="checkbox"
              checked={rainfallFloodEnabled}
              onChange={(event) => setRainfallFloodEnabled(event.target.checked)}
            />
            <span>Rainfall flooding</span>
            <small>OPW FloodInfo</small>
          </label>
          <label className="layer-toggle surface-water-toggle">
            <input
              type="checkbox"
              checked={surfaceWaterEnabled}
              onChange={(event) => setSurfaceWaterEnabled(event.target.checked)}
            />
            <span>Surface water flooding</span>
            <small>Geological Survey Ireland</small>
          </label>
          <label className="layer-toggle floodinfo-toggle">
            <input
              type="checkbox"
              checked={floodInfoEnabled}
              onChange={(event) => setFloodInfoEnabled(event.target.checked)}
            />
            <span>FloodInfo past events</span>
            <small>OPW FloodInfo</small>
          </label>
        </section>

        <section className="control-section">
          <h3>Climate and utilities</h3>
        {EXPOSURE_LAYERS.map((layer) => (
          <label key={layer.id} className="layer-toggle">
            <input
              type="checkbox"
              checked={exposureLayers[layer.id]}
              onChange={(event) =>
                setExposureLayers((current) => ({
                  ...current,
                  [layer.id]: event.target.checked,
                }))
              }
            />
            <span>{layer.label}</span>
            <small>{getExposureLayerSource(layer.id)}</small>
          </label>
        ))}
        <label className="layer-toggle power-outage-toggle">
          <input
            type="checkbox"
            checked={powerOutagesEnabled}
            onChange={(event) => setPowerOutagesEnabled(event.target.checked)}
          />
          <span>Power outages</span>
          <small>ESB Networks PowerCheck</small>
        </label>
        <label className="layer-toggle noise-toggle">
          <input
            type="checkbox"
            checked={noiseEnabled}
            onChange={(event) => setNoiseEnabled(event.target.checked)}
          />
          <span>Noise levels</span>
          <small>Dublin City Council / Smart Dublin</small>
        </label>
        <label className="layer-toggle noise-round4-toggle">
          <input
            type="checkbox"
            checked={noiseRound4Enabled}
            onChange={(event) => setNoiseRound4Enabled(event.target.checked)}
          />
          <span>EPA noise contours</span>
          <small>Environmental Protection Agency</small>
        </label>
        <label className="layer-toggle radon-toggle">
          <input
            type="checkbox"
            checked={radonEnabled}
            onChange={(event) => setRadonEnabled(event.target.checked)}
          />
          <span>Radon risk</span>
          <small>Environmental Protection Agency</small>
        </label>
        <label className="layer-toggle landslide-toggle">
          <input
            type="checkbox"
            checked={landslideEnabled}
            onChange={(event) => setLandslideEnabled(event.target.checked)}
          />
          <span>Landslide inventory</span>
          <small>Geological Survey Ireland</small>
        </label>
        {WEATHER_IDW_LAYERS.map((layer) => (
          <label key={layer.id} className="layer-toggle weather-toggle weather-idw-toggle">
            <input
              type="checkbox"
              checked={weatherLayers[layer.id]}
              onChange={(event) =>
                setWeatherLayers(
                  WEATHER_IDW_LAYERS.reduce(
                    (next, item) => ({
                      ...next,
                      [item.id]: event.target.checked && item.id === layer.id,
                    }),
                    {},
                  ),
                )
              }
            />
            <span>{layer.label}</span>
            <small>{getWeatherLayerSource()}</small>
          </label>
        ))}
        </section>
      </aside>
      {hasActiveLegend ? (
        <aside className="legend" aria-label="Visible layer key">
          <h2>Visible layer key</h2>
          {activeFileLegendGroups.map((group) => (
            <section key={group.title} className="legend-group">
              <h3>{group.title}</h3>
              <p>{group.description}</p>
              <div className={group.layers.length > 4 ? 'legend-items compact' : 'legend-items'}>
                {group.layers.map((layer) => (
                  <div key={layer.id} className="legend-item">
                    <span style={{ backgroundColor: layer.color }} />
                    <small>{layer.displayLabel}</small>
                  </div>
                ))}
              </div>
            </section>
          ))}
          {surfaceWaterEnabled && (
            <section className="legend-group">
              <h3>Surface water flooding</h3>
              <div className="legend-items">
                <div className="legend-item">
                  <span style={{ backgroundColor: '#14b8a6' }} />
                  <small>Observed flood extent</small>
                </div>
              </div>
            </section>
          )}
          {floodInfoEnabled && (
            <section className="legend-group">
              <h3>FloodInfo past events</h3>
              <div className="legend-items">
                <div className="legend-item">
                  <span className="floodinfo-extent-key" />
                  <small>Event extent</small>
                </div>
              </div>
            </section>
          )}
          {activeRainfallFloodLayers.length ? (
            <section className="legend-group">
              <h3>Rainfall flooding</h3>
              <div className="legend-items">
                {activeRainfallFloodLayers.map((layer) => (
                  <div key={`${layer.id}-key`} className="legend-item">
                    <span style={{ backgroundColor: layer.color }} />
                    <small>{layer.displayLabel}</small>
                  </div>
                ))}
              </div>
            </section>
          ) : null}
          {activeExposureLegendLayers.map((layer) => (
            <section key={`${layer.id}-key`} className="legend-group">
              <h3>{layer.label}</h3>
              <div className="legend-items compact">
                {Object.entries(layer.colors).map(([label, color]) => (
                  <div key={label} className="legend-item">
                    <span style={{ backgroundColor: color }} />
                    <small>{label}</small>
                  </div>
                ))}
              </div>
            </section>
          ))}
          {activeWeatherIdwLayers.map((layer) => (
            <section key={`${layer.id}-key`} className="legend-group">
              <h3>{layer.label}</h3>
              <div className="legend-items compact">
                {layer.levels.map((level) => (
                  <div key={level.label} className="legend-item">
                    <span style={{ backgroundColor: level.color }} />
                    <small>{level.label}</small>
                  </div>
                ))}
              </div>
            </section>
          ))}
          {powerOutagesEnabled && (
            <section className="legend-group">
              <h3>Outage time</h3>
              <div className="legend-items compact">
                {POWER_OUTAGE_LEVELS.map((level) => (
                  <div key={level.label} className="legend-item">
                    <span style={{ backgroundColor: level.color }} />
                    <small>{level.label}</small>
                  </div>
                ))}
              </div>
            </section>
          )}
          {noiseEnabled && (
            <section className="legend-group">
              <h3>Noise levels</h3>
              <div className="legend-items compact">
                {NOISE_LEVELS.map((level) => (
                  <div key={level.label} className="legend-item">
                    <span style={{ backgroundColor: level.color }} />
                    <small>{level.label}</small>
                  </div>
                ))}
              </div>
            </section>
          )}
          {noiseRound4Enabled && (
            <section className="legend-group">
              <h3>EPA noise contours</h3>
              <div className="legend-items compact">
                {NOISE_ROUND4_LEVELS.map((level) => (
                  <div key={level.label} className="legend-item">
                    <span style={{ backgroundColor: level.color }} />
                    <small>{level.label}</small>
                  </div>
                ))}
              </div>
            </section>
          )}
          {radonEnabled && (
            <section className="legend-group">
              <h3>Radon risk</h3>
              <div className="legend-items compact">
                {RADON_LEVELS.map((level) => (
                  <div key={level.label} className="legend-item">
                    <span style={{ backgroundColor: level.color }} />
                    <small>{level.label}</small>
                  </div>
                ))}
              </div>
            </section>
          )}
          {landslideEnabled && (
            <section className="legend-group">
              <h3>Landslide inventory</h3>
              <div className="legend-items compact">
                {LANDSLIDE_LEVELS.map((level) => (
                  <div key={level.label} className="legend-item">
                    <span style={{ backgroundColor: level.color }} />
                    <small>{level.label}</small>
                  </div>
                ))}
              </div>
            </section>
          )}
        </aside>
      ) : null}
      <div ref={mapContainerRef} className="map" aria-label="Georisk Dublin climate risk map" />
      {RAINFALL_FLOOD_LAYERS.map((layer) =>
        rainfallFloodOverlayUrls[layer.id] ? (
          <img
            key={layer.id}
            className="floodinfo-overlay rainfall-flood-overlay"
            src={rainfallFloodOverlayUrls[layer.id]}
            style={{ filter: layer.filter, opacity: layer.opacity }}
            alt=""
            aria-hidden="true"
          />
        ) : null,
      )}
      {floodInfoOverlayUrl && (
        <img
          className="floodinfo-overlay"
          src={floodInfoOverlayUrl}
          alt=""
          aria-hidden="true"
        />
      )}
    </main>
  );
}

async function getFileRiskFeaturesAtPoint(map, point, activeLayers) {
  const activeLayerIds = FILE_RISK_LAYERS.filter((layer) => activeLayers[layer.id]).map(
    (layer) => `${layer.id}-fill`,
  );
  const readyLayerIds = activeLayerIds.filter((layerId) => map.getLayer(layerId));
  if (!readyLayerIds.length) return [];

  const features = await queryLayersAtPoint(map, point, readyLayerIds);
  const unique = new Map();

  features.forEach((feature) => {
    const layer = FILE_RISK_LAYERS.find((item) => item.id === feature.layer.source);
    if (!layer) return;

    const key = `${layer.id}-${feature.properties?.pppp || ''}`;
    unique.set(key, {
      label: layer.label,
      riskType: layer.riskType,
      returnPeriod: layer.returnPeriod,
      sourceName: layer.sourceName,
    });
  });

  return Array.from(unique.values());
}
