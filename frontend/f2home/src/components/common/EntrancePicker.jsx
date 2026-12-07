import { useEffect, useRef, useState } from "react";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import { Button } from "@/components/ui/button";
import { getCurrentPosition, isValidCoords } from "@/utils/geo";

export default function EntrancePicker({ initial, onConfirm, confirmed }) {
  const [open, setOpen] = useState(false);
  const [error, setError] = useState("");
  const container = useRef(null);
  const mapRef = useRef(null);
  const lat = initial?.lat, lng = initial?.lng;

  useEffect(() => {
    if (!open) return;
    const hasPoint = isValidCoords({ lat, lng });
    const map = L.map(container.current).setView(hasPoint ? [lat, lng] : [22.5, 79], hasPoint ? 17 : 5);
    L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", {
      maxZoom: 19,
      attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
    }).addTo(map);
    mapRef.current = map;
    return () => { mapRef.current = null; map.remove(); };
  }, [open, lat, lng]);

  async function locate() {
    const map = mapRef.current;
    try {
      const pos = await getCurrentPosition();
      if (map === mapRef.current) { map.setView([pos.lat, pos.lng], 18); setError(""); }
    } catch (err) {
      if (map === mapRef.current) setError(err.message);
    }
  }

  if (!open) return <Button type="button" size="sm" variant="outline" onClick={() => setOpen(true)}>
    {confirmed ? "Adjust confirmed entrance" : "Choose delivery entrance"}
  </Button>;
  return <div className="space-y-2">
    <p className="text-sm">Move the map until the marker is at your gate or delivery entrance.</p>
    <div className="relative isolate">
      <div ref={container} aria-label="Delivery entrance map" className="h-64 rounded-xl" />
      <span className="pointer-events-none absolute left-1/2 top-1/2 z-[500] h-4 w-4 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-white bg-[#33691e] shadow" />
    </div>
    {error && <p role="alert" className="text-sm text-red-600">{error}</p>}
    <div className="flex flex-wrap gap-2">
      <Button type="button" size="sm" variant="outline" onClick={locate}>Use current location</Button>
      <Button type="button" size="sm" onClick={() => {
        const map = mapRef.current;
        if (!map || map.getZoom() < 16) { setError("Zoom in to street level to confirm your entrance."); return; }
        const { lat, lng } = map.getCenter();
        onConfirm({ lat, lng, label: "Delivery entrance" });
        setOpen(false);
      }}>Confirm entrance</Button>
      <Button type="button" size="sm" variant="outline" onClick={() => setOpen(false)}>Cancel</Button>
    </div>
  </div>;
}
