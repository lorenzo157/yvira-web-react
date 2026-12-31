import { FC, useEffect } from "react";
import { useMap } from "react-leaflet";
import { Tree } from "../../types/Tree";

interface Props {
  selectedTree?: Tree;
}

const ChangeView: FC<Props> = ({ selectedTree }) => {
  const map = useMap();

  useEffect(() => {
    if (!selectedTree) return;

    const lat = selectedTree.latitude;
    const lng = selectedTree.longitude;

    if (lat === undefined || lng === undefined || isNaN(lat) || isNaN(lng)) return;

    map.setView([lat, lng], 18);
  }, [selectedTree, map]);

  return null;
};

export default ChangeView;
