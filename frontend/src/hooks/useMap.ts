import { useEffect, useState, useRef } from 'react';

export const useMap = () => {
  const [isMapReady, setIsMapReady] = useState(false);
  const mapRef = useRef<HTMLDivElement>(null);
  const isInitialized = useRef(false);

  useEffect(() => {
    // Délai pour s'assurer que le DOM est prêt
    const timer = setTimeout(() => {
      if (!isInitialized.current) {
        setIsMapReady(true);
        isInitialized.current = true;
      }
    }, 200);

    return () => {
      clearTimeout(timer);
      // Reset pour permettre la réinitialisation
      isInitialized.current = false;
      setIsMapReady(false);
    };
  }, []);

  return { isMapReady, mapRef };
};
