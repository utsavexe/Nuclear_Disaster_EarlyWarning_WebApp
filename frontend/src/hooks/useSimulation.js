// useSimulation.js
// ─────────────────────────────────────────────────────────────────
// Custom hook encapsulating simulation API calls and state.
// ─────────────────────────────────────────────────────────────────

import { useState, useEffect, useCallback, useRef } from "react";
import { API_BASE } from "../utils/constants";

export default function useSimulation() {
  const [locations, setLocations] = useState([]);
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const abortControllerRef = useRef(null);

  // Fetch seed locations on mount
  useEffect(() => {
    const fetchLocations = async () => {
      try {
        const resp = await fetch(`${API_BASE}/locations`);
        const data = await resp.json();
        if (data.status === "success") {
          setLocations(data.data);
        }
      } catch (err) {
        console.error("Failed to fetch locations:", err);
      }
    };
    fetchLocations();
  }, []);

  // Run simulation
  const runSimulation = useCallback(async (params) => {
    // Cancel any ongoing request
    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
    }

    const controller = new AbortController();
    abortControllerRef.current = controller;

    setLoading(true);
    setError(null);
    setResult(null);

    try {
      const resp = await fetch(`${API_BASE}/simulate`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(params),
        signal: controller.signal,
      });

      const data = await resp.json();

      if (resp.ok && data.status === "success") {
        setResult(data.data);
      } else {
        // Format validation errors into readable message
        const errors = data.errors || {};
        const messages = Object.entries(errors)
          .map(([field, msg]) => (field === "_general" ? msg : `${field}: ${msg}`))
          .join("; ");
        setError(messages || "Simulation failed");
      }
    } catch (err) {
      if (err.name === "AbortError") {
        // Ignore aborted requests
        return;
      }
      setError(`Network error: ${err.message}`);
    } finally {
      // Only disable loading if this is still the active request
      if (abortControllerRef.current === controller) {
        setLoading(false);
      }
    }
  }, []);

  // Cancel any pending request on hook unmount
  useEffect(() => {
    return () => {
      if (abortControllerRef.current) {
        abortControllerRef.current.abort();
      }
    };
  }, []);

  // Clear results
  const clearResult = useCallback(() => {
    setResult(null);
    setError(null);
  }, []);

  return { locations, result, loading, error, runSimulation, clearResult };
}
