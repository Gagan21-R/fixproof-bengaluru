import { Circle, LayerGroup, LayersControl, MapContainer, Marker, Popup, ScaleControl, TileLayer, Tooltip, useMapEvents, useMap } from 'react-leaflet';
import L from 'leaflet';
import { useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { api, CAT_COLORS, mediaUrl } from '../api';
import { useAuth } from '../auth';
import { useT } from '../i18n';

const BLR = [12.9716, 77.5946];
const ESRI = 'https://server.arcgisonline.com/ArcGIS/rest/services';
const ESRI_ATTR = 'Tiles &copy; Esri';
const OSM = { url: 'https://tile.openstreetmap.org/{z}/{x}/{y}.png', attr: '&copy; OpenStreetMap contributors' };

/** Esri street map (no key, no Referer needed); falls back to OpenStreetMap if it keeps failing. */
function StreetTiles() {
  const [fallback, setFallback] = useState(false);
  const fails = useRef(0);
  const handlers = useMemo(
    () => ({ tileerror: () => { fails.current += 1; if (fails.current >= 3) setFallback(true); } }),
    []
  );
  return fallback ? (
    <TileLayer key="osm" url={OSM.url} attribution={OSM.attr} maxZoom={19} />
  ) : (
    <TileLayer key="esri" url={`${ESRI}/World_Street_Map/MapServer/tile/{z}/{y}/{x}`} attribution={ESRI_ATTR} maxZoom={19} eventHandlers={handlers} />
  );
}

/** Colour base maps the user can switch between, plus any overlays passed as children. */
function BaseLayers({ children }) {
  const { t, lang } = useT();
  return (
    <LayersControl position="topleft" key={lang}>
      <LayersControl.BaseLayer checked name={t('map.layers.streets')}>
        <StreetTiles />
      </LayersControl.BaseLayer>
      <LayersControl.BaseLayer name={t('map.layers.osm')}>
        <TileLayer url={OSM.url} attribution={OSM.attr} maxZoom={19} />
      </LayersControl.BaseLayer>
      <LayersControl.BaseLayer name={t('map.layers.satellite')}>
        <TileLayer url={`${ESRI}/World_Imagery/MapServer/tile/{z}/{y}/{x}`} attribution={ESRI_ATTR} maxZoom={19} />
      </LayersControl.BaseLayer>
      <LayersControl.BaseLayer name={t('map.layers.topo')}>
        <TileLayer url={`${ESRI}/World_Topo_Map/MapServer/tile/{z}/{y}/{x}`} attribution={ESRI_ATTR} maxZoom={19} />
      </LayersControl.BaseLayer>
      {children}
    </LayersControl>
  );
}

export const GRADE_COLORS = { A: '#00a35c', B: '#7bd389', C: '#ffd400', D: '#ffa94d', F: '#ff7ac6' };
let statsPromise = null;
const loadStats = () => {
  if (!statsPromise) statsPromise = api('/stats').catch(() => { statsPromise = null; return null; });
  return statsPromise;
};

/** Translucent zone around each ward, coloured by its public A–F grade. Click to filter by ward. */
function WardZones({ onWardClick }) {
  const { meta } = useAuth();
  const { t, ward } = useT();
  const [grades, setGrades] = useState({});
  useEffect(() => {
    loadStats().then((s) => s && setGrades(Object.fromEntries(s.wards.map((w) => [w.ward, w]))));
  }, []);
  return meta.wards.map((w) => {
    const g = grades[w.name];
    const color = GRADE_COLORS[g?.grade] || '#2f5bff';
    return (
      <Circle
        key={w.name}
        center={[w.lat, w.lng]}
        radius={1800}
        pathOptions={{ color: '#111', weight: 2, dashArray: '6 4', fillColor: color, fillOpacity: 0.28 }}
        eventHandlers={onWardClick ? { click: () => onWardClick(w.name) } : undefined}
      >
        <Tooltip direction="center" className="ward-tip">
          <b>{ward(w.name)}</b>
          {g && <span> · {t('map.wardTip', { g: g.grade, open: g.open, late: g.overdue })}</span>}
        </Tooltip>
      </Circle>
    );
  });
}

function GradeLegend() {
  const { t } = useT();
  return (
    <div className="map-legend">
      <b>{t('map.legend')}</b>
      {Object.entries(GRADE_COLORS).map(([g, c]) => (
        <span key={g}><i style={{ background: c }} />{g}</span>
      ))}
    </div>
  );
}

const DONE = ['resolved', 'verified'];

const iconCache = new Map();
const pinIcon = (color, done, active) => {
  const key = `${color}|${done}|${active}`;
  if (!iconCache.has(key)) {
    const size = active ? 32 : 22;
    iconCache.set(
      key,
      L.divIcon({
        className: '',
        html: `<div class="pin${active ? ' active' : ''}" style="width:${size}px;height:${size}px;background:${done ? '#ffffff' : color};${done ? 'border-style:dashed' : ''}"></div>`,
        iconSize: [size, size],
        iconAnchor: [size / 2, size / 2],
        popupAnchor: [0, -size / 2],
      })
    );
  }
  return iconCache.get(key);
};
const bigPin = L.divIcon({ className: '', html: '<div class="pin big"></div>', iconSize: [30, 30], iconAnchor: [15, 15] });
const latLng = (i) => [i.location.coordinates[1], i.location.coordinates[0]];

/**
 * Keeps Leaflet in sync with its box (fixes grey/partial tiles after layout changes)
 * and makes wheel-zoom opt-in, so scrolling the page never gets trapped by a map.
 */
function MapBehaviour({ onHint }) {
  const map = useMap();
  useEffect(() => {
    const el = map.getContainer();
    const ro = new ResizeObserver(() => map.invalidateSize());
    ro.observe(el);
    const t = setTimeout(() => map.invalidateSize(), 250);

    map.scrollWheelZoom.disable();
    const enable = () => map.scrollWheelZoom.enable();
    const disable = () => map.scrollWheelZoom.disable();
    const wheel = () => { if (!map.scrollWheelZoom.enabled()) onHint(); };
    map.on('click', enable);
    map.on('focus', enable);
    map.on('mouseout', disable);
    el.addEventListener('wheel', wheel, { passive: true });
    return () => {
      ro.disconnect();
      clearTimeout(t);
      map.off('click', enable);
      map.off('focus', enable);
      map.off('mouseout', disable);
      el.removeEventListener('wheel', wheel);
    };
  }, [map, onHint]);
  return null;
}

function useHint() {
  const [show, setShow] = useState(false);
  const timer = useRef();
  const trigger = useMemo(() => () => {
    setShow(true);
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setShow(false), 1400);
  }, []);
  useEffect(() => () => clearTimeout(timer.current), []);
  return [show, trigger];
}

