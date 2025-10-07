'use client';

import React, { useEffect, useState, useRef } from 'react';
import dynamic from 'next/dynamic';

// Import dynamique pour éviter les erreurs SSR
const MapContainer = dynamic(() => import('react-leaflet').then(mod => mod.MapContainer), { ssr: false });
const TileLayer = dynamic(() => import('react-leaflet').then(mod => mod.TileLayer), { ssr: false });
const Marker = dynamic(() => import('react-leaflet').then(mod => mod.Marker), { ssr: false });
const Popup = dynamic(() => import('react-leaflet').then(mod => mod.Popup), { ssr: false });
const Circle = dynamic(() => import('react-leaflet').then(mod => mod.Circle), { ssr: false });

interface SafeMapProps {
  children: React.ReactNode;
  center: [number, number];
  zoom: number;
  className?: string;
}

// Variable globale pour éviter les conflits
let mapInstanceCount = 0;

const SafeMap: React.FC<SafeMapProps> = ({ children, center, zoom, className = "h-96" }) => {
  const [isClient, setIsClient] = useState(false);
  const [mapKey, setMapKey] = useState(0);
  const mapRef = useRef<HTMLDivElement>(null);
  const currentMapId = useRef<string>('');

  useEffect(() => {
    // Attendre que le composant soit monté côté client
    const timer = setTimeout(() => {
      setIsClient(true);
      currentMapId.current = `map-${++mapInstanceCount}-${Date.now()}`;
      setMapKey(prev => prev + 1);
    }, 100);

    return () => {
      clearTimeout(timer);
      // Nettoyer la carte lors du démontage
      if (mapRef.current) {
        mapRef.current.innerHTML = '';
      }
    };
  }, []);

  if (!isClient) {
    return (
      <div className={`${className} flex items-center justify-center bg-gray-100 dark:bg-gray-800 rounded-lg`}>
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-600 dark:text-gray-400">Chargement de la carte...</p>
        </div>
      </div>
    );
  }

  return (
    <div 
      ref={mapRef} 
      id={currentMapId.current}
      className={className}
      key={mapKey}
    >
      <MapContainer
        center={center}
        zoom={zoom}
        style={{ height: '100%', width: '100%' }}
        key={`map-container-${mapKey}`}
      >
        <TileLayer
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
        />
        {children}
      </MapContainer>
    </div>
  );
};

export default SafeMap;
