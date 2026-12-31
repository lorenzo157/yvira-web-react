import { LatLngTuple } from "leaflet";

const ARGENTINA: LatLngTuple = [-34.6989, -64.7597];

// Average of the points, to center the map on them
export const getMapCenter = (points: { latitude: any; longitude: any }[]): LatLngTuple => {
  const coords = points
    .map((point) => [parseFloat(point.latitude), parseFloat(point.longitude)])
    .filter(([lat, lng]) => !isNaN(lat) && !isNaN(lng));
  if (coords.length === 0) return ARGENTINA;

  const sum = (index: number) => coords.reduce((acc, coord) => acc + coord[index], 0);
  return [sum(0) / coords.length, sum(1) / coords.length];
};
