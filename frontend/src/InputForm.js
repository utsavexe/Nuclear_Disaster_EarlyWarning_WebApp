import React, { useState } from 'react';

export default function InputForm({ runSimulation }){
  const [params, setParams] = useState({wind_speed:5, wind_direction:0, emission_rate:1000, stability:'D', release_height:10});
  return (<div>
    <h3>Simulation Input</h3>
    <label>Wind Speed:</label><br/>
    <input type='number' value={params.wind_speed} onChange={e=>setParams({...params, wind_speed:parseFloat(e.target.value)})} /><br/>
    <label>Wind Direction (deg):</label><br/>
    <input type='number' value={params.wind_direction} onChange={e=>setParams({...params, wind_direction:parseFloat(e.target.value)})} /><br/>
    <label>Emission Rate:</label><br/>
    <input type='number' value={params.emission_rate} onChange={e=>setParams({...params, emission_rate:parseFloat(e.target.value)})} /><br/>
    <label>Release Height (m):</label><br/>
    <input type='number' value={params.release_height} onChange={e=>setParams({...params, release_height:parseFloat(e.target.value)})} /><br/>
    <button onClick={()=>runSimulation(params)}>Run Simulation</button>
  </div>);
}
