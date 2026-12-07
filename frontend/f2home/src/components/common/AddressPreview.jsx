import { useEffect, useRef } from "react";
import { MapPin } from "lucide-react";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import { formatCoords, isValidCoords } from "@/utils/geo";
import "./address-layout.css";

export default function AddressPreview({ point, radiusKm, details, children }) {
  const container = useRef(null);
  const lat = point?.lat, lng = point?.lng;
  const valid = isValidCoords({ lat, lng });
  useEffect(() => {
    if (!valid) return;
    const center = [lat, lng];
    const map = L.map(container.current, { scrollWheelZoom: false }).setView(center, 16);
    L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", {
      maxZoom: 19, attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>',
    }).addTo(map);
    if (radiusKm > 0) {
      const area = L.circle(center, { radius: radiusKm * 1000, color: "#357c38", weight: 2,
        dashArray: "6 5", fillOpacity: 0.12 }).addTo(map);
      map.fitBounds(area.getBounds(), { padding: [12, 12] });
    }
    L.circleMarker(center, { radius: 8, color: "white", weight: 3, fillColor: "#267034", fillOpacity: 1 }).addTo(map);
    const observer = new ResizeObserver(() => map.invalidateSize());
    observer.observe(container.current);
    return () => { observer.disconnect(); map.remove(); };
  }, [valid, lat, lng, radiusKm]);
  const rows = [...details, ...(valid ? [["Coordinates", formatCoords(point)]] : [])].filter(([, value]) => value);
  return <section className="address-panel address-preview">
    <h2 className="address-heading"><MapPin aria-hidden />Location confirmation</h2>
    {valid ? <div ref={container} className="address-map" aria-label="Location preview map" />
      : <p className="address-placeholder">Your map preview appears once you set the location.</p>}
    {rows.length > 0 && <dl className="address-summary">{rows.map(([label, value]) =>
      <div key={label}><dt>{label}</dt><dd>{value}</dd></div>)}</dl>}
    {children}
  </section>;
}