function FitIssues({ issues, fitSignal }) {
  const map = useMap();
  const key = issues.map((i) => i._id).join(',');
  useEffect(() => {
    if (!issues.length) return;
    if (issues.length === 1) map.setView(latLng(issues[0]), 15);
    else map.fitBounds(L.latLngBounds(issues.map(latLng)), { padding: [40, 40], maxZoom: 15 });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key, fitSignal, map]);
  return null;
}

function FocusActive({ issue }) {
  const map = useMap();
  useEffect(() => {
    if (!issue) return;
    const p = latLng(issue);
    if (!map.getBounds().pad(-0.1).contains(p)) map.panTo(p, { animate: true, duration: 0.4 });
  }, [issue, map]);
  return null;
}

function Locate({ signal }) {
  const map = useMap();
  useEffect(() => {
    if (!signal || !navigator.geolocation) return;
    navigator.geolocation.getCurrentPosition((p) => map.flyTo([p.coords.latitude, p.coords.longitude], 15, { duration: 0.8 }));
  }, [signal, map]);
  return null;
}

function IssuePopup({ issue }) {
  const { t, loc, status, cat, ward } = useT();
  return (
    <div className="map-pop">
      {issue.photo && <img src={mediaUrl(issue.photo)} alt="" />}
      <div className="mono" style={{ fontSize: 11 }}>
        <b>{issue.code}</b> · {status(issue.status)}
      </div>
      <div style={{ fontWeight: 700, margin: '4px 0' }}>{loc(issue, 'title')}</div>
      <div className="mono" style={{ fontSize: 11, marginBottom: 6 }}>
        {cat(issue.category)} · {ward(issue.ward)} · ▲ {issue.upvoteCount ?? 0}
      </div>
      <Link to={`/issues/${issue._id}`}>{t('map.open')}</Link>
    </div>
  );
}

