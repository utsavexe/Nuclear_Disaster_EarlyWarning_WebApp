import React, { useState } from "react";
import MapView from "./MapView";

export default function App() {
  const [data, setData] = useState(null);
  const [form, setForm] = useState({
    wind_speed: 5,
    wind_direction: 0,
    emission_rate: 1000,
    release_height: 10
  });

  const handleChange = (e) => {
    setForm({...form, [e.target.name]: e.target.value});
  }

  const runSim = async () => {
    try {
      const resp = await fetch("/simulate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form)
      });
      const j = await resp.json();
      if (j.status === "success") {
        setData(j.data);
      } else {
        alert("Error: " + (j.message || "unknown"));
      }
    } catch (err) {
      alert("Network error: " + err.message);
    }
  }

  return (
    <div style={{ display: "flex" }}>
      <div style={{ width: 300, padding: 20 }}>
        <h3>Simulation Input</h3>
        <div>
          <label>Wind Speed:</label><br/>
          <input name="wind_speed" value={form.wind_speed} onChange={handleChange}/>
        </div>
        <div>
          <label>Wind Direction (deg):</label><br/>
          <input name="wind_direction" value={form.wind_direction} onChange={handleChange}/>
        </div>
        <div>
          <label>Emission Rate:</label><br/>
          <input name="emission_rate" value={form.emission_rate} onChange={handleChange}/>
        </div>
        <div>
          <label>Release Height (m):</label><br/>
          <input name="release_height" value={form.release_height} onChange={handleChange}/>
        </div>
        <button onClick={runSim} style={{marginTop:10}}>Run Simulation</button>
      </div>

      <div style={{ flex: 1 }}>
        <MapView data={data}/>
      </div>
    </div>
  );
}
