import { MapContainer, TileLayer, Marker, Circle, useMap } from "react-leaflet";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import { useState } from "react";

// Fix leaflet marker icons
delete L.Icon.Default.prototype._getIconUrl;

L.Icon.Default.mergeOptions({
  iconRetinaUrl:
    "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png",
  iconUrl:
    "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png",
  shadowUrl:
    "https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png",
});


// ---------------- PRICE MARKER ----------------

const createPriceIcon = (price, active = false) => {

  return L.divIcon({
    className: "custom-price-marker",
    html: `
      <div style="
        background:${active ? '#ea580c' : '#ffffff'};
        color:${active ? 'white' : '#111827'};
        padding:6px 10px;
        border-radius:20px;
        font-weight:600;
        font-size:12px;
        border:2px solid #ea580c;
        box-shadow:0 4px 10px rgba(0,0,0,0.15);
        transform:${active ? 'scale(1.15)' : 'scale(1)'};
        transition:all 0.2s;
      ">
        ₹${price}
      </div>
    `,
    iconSize: [40, 30],
    iconAnchor: [20, 15],
  });

};


// ---------------- WORKER ICON ----------------

const workerIcon = new L.Icon({
  iconUrl: "https://cdn-icons-png.flaticon.com/512/1946/1946429.png",
  iconSize: [26, 26],
});


// ---------------- EMPLOYER ICON ----------------

const employerIcon = new L.Icon({
  iconUrl: "https://cdn-icons-png.flaticon.com/512/684/684908.png",
  iconSize: [26, 26],
});



// ---------------- MAP CONTROLLER ----------------

const MapController = ({ position }) => {

  const map = useMap();

  if (position) {
    map.flyTo(position, 14, {
      duration: 1.2,
    });
  }

  return null;
};



// ---------------- MAIN MAP COMPONENT ----------------

const JobsMap = ({ jobs = [], onJobClick }) => {

  const [activeJobId, setActiveJobId] = useState(null);
  const [targetPosition, setTargetPosition] = useState(null);

  // Only keep jobs with coordinates
  const validJobs = jobs.filter(
    (job) => job.lat !== undefined && job.lng !== undefined
  );

  // Default center (Delhi)
  let center = [28.6139, 77.2090];

  if (validJobs.length > 0) {
    center = [validJobs[0].lat, validJobs[0].lng];
  }

  const handleMarkerClick = (job) => {

    setActiveJobId(job.id);
    setTargetPosition([job.lat, job.lng]);

    if (onJobClick) {
      onJobClick(job);
    }

  };



  // ---------------- MOCK SAFETY NETWORK ----------------

  const nearbyWorkers = [
    { id: 1, lat: center[0] + 0.008, lng: center[1] + 0.006 },
    { id: 2, lat: center[0] - 0.006, lng: center[1] + 0.004 },
    { id: 3, lat: center[0] + 0.005, lng: center[1] - 0.007 },
  ];

  const employers = [
    { id: 1, lat: center[0] + 0.012, lng: center[1] - 0.006 },
    { id: 2, lat: center[0] - 0.011, lng: center[1] - 0.008 },
  ];



  return (
    <div className="w-full h-full relative z-0">

      <MapContainer
        center={center}
        zoom={11}
        scrollWheelZoom={true}
        style={{ height: "100%", width: "100%" }}
      >

        <TileLayer
          attribution="&copy; OpenStreetMap contributors"
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />

        <MapController position={targetPosition} />



        {/* SAFETY RADIUS */}

        <Circle
          center={center}
          radius={1000}
          pathOptions={{
            color: "#16a34a",
            fillOpacity: 0.08,
          }}
        />



        {/* JOB MARKERS */}

        {validJobs.map((job) => (

          <Marker
            key={job.id}
            position={[job.lat, job.lng]}
            icon={createPriceIcon(job.pay, activeJobId === job.id)}
            eventHandlers={{
              click: () => handleMarkerClick(job),
            }}
          />

        ))}



        {/* NEARBY WORKERS */}

        {nearbyWorkers.map((worker) => (

          <Marker
            key={`worker-${worker.id}`}
            position={[worker.lat, worker.lng]}
            icon={workerIcon}
          />

        ))}



        {/* VERIFIED EMPLOYERS */}

        {employers.map((emp) => (

          <Marker
            key={`emp-${emp.id}`}
            position={[emp.lat, emp.lng]}
            icon={employerIcon}
          />

        ))}



      </MapContainer>

    </div>
  );
};

export default JobsMap;