export function IssuesMap({ issues, height, activeId, onWardClick }) {
  const { t, loc } = useT();
  const [hint, showHint] = useHint();
  const [fitSignal, setFitSignal] = useState(0);
  const [locSignal, setLocSignal] = useState(0);
  const active = issues.find((i) => i._id === activeId);
  return (
    <div className="map-box" style={height ? { height } : undefined} data-testid="issues-map">
      <MapContainer center={BLR} zoom={11} style={{ height: '100%', width: '100%' }} scrollWheelZoom={false}>
        <BaseLayers>
          <LayersControl.Overlay checked name={t('map.layers.wards')}>
            <LayerGroup><WardZones onWardClick={onWardClick} /></LayerGroup>
          </LayersControl.Overlay>
          <LayersControl.Overlay checked name={t('map.layers.issues')}>
            <LayerGroup>
              {issues.map((i) => (
                <Marker
                  key={i._id}
                  position={latLng(i)}
                  icon={pinIcon(CAT_COLORS[i.category], DONE.includes(i.status), i._id === activeId)}
                  zIndexOffset={i._id === activeId ? 1000 : 0}
                >
                  <Tooltip direction="top" offset={[0, -12]}>{i.code} · {loc(i, 'title')}</Tooltip>
                  <Popup>
                    <IssuePopup issue={i} />
                  </Popup>
                </Marker>
              ))}
            </LayerGroup>
          </LayersControl.Overlay>
        </BaseLayers>
        <ScaleControl position="bottomright" imperial={false} />
        <MapBehaviour onHint={showHint} />
        <FitIssues issues={issues} fitSignal={fitSignal} />
        <FocusActive issue={active} />
        <Locate signal={locSignal} />
      </MapContainer>
      <div className="map-tools">
        <button type="button" onClick={() => setFitSignal((n) => n + 1)}>⤢ {t('map.fit')}</button>
        <button type="button" onClick={() => setLocSignal((n) => n + 1)}>◎ {t('map.locate')}</button>
      </div>
      <GradeLegend />
      <div className={`map-hint${hint ? ' on' : ''}`}>{t('map.scrollHint')}</div>
    </div>
  );
}

function ClickPicker({ onPick }) {
  const map = useMapEvents({
    click: (e) => {
      onPick({ lat: e.latlng.lat, lng: e.latlng.lng });
      if (map.getZoom() < 14) map.setView(e.latlng, 15, { animate: true });
    },
  });
  return null;
}

/** Only fly for points that did not come from a click on this map (e.g. GPS). */
function FlyTo({ point }) {
  const map = useMap();
  useEffect(() => {
    if (point?.src === 'gps') map.flyTo([point.lat, point.lng], 16, { duration: 0.8 });
  }, [point, map]);
  return null;
}

export function PickMap({ value, onPick, nearby = [] }) {
  const { t } = useT();
  const [hint, showHint] = useHint();
  const handlers = useMemo(
    () => ({
      dragend: (e) => {
        const p = e.target.getLatLng();
        onPick({ lat: p.lat, lng: p.lng });
      },
    }),
    [onPick]
  );
  return (
    <div>
      <div className="map-box sm" data-testid="pick-map">
        <MapContainer center={BLR} zoom={12} style={{ height: '100%', width: '100%' }} scrollWheelZoom={false}>
          <BaseLayers />
          <MapBehaviour onHint={showHint} />
          <ClickPicker onPick={onPick} />
          <FlyTo point={value} />
          {nearby.map((i) => (
            <Marker key={i._id} position={latLng(i)} icon={pinIcon(CAT_COLORS[i.category], false, false)}>
              <Popup><IssuePopup issue={i} /></Popup>
            </Marker>
          ))}
          {value && <Marker position={[value.lat, value.lng]} icon={bigPin} draggable eventHandlers={handlers} zIndexOffset={2000} />}
        </MapContainer>
        <div className={`map-hint${hint ? ' on' : ''}`}>{t('map.scrollHint')}</div>
      </div>
      <p className="mono muted map-caption">{t('map.pickHint')}</p>
    </div>
  );
}

export function PointMap({ lat, lng, category }) {
  const { t } = useT();
  const [hint, showHint] = useHint();
  return (
    <div className="map-box sm" data-testid="point-map">
      <MapContainer center={[lat, lng]} zoom={16} style={{ height: '100%', width: '100%' }} scrollWheelZoom={false}>
        <BaseLayers />
        <MapBehaviour onHint={showHint} />
        <Marker position={[lat, lng]} icon={pinIcon(CAT_COLORS[category], false, true)} />
      </MapContainer>
      <div className={`map-hint${hint ? ' on' : ''}`}>{t('map.scrollHint')}</div>
    </div>
  );
}
