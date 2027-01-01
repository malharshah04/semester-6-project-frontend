import L from "leaflet";
import "leaflet/dist/leaflet.css";
import { useEffect, useMemo } from "react";
import { Circle, MapContainer, Marker, Popup, TileLayer, useMap } from "react-leaflet";

const pin = (letters, tone) => L.divIcon({ className: "", iconSize: [40, 48], iconAnchor: [20, 48], popupAnchor: [0, -46], html: `<span class="pin ${tone}"><b></b></span>` });

function Frame({ points, chosen }) {
  const map = useMap();
  const key = points.map((point) => point.id).join();
  useEffect(() => {
    if (points.length > 1) map.fitBounds(points.map((point) => [point.place.lat, point.place.lng]), { padding: [60, 60], maxZoom: 14 });
    else if (points.length) map.setView([points[0].place.lat, points[0].place.lng], 13);
  }, [key, map]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => { if (chosen) map.flyTo([chosen.place.lat, chosen.place.lng], 14, { duration: 0.8 }); }, [chosen, map]);
  return null;
}

/** A map of people. Each point has an id, a name and a place. */
export default function Atlas({ points, me, km, chosen, children }) {
  const pins = useMemo(() => new Map(points.map((point) => {
    const icon = pin("", point.tone || "learn");
    const letters = document.createElement("i");
    letters.textContent = point.name.split(/\s+/).slice(0, 2).map((part) => part[0]).join("").toUpperCase();
    icon.options.html = icon.options.html.replace("<b></b>", `<b>${letters.innerHTML}</b>`);
    return [point.id, icon];
  })), [points]);
  const all = me ? [...points, { id: "me", name: "You", place: me }] : points;
  return (
    <MapContainer className="atlas" center={[me?.lat ?? 19.076, me?.lng ?? 72.8777]} zoom={12} scrollWheelZoom>
      <TileLayer url="https://tile.openstreetmap.org/{z}/{x}/{y}.png" attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors' />
      <Frame points={all} chosen={chosen} />
      {me && km > 0 && <Circle center={[me.lat, me.lng]} radius={km * 1000} pathOptions={{ color: "#5a35e8", weight: 2, fillOpacity: 0.07 }} />}
      {me && <Marker position={[me.lat, me.lng]} icon={pin("", "teach")} title="You" alt="You" />}
      {points.map((point) => <Marker key={point.id} position={[point.place.lat, point.place.lng]} icon={pins.get(point.id)} title={point.name} alt={point.name}><Popup>{children(point)}</Popup></Marker>)}
    </MapContainer>
  );
}
