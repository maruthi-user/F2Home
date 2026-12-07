import { useEffect, useEffectEvent, useState } from "react";

export default function PostalLookup({ pin, office, onSelect, onResolve, fieldClass }) {
  const [result, setResult] = useState(null);
  const resolved = useEffectEvent(offices => {
    const selected = offices.find(row => row[0] === office) || (offices.length === 1 ? offices[0] : null);
    if (selected) onSelect(selected);
    else if (offices.length) onResolve?.({
      district: offices.every(row => row[1] === offices[0][1]) ? offices[0][1] : "",
      state: offices.every(row => row[2] === offices[0][2]) ? offices[0][2] : "",
    });
  });
  useEffect(() => {
    if (!/^[1-9][0-9]{5}$/.test(pin || "")) return;
    const controller = new AbortController();
    async function load() {
      try {
        const response = await fetch(import.meta.env.BASE_URL + "postal/" + pin.slice(0, 2) + ".json", { signal: controller.signal });
        const offices = response.ok ? (await response.json())[pin] || [] : [];
        if (!controller.signal.aborted) {
          setResult({ pin, offices });
          resolved(offices);
        }
      } catch {
        if (!controller.signal.aborted) setResult({ pin, offices: [] });
      }
    }
    load();
    return () => controller.abort();
  }, [pin]);

  if (!/^[1-9][0-9]{5}$/.test(pin || "")) return null;
  if (result?.pin !== pin) return <p role="status" className="text-sm">Looking up PIN…</p>;
  if (!result.offices.length) return <p role="status" className="text-sm">PIN unavailable. Enter your locality manually.</p>;
  const offices = result.offices;
  const selected = offices.find(([name]) => name === office);
  const district = selected?.[1] || (offices.every(row => row[1] === offices[0][1]) ? offices[0][1] : "");
  const state = selected?.[2] || (offices.every(row => row[2] === offices[0][2]) ? offices[0][2] : "");
  return <div className="space-y-2">
    <select aria-label="Post office" className={fieldClass} value={selected ? office : ""}
      onChange={event => onSelect(offices.find(([name]) => name === event.target.value) || [])}>
      <option value="">Choose post office</option>
      {offices.map(([name], index) => <option key={index} value={name}>{name}</option>)}
    </select>
    <p className="text-sm">{[district, state].filter(Boolean).join(", ")}</p>
    <small><a href="https://data.gov.in/resource/all-india-pincode-directory-till-last-month">Department of Posts · PIN directory (2024 snapshot)</a> · <a href="https://data.gov.in/Godl">GODL-India</a></small>
  </div>;
}
