'use client';

import React, { useCallback, useState } from 'react';
import { GoogleMap, useJsApiLoader, Marker, Circle } from '@react-google-maps/api';
import { Violation } from '@/lib/data';

const containerStyle = {
    width: '100%',
    height: '100%',
    borderRadius: '0.75rem',
};

const center = {
    lat: 35.88,
    lng: 128.58,
};

interface MapProps {
    data: Violation[];
}

export default function ParkingMap({ data }: MapProps) {
    const { isLoaded } = useJsApiLoader({
        id: 'google-map-script',
        googleMapsApiKey: process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY || "",
        // Note: User must provide API key. If empty, it might show development warning or error.
    });

    const [map, setMap] = useState<google.maps.Map | null>(null);

    const onLoad = useCallback(function callback(map: google.maps.Map) {
        const bounds = new window.google.maps.LatLngBounds(center);
        // Fit bounds to first few data points if available
        if (data.length > 0) {
            data.slice(0, 10).forEach(d => {
                if (d.lat && d.lng) bounds.extend({ lat: d.lat, lng: d.lng });
            });
            map.fitBounds(bounds);
        } else {
            map.setZoom(13);
        }
        setMap(map);
    }, [data]);

    const onUnmount = useCallback(function callback(map: google.maps.Map) {
        setMap(null);
    }, []);

    if (!isLoaded) return <div className="h-full w-full bg-gray-100 animate-pulse rounded-xl flex items-center justify-center">Loading Map...</div>;

    return (
        <GoogleMap
            mapContainerStyle={containerStyle}
            center={center}
            zoom={14}
            onLoad={onLoad}
            onUnmount={onUnmount}
            options={{
                styles: [
                    {
                        featureType: "poi",
                        stylers: [{ visibility: "off" }]
                    }
                ]
            }}
        >
            {data.map((item) => (
                item.lat && item.lng ? (
                    <Circle
                        key={item.id}
                        center={{ lat: item.lat, lng: item.lng }}
                        radius={30}
                        options={{
                            strokeColor: '#FF0000',
                            strokeOpacity: 0.8,
                            strokeWeight: 2,
                            fillColor: '#FF0000',
                            fillOpacity: 0.35,
                        }}
                    />
                ) : null
            ))}
        </GoogleMap>
    );
}
