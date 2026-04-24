import { useEffect, useRef, useState } from "react";
import {
  APIProvider,
  Map,
  AdvancedMarker,
  useMap,
  useMapsLibrary,
} from "@vis.gl/react-google-maps";

const defaultCenter = {
  lat: 24.7136,
  lng: 46.6753,
};

function SearchBox({ onPlaceSelect }) {
  const inputRef = useRef(null);
  const map = useMap();
  const placesLibrary = useMapsLibrary("places");

  useEffect(() => {
    if (!placesLibrary || !inputRef.current) return;

    const autocomplete = new placesLibrary.Autocomplete(inputRef.current, {
      fields: ["geometry", "name", "formatted_address"],
    });

    autocomplete.addListener("place_changed", () => {
      const place = autocomplete.getPlace();

      if (!place.geometry || !place.geometry.location) {
        alert("لم يتم العثور على إحداثيات لهذا المكان");
        return;
      }

      const lat = place.geometry.location.lat();
      const lng = place.geometry.location.lng();

      const selectedPlace = {
        name: place.name,
        address: place.formatted_address,
        position: { lat, lng },
      };

      onPlaceSelect(selectedPlace);

      if (map) {
        map.panTo({ lat, lng });
        map.setZoom(15);
      }
    });
  }, [placesLibrary, map, onPlaceSelect]);

  return (
    <input
      ref={inputRef}
      className="search-input"
      type="text"
      placeholder="ابحث عن مكان..."
    />
  );
}

export default function GoogleMapView() {
  const [selectedPlace, setSelectedPlace] = useState(null);

  return (
    <APIProvider
      apiKey={import.meta.env.VITE_GOOGLE_MAPS_API_KEY}
      libraries={["places"]}
    >
      <div className="map-page">
        <SearchBox onPlaceSelect={setSelectedPlace} />

        <div className="map-container">
          <Map
            defaultCenter={defaultCenter}
            defaultZoom={12}
            mapId="DEMO_MAP_ID"
          >
            {selectedPlace && (
              <AdvancedMarker position={selectedPlace.position} />
            )}
          </Map>
        </div>

        {selectedPlace && (
          <div className="selected-place-card">
            <h2>{selectedPlace.name}</h2>
            <p>{selectedPlace.address}</p>
            <p>
              Lat: {selectedPlace.position.lat}, Lng:{" "}
              {selectedPlace.position.lng}
            </p>
          </div>
        )}
      </div>
    </APIProvider>
  );
}