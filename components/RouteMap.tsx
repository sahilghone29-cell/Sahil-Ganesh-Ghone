import React from 'react';
import type { Stop, TrainStatus, Train } from '../types';
import { TrainOnMapIcon } from './icons/TrainOnMapIcon';

interface RouteMapProps {
    stops: Stop[];
    status: TrainStatus | null;
    train: Train;
}

export const RouteMap: React.FC<RouteMapProps> = ({ stops, status, train }) => {
    if (!stops || stops.length < 2) {
        return <div className="h-64 flex items-center justify-center text-slate-500">Route map not available.</div>;
    }

    // 1. Calculate bounding box
    const lats = stops.map(s => s.lat);
    const lngs = stops.map(s => s.lng);
    const minLat = Math.min(...lats);
    const maxLat = Math.max(...lats);
    const minLng = Math.min(...lngs);
    const maxLng = Math.max(...lngs);

    // 2. Add padding and define viewbox
    const padding = 0.1 * Math.max(maxLat - minLat, maxLng - minLng) + 0.1;
    const viewboxMinX = minLng - padding;
    const viewboxMinY = minLat - padding;
    const viewboxWidth = (maxLng - minLng) + 2 * padding;
    const viewboxHeight = (maxLat - minLat) + 2 * padding;

    // 3. Coordinate conversion function
    const coordsToSVG = (lat: number, lng: number) => {
        const x = ((lng - viewboxMinX) / viewboxWidth) * 100;
        // Invert Y-axis for SVG
        const y = 100 - (((lat - viewboxMinY) / viewboxHeight) * 100);
        return { x, y };
    };

    // 4. Find current station index
    const currentStationIndex = status ? stops.findIndex(s => s.stationName === status.currentStation) : -1;

    const completedRoutePoints = stops
        .slice(0, currentStationIndex + 1)
        .map(s => coordsToSVG(s.lat, s.lng))
        .map(p => `${p.x},${p.y}`)
        .join(' ');
        
    const upcomingRoutePoints = stops
        .slice(currentStationIndex)
        .map(s => coordsToSVG(s.lat, s.lng))
        .map(p => `${p.x},${p.y}`)
        .join(' ');

    const trainPosition = status && status.currentLat && status.currentLng
        ? coordsToSVG(status.currentLat, status.currentLng)
        : null;


    return (
        <svg
            viewBox={`0 0 100 100`}
            preserveAspectRatio="xMidYMid meet"
            className="w-full h-64 bg-white"
        >
            {/* Upcoming Route */}
            <polyline
                points={upcomingRoutePoints}
                fill="none"
                stroke="#4f46e5" /* blue-600 */
                strokeWidth="0.8"
                strokeDasharray="1.5 1"
            />
            {/* Completed Route */}
            <polyline
                points={completedRoutePoints}
                fill="none"
                stroke="#94a3b8" /* slate-400 */
                strokeWidth="0.8"
            />
            
             {/* Train Position */}
            {trainPosition && (
                 <TrainOnMapIcon
                    x={trainPosition.x - 1.5} // Center the icon
                    y={trainPosition.y - 1.5}
                    width="3"
                    height="3"
                    className="text-slate-800 animate-pulse"
                />
            )}
            
            {/* Stations */}
            {stops.map((stop, index) => {
                const { x, y } = coordsToSVG(stop.lat, stop.lng);
                const isCompleted = index <= currentStationIndex;
                const isFirstOrLast = index === 0 || index === stops.length - 1;

                return (
                    <g key={stop.stationName}>
                        <circle
                            cx={x}
                            cy={y}
                            r={isFirstOrLast ? "1.2" : "0.8"}
                            fill={isCompleted ? '#94a3b8' : '#e0e7ff' /* indigo-100 */}
                            stroke={isCompleted ? '#475569' : '#3730a3' /* indigo-800 */}
                            strokeWidth="0.3"
                        >
                          <title>{stop.stationName} ({stop.stationCode})</title>
                        </circle>
                    </g>
                );
            })}
        </svg>
    );
};