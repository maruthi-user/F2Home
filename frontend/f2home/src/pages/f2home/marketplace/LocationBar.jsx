import { useState } from "react";
import { MapPin, ChevronDown, Plus, LocateFixed, House, BriefcaseBusiness, Search } from "lucide-react";
import { useSelector } from "react-redux";
import { Dialog, DialogContent, DialogTitle, DialogDescription, DialogTrigger } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import EntrancePicker from "@/components/common/EntrancePicker";
import PostalLookup from "@/components/common/PostalLookup";
import useCustomerLocation from "@/hooks/useCustomerLocation";
import { useGetSavedAddressesQuery, useSaveDeliveryAddressMutation, useDeleteSavedAddressMutation, usePreferAddressMutation } from "@/redux/f2home/marketplaceApi";
import { getCurrentPosition, reverseLocation, forwardGeocode, isValidCoords, formatCoords } from "@/utils/geo";
import "./customer-address.css";

const input = "w-full min-w-0 rounded-xl border bg-background px-3 py-2.5 text-base";
const types = { Home: House, Work: BriefcaseBusiness, Other: MapPin };
const fields = [
  ["contactName", "Recipient name", 255], ["contactPhone", "Mobile number", 20],
  ["house", "House or flat number", 100], ["street", "Street", 150], ["city", "Village or town", 100],
  ["landmark", "Landmark (optional)", 255], ["pincode", "PIN code", 6],
  ["office", "Post office", 120], ["district", "District", 120], ["state", "State", 120],
];

export default function LocationBar() {
  const { location } = useCustomerLocation();
  const [open, setOpen] = useState(false);
  return <Dialog open={open} onOpenChange={setOpen}>
    <DialogTrigger asChild><button type="button" className="flex min-h-11 w-full items-center gap-2 rounded-full border border-[#aeb9a2] px-4 text-sm font-medium">
      <MapPin className="size-4 shrink-0 text-[#33691e]" /><span className="truncate">{location?.label || "Select Delivery Address"}</span>
      <ChevronDown className="ml-auto size-4 shrink-0" /></button></DialogTrigger>
    {open && <AddressBook close={() => setOpen(false)} />}
  </Dialog>;
}

function AddressBook({ close }) {
  const user = useSelector(state => state.auth.user);
  const { currentData: entries = [], isFetching, isError, refetch } = useGetSavedAddressesQuery();
  const [save] = useSaveDeliveryAddressMutation();
  const [remove] = useDeleteSavedAddressMutation();
  const [prefer] = usePreferAddressMutation();
  const [step, setStep] = useState(0);
  const [draft, setDraft] = useState({});
  const [query, setQuery] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [deleting, setDeleting] = useState(null);
  const patch = values => setDraft(old => ({ ...old, ...values }));
  const fresh = () => ({ ...user.registrationAddress, office:user.registrationAddress?.postOffice, city:user.village, name: "Home", contactName: user.fullName || "", contactPhone: user.phoneNumber || "" });
  function start(entry) {
    const a = entry?.address;
    setDraft(a ? { ...a, house: "", street: a.line1, ...entry.details, name: Object.hasOwn(types, entry.name) ? entry.name : "Other",
      id: entry.id, setAsDefault: entry.defaultAddress } : fresh());
    setError(""); setQuery(""); setStep(1);
  }
  async function run(action) {
    setBusy(true); setError("");
    try { await action(); }
    catch (ex) { setError(ex?.data?.message || ex.message || "Unable to update the address. Please try again."); }
    finally { setBusy(false); }
  }
  async function locate(method, pin) {
    const base = step ? draft : fresh();
    let point;
    if (method === "search") {
      if (/^[1-9]\d{5}$/.test(query.trim())) {
        const code = query.trim();
        const response = await fetch(import.meta.env.BASE_URL + "postal/" + code.slice(0, 2) + ".json");
        const rows = response.ok ? (await response.json())[code] : null;
        const office = rows?.find(row => isValidCoords({lat:row[3], lng:row[4]}));
        if (office) point = { lat:office[3], lng:office[4], pincode:code, district:office[1], state:office[2], label:code };
      }
      point ||= await forwardGeocode(query);
      if (!point) throw Error("No match found. Try a nearby town or choose the entrance on the map.");
    } else {
      const coords = pin || await getCurrentPosition();
      point = { ...coords, ...await reverseLocation(coords) };
    }
    const available = Object.fromEntries(Object.entries(point).filter(([,v]) => v != null && v !== ""));
    setDraft({ ...base, ...available, entranceConfirmed:method !== "search" });
    setStep(1);
  }
  async function selectEntry(id) {
    await prefer({id, action:"select"}).unwrap();
    close();
  }
  async function submit(event) {
    event.preventDefault();
    await run(async () => {
      const { id, name, house, street, office, district, state, setAsDefault, city, landmark, pincode, lat, lng, contactName, contactPhone, note, entranceConfirmed } = draft;
      await save({ id, name, select:true, setAsDefault:!!setAsDefault, details:{house, street, office, district, state},
        address:{ mode:"MANUAL", label:[city, pincode].join(", "), line1:[house, street].join(", "), city, landmark, pincode,
          lat, lng, contactName, contactPhone, note, entranceConfirmed } }).unwrap();
      close();
    });
  }
  return <DialogContent className="customer-address-modal">
    <DialogTitle className="flex items-center gap-2 pr-6 text-xl text-[#33691e]"><MapPin />{step ? draft.id ? "Edit Delivery Address" : "Add New Address" : "Select Delivery Address"}</DialogTitle>
    <DialogDescription>{step === 1 ? "Step 1 of 2 · Select location" : step === 2 ? "Step 2 of 2 · Enter address details" : "Choose where your farmer should deliver."}</DialogDescription>
    <fieldset disabled={busy} className="grid min-w-0 gap-4">
    {step < 2 && <>
      <Button type="button" onClick={() => run(() => locate("gps"))} className="bg-[#33691e] text-white"><LocateFixed /> Use Current Location</Button>
      <form className="flex gap-2" onSubmit={ev => {ev.preventDefault(); run(() => locate("search"));}}>
        <input aria-label="Search village, town or PIN code" className={input} placeholder="Village, town or PIN code" value={query} onChange={ev => setQuery(ev.target.value)} />
        <Button disabled={!query.trim()} variant="outline" aria-label="Search"><Search /></Button>
      </form>
    </>}
    {!step && <>
      <div className="flex items-center justify-between gap-2"><h3 className="font-semibold">Saved addresses</h3><Button variant="outline" size="sm" onClick={() => start()}><Plus /> Add New Address</Button></div>
      {isError ? <Button variant="outline" onClick={refetch}>Retry loading addresses</Button> : !entries.length && <p className="text-sm text-muted-foreground">{isFetching ? "Loading addresses…" : "Your saved addresses will appear here."}</p>}
      {entries.map(entry => {
        const Icon = Object.hasOwn(types, entry.name) ? types[entry.name] : MapPin;
        return <article key={entry.id} className="rounded-2xl border p-4">
          <button className="flex w-full items-start gap-3 text-left" onClick={() => run(() => useEntry(entry.id))}>
            <Icon className="mt-1 size-5 shrink-0 text-[#33691e]" /><span><strong>{entry.name}</strong> {entry.defaultAddress && <small>· Default</small>} {entry.selected && <small>· Selected</small>}
            <span className="block text-sm">{[entry.address.line1,entry.address.city,entry.address.pincode].filter(Boolean).join(", ") || entry.address.label}</span></span></button>
          <div className="mt-3 flex flex-wrap gap-x-4 gap-y-2 text-sm font-medium text-[#33691e]">
            <button onClick={() => start(entry)}>Edit</button>
            {!entry.defaultAddress && <button onClick={() => run(() => prefer({id:entry.id, action:"default"}).unwrap())}>Set as default</button>}
            {deleting === entry.id ? <><button onClick={() => run(() => remove(entry.id).unwrap())}>Confirm removal</button><button onClick={() => setDeleting(null)}>Cancel</button></> : <button onClick={() => setDeleting(entry.id)}>Remove</button>}
          </div></article>;
      })}
    </>}
    {step === 1 && <>
      {isValidCoords(draft) && <p className="rounded-xl bg-green-50 p-3 text-sm text-green-900">{draft.label || draft.city || "Selected location"} · {formatCoords(draft)}</p>}
      <EntrancePicker initial={draft} confirmed={draft.entranceConfirmed} onConfirm={point => run(() => locate("pin",point))} />
      <div className="flex justify-between"><Button variant="outline" onClick={() => {setStep(0);setError("");}}>Back</Button><Button disabled={!isValidCoords(draft) || !draft.entranceConfirmed} onClick={() => setStep(2)}>Enter address details</Button></div>
    </>}
    {step === 2 && <form onSubmit={submit} className="grid min-w-0 gap-4">
      <label>Address type<select className={input} value={draft.name} onChange={ev => patch({name:ev.target.value})}>{Object.keys(types).map(t => <option key={t}>{t}</option>)}</select></label>
      <div className="grid gap-3 sm:grid-cols-2">{fields.map(([key,label,max]) => <label key={key} className="grid gap-1 text-sm font-medium">{label}
        <input className={input} required={key !== "landmark"} maxLength={max} value={draft[key] || ""} type={key === "contactPhone" ? "tel" : "text"}
          pattern={key === "pincode" ? "[1-9][0-9]{5}" : undefined}
          onChange={ev => patch(key === "pincode" ? {pincode:ev.target.value, office:"",district:"",state:""} : {[key]:ev.target.value})} /></label>)}</div>
      <PostalLookup pin={draft.pincode} office={draft.office} fieldClass={input} onSelect={([office,district,state]) => patch({office,district,state})} onResolve={patch} />
      <label>Delivery instructions (optional)<textarea className={input} maxLength={500} value={draft.note || ""} onChange={ev => patch({note:ev.target.value})} /></label>
      <label><input type="checkbox" checked={!!draft.setAsDefault} disabled={entries.some(e => e.id === draft.id && e.defaultAddress)} onChange={ev => patch({setAsDefault:ev.target.checked})} /> Set as default address</label>
      <div className="flex justify-between gap-2"><Button type="button" variant="outline" onClick={() => setStep(1)}>Back</Button><Button className="bg-[#33691e] text-white">Save and use address</Button></div>
    </form>}
    </fieldset>
    {busy && <p role="status">Working…</p>}
    {error && <p role="alert" className="text-sm text-red-600">{error}</p>}
  </DialogContent>;
}
