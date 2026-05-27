import { useState, useEffect } from 'react';
import type { FaceShapeResult } from '../components/ResultsDashboard';

export const useScanHistory = () => {
  const [history, setHistory] = useState<FaceShapeResult[]>([]);

  // Load from localStorage on mount
  useEffect(() => {
    const stored = localStorage.getItem('face_shape_scans');
    if (stored) {
      try {
        setHistory(JSON.parse(stored));
      } catch (e) {
        console.error("Failed to parse scans from localStorage", e);
      }
    }
  }, []);

  // Save a new scan (prepends to list and caps at 20 scans for sanity check)
  const saveScan = (scan: FaceShapeResult) => {
    setHistory((prev) => {
      // Prevent duplicates by ID
      const filtered = prev.filter((item) => item.id !== scan.id);
      const updated = [scan, ...filtered].slice(0, 20); // Keep top 20
      localStorage.setItem('face_shape_scans', JSON.stringify(updated));
      return updated;
    });
  };

  // Delete a scan by ID
  const deleteScan = (id: string) => {
    setHistory((prev) => {
      const updated = prev.filter((item) => item.id !== id);
      localStorage.setItem('face_shape_scans', JSON.stringify(updated));
      return updated;
    });
  };

  return {
    history,
    saveScan,
    deleteScan,
  };
};
