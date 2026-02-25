import { useState, useEffect } from "react";
import axios from "axios";
import Swal from "sweetalert2";
import { useNavigate } from "react-router-dom";
import "leaflet/dist/leaflet.css";
import { MapContainer, TileLayer, Marker, Popup } from "react-leaflet";
import { useMap } from "react-leaflet";
import api from "../api/axios";

function RecenterMap({ lat, lng }) {
    const map = useMap();
    map.setView([lat, lng], 13); // zoom optional
    return null;
}

function Home() {
    const [geo, setGeo] = useState(null);
    const [ip, setIp] = useState("");
    const [error, setError] = useState("");
    const [history, setHistory] = useState([]);

    const token = localStorage.getItem("token");
    const [isDefaultIP, setIsDefaultIP] = useState(true);

    const navigate = useNavigate();

    // Fetch user's own IP on page load
    const fetchOwnGeo = async () => {
        setIsDefaultIP(true);
        try {
            const res = await axios.get("https://ipinfo.io/geo");
            setGeo(res.data);
        } catch (err) {
            setError("Failed to fetch your IP info.");
        }
    };

    // Fetch user search history
    const fetchHistory = async () => {
        try {
            const res = await api.get("/history", {
                headers: { Authorization: `Bearer ${token}` },
            });
            setHistory(res.data);
        } catch (err) {
            console.error(err);
        }
    };

    // Search
    const searchIP = async () => {
        setIsDefaultIP(false);
        setError("");
        if (!ip) return setError("Please enter an IP address");

        try {
            const res = await api.post(
                "/search-ip",
                { ip },
                { headers: { Authorization: `Bearer ${token}` } }
            );
            setGeo(res.data);
            fetchHistory();
            setIp("");
        } catch (err) {
            setError("Invalid IP address or unable to fetch data");
        }
    };

    // Clear search
    const clearSearch = () => {
        setIsDefaultIP(true);
        fetchOwnGeo();
        setIp("");
        setError("");
    };

    // logout user
    const logout = async () => {
        const token = localStorage.getItem("token");
        await fetch("/logout", {
            method: "POST",
            headers: {
                "Authorization": `Bearer ${token}`,
                "Accept": "application/json"
            }
        });
        localStorage.removeItem("token");
        navigate("/login");
        // Swal.fire({
        //     title: "Logged Out!",
        //     icon: "success",
        // });
    };

    useEffect(() => {
        fetchOwnGeo();
        fetchHistory();
    }, []);

    return (
        <div className="p-6 max-w-6xl mx-auto">
            <div className="flex justify-between items-center mb-6">
                <h2 className="text-2xl font-bold">IP Information & Locator</h2>
                <button onClick={logout} className="btn btn-error btn-sm">
                    Logout
                </button>
            </div>

            <div className="flex flex-col lg:flex-row gap-6">
                <div className="flex-1 space-y-6">
                    {/* search */}
                    <div className="flex flex-col sm:flex-row gap-2">
                        <input
                            type="text"
                            placeholder="Enter IP address"
                            value={ip}
                            onChange={(e) => setIp(e.target.value)}
                            className="input input-bordered w-full"
                        />
                        <button onClick={searchIP} className="btn btn-primary">
                            Search
                        </button>
                        <button onClick={clearSearch} className="btn btn-outline">
                            Clear
                        </button>
                    </div>

                    {error && (
                        <div className="alert alert-error">
                            <span>{error}</span>
                        </div>
                    )}
                    {geo && (
                        <div className="card bg-base-200 shadow-md">
                            <div className="card-body">
                                <h3 className="card-title">
                                    {isDefaultIP ? "My IP Information" : "IP Information"}
                                </h3>
                                <div className="space-y-1 text-sm">
                                    <p><span className="font-semibold">IP:</span> {geo.ip || geo.hostname || "N/A"}</p>
                                    <p><span className="font-semibold">City:</span> {geo.city || "N/A"}</p>
                                    <p><span className="font-semibold">Region:</span> {geo.region || "N/A"}</p>
                                    <p><span className="font-semibold">Country:</span> {geo.country || "N/A"}</p>
                                    <p><span className="font-semibold">Location:</span> {geo.loc || "N/A"}</p>
                                    <p><span className="font-semibold">ISP:</span> {geo.org || "N/A"}</p>
                                </div>
                            </div>
                        </div>
                    )}

                    {/* Map */}
                    {geo && geo.loc && (
                        <div className="mt-6">
                            <h3 className="text-xl font-semibold mb-2">Location Map</h3>
                            {(() => {
                                const [lat, lng] = geo.loc.split(",").map(Number);
                                return (
                                    <MapContainer
                                        center={[lat, lng]}
                                        zoom={13}
                                        scrollWheelZoom={false}
                                        style={{ height: "300px", width: "100%" }}
                                        key={geo.loc}
                                    >
                                        <TileLayer url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />
                                        <Marker position={[lat, lng]}>
                                            <Popup>
                                                IP: {geo.ip || "N/A"} <br />
                                                {geo.city}, {geo.region}, {geo.country}
                                            </Popup>
                                        </Marker>

                                        {/* Recenter map whenever geo changes */}
                                        <RecenterMap lat={lat} lng={lng} />
                                    </MapContainer>
                                );
                            })()}
                        </div>
                    )}

                </div>

                {/*history */}
                <div className="w-full lg:w-80">
                    <h3 className="text-xl font-semibold mb-2">History</h3>
                    <div className="card bg-base-100 shadow max-h-[400px] overflow-y-auto">
                        <div className="card-body p-4">
                            {history.length === 0 ? (
                                <p className="text-sm opacity-70">No data yet</p>
                            ) : (
                                <ul className="space-y-2">
                                    {history.map((item) => (
                                        <li
                                            key={item.id}
                                            className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 border-b pb-2 last:border-none"
                                        >
                                            <div className="flex flex-col text-sm">
                                                <span>
                                                    {new Date(item.created_at).toLocaleString("en-US", {
                                                        month: "short",
                                                        day: "2-digit",
                                                        year: "numeric",
                                                        hour: "numeric",
                                                        minute: "2-digit",
                                                        hour12: true,
                                                    })}
                                                </span>
                                                <span className="opacity-70 text-lg">
                                                    {item.ip} - {item.response ? JSON.parse(item.response).city || "N/A" : "N/A"}
                                                </span>
                                            </div>
                                            <button
                                                className="btn btn-xs btn-secondary"
                                                onClick={() => setGeo(JSON.parse(item.response))}
                                            >
                                                View
                                            </button>
                                        </li>
                                    ))}
                                </ul>
                            )}
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}

export default Home;