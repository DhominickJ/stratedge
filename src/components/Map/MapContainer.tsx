"use client";

import { useEffect, useRef, useState, useCallback } from "react";
import maplibregl from "maplibre-gl";
import "maplibre-gl/dist/maplibre-gl.css";
import { Business } from "@/services/businessService";
import { useIsMobile } from "@/hooks/useIsMobile";

interface MapContainerProps {
  center?: [number, number];
  zoom?: number;
  businesses?: Business[];
  onLocationSelect?: (coordinates: [number, number]) => void;
  toggleTrigger?: number;
  sidebarCollapsed?: boolean;
}



export default function MapContainer({
  center = [122.5621, 10.7202],
  zoom = 12,
  sidebarCollapsed = false,
  businesses = [],
  onLocationSelect,
  toggleTrigger = 0,
}: MapContainerProps) {
  const isMobile = useIsMobile();
  const mapContainer = useRef<HTMLDivElement>(null);
  const map = useRef<maplibregl.Map | null>(null);
  const markersRef = useRef<maplibregl.Marker[]>([]);
  const [is3DMode, setIs3DMode] = useState(false);
  const [isTransitioning, setIsTransitioning] = useState(false);
  const [selectedLocation, setSelectedLocation] = useState<
    [number, number] | null
  >(null);
  const [isDraggingPin, setIsDraggingPin] = useState(false);
  const [originalPinPos, setOriginalPinPos] = useState({ x: 0, y: 0 });
  const [pinPosition, setPinPosition] = useState({ x: 0, y: 0 });
  const [showHint, setShowHint] = useState(true);

  useEffect(() => {
    const updatePinPosition = () => {
      // Position on the white circle button under settings
      const buttonRight = 44; // right-11 = 2.75rem = 44px
      const buttonTop = 64; // top-2 + first button height + space = 8 + 48 + 8 = 64px
      const buttonCenterY = buttonTop + 24; // half of button height 48px

      // Account for sidebar width on desktop
      const sidebarWidth = isMobile ? 0 : (sidebarCollapsed ? 80 : 256);
      const availableWidth = window.innerWidth - sidebarWidth;

      const buttonCenterX = availableWidth - buttonRight - 24; // from right edge of available area minus half button width
      const pos = { x: buttonCenterX, y: buttonCenterY };
      setOriginalPinPos(pos);
      if (!isDraggingPin) {
        setPinPosition(pos);
      }
    };

    updatePinPosition();

    const handleResize = () => {
      updatePinPosition();
    };

    window.addEventListener('resize', handleResize);

    return () => {
      window.removeEventListener('resize', handleResize);
    };
  }, [isDraggingPin, sidebarCollapsed, isMobile]);
  const selectedMarkerRef = useRef<maplibregl.Marker | null>(null);
  const pinButtonRef = useRef<HTMLButtonElement>(null);
  const toggleViewModeRef = useRef<(force3D?: boolean) => void>(() => {});

  const handlePinDrop = () => {
    if (!onLocationSelect || !map.current || !pinButtonRef.current) return;

    const mapContainer = map.current.getContainer();
    const rect = mapContainer.getBoundingClientRect();
    const pinRect = pinButtonRef.current.getBoundingClientRect();

    // Calculate the position relative to the map container
    const x = pinRect.left - rect.left + pinRect.width / 2;
    const y = pinRect.top - rect.top + pinRect.height / 2;

    // Convert screen coordinates to map coordinates
    const lngLat = map.current.unproject([x, y]);
    const coordinates: [number, number] = [lngLat.lng, lngLat.lat];

    // Remove existing selected markers
    if (selectedMarkerRef.current) {
      selectedMarkerRef.current.remove();
    }

    // Create new marker for selected location
    const selectedMarker = new maplibregl.Marker({
      color: "#2563eb", // Blue (primary color)
    })
      .setLngLat([lngLat.lng, lngLat.lat])
      .setPopup(
        new maplibregl.Popup().setHTML(`
          <div class="p-2">
            <h3 class="font-semibold text-blue-600">📍 Selected Location</h3>
            <p class="text-sm text-gray-600">Lat: ${lngLat.lat.toFixed(6)}</p>
            <p class="text-sm text-gray-600">Lng: ${lngLat.lng.toFixed(6)}</p>
          </div>
        `)
      )
      .addTo(map.current);

    // Ensure markers are visible
    const markerElement = selectedMarker.getElement();
    if (markerElement) {
      markerElement.style.zIndex = "9999";
      markerElement.style.filter =
        "drop-shadow(0 0 8px rgba(37, 99, 235, 0.8))";
    }

    selectedMarkerRef.current = selectedMarker;
    setSelectedLocation(coordinates);
    onLocationSelect(coordinates);
    setPinPosition(originalPinPos); // Reset pin to center
    // Automatically switch to 3D view after placing pin
    setTimeout(() => {
      toggleViewMode(true); // Force 3D mode
    }, 1000); // Wait for fly animation to complete
    setIsDraggingPin(false);
  };

  const handlePinMouseDown = (e: React.MouseEvent | React.TouchEvent) => {
    setIsDraggingPin(true);
    e.preventDefault();
    e.stopPropagation();
  };

  const handlePinMouseMove = (e: React.MouseEvent | React.TouchEvent) => {
    if (!isDraggingPin || !pinButtonRef.current) return;

    e.preventDefault();
    e.stopPropagation();

    const mapContainer = pinButtonRef.current.parentElement;
    if (!mapContainer) return;

    const rect = mapContainer.getBoundingClientRect();
    const clientX = "touches" in e ? e.touches[0].clientX : e.clientX;
    const clientY = "touches" in e ? e.touches[0].clientY : e.clientY;

    const x = clientX - rect.left;
    const y = clientY - rect.top;

    // Keep the pin within the map bounds
    const maxX = rect.width - 40; // 40px for button size
    const maxY = rect.height - 40;

    setPinPosition({
      x: Math.max(0, Math.min(x - 20, maxX)),
      y: Math.max(0, Math.min(y - 20, maxY)),
    });
  };

  const handlePinMouseUp = (e?: React.MouseEvent | React.TouchEvent) => {
    if (e) {
      e.preventDefault();
      e.stopPropagation();
    }
    if (isDraggingPin) {
      handlePinDrop();
    }
  };

  const toggleViewMode = useCallback(
    (force3D: boolean = false) => {
      if (!map.current || isTransitioning) return;

      // Check actual map state for more accurate detection
      const currentPitch = map.current.getPitch();
      const isCurrently3D = currentPitch > 10;

      // If forcing 3D and already in 3D, skip
      if (force3D && isCurrently3D) {
        console.log("Already in 3D mode, skipping toggle");
        return;
      }

      setIsTransitioning(true);
      const shouldBe3D = force3D || !is3DMode;
      setIs3DMode(shouldBe3D);

      try {
        if (shouldBe3D) {
          // Switch to 3D mode
          map.current.easeTo({
            pitch: 60,
            bearing: 0,
            duration: 1000,
          });

          // Enable terrain if available
          const terrainSource = map.current.getSource("terrain");
          if (terrainSource) {
            try {
              map.current.setTerrain({ source: "terrain", exaggeration: 1.2 });
            } catch (terrainError) {
              console.warn("Failed to enable terrain:", terrainError);
              // Continue without terrain
            }
          }

          // Reset transitioning state after animation
          setTimeout(() => {
            setIsTransitioning(false);
            console.log("Switched to 3D mode successfully");
          }, 1000);
        } else {
          // Switch to 2D mode
          map.current.easeTo({
            pitch: 0,
            bearing: 0,
            duration: 1000,
          });

          try {
            map.current.setTerrain(null);
          } catch (terrainError) {
            console.warn("Failed to disable terrain:", terrainError);
          }

          // Reset transitioning state after animation
          setTimeout(() => {
            setIsTransitioning(false);
            console.log("Switched to 2D mode successfully");
          }, 1000);
        }
      } catch (error) {
        console.error("Error during view mode toggle:", error);
        setIsTransitioning(false);
      }
    },
    [is3DMode, isTransitioning]
  );

  // Update the ref with the latest toggleViewMode function
  toggleViewModeRef.current = (force3D = false) => toggleViewMode(force3D);

  // Effect to trigger toggle when toggleTrigger changes
  useEffect(() => {
    if (toggleTrigger > 0 && toggleViewModeRef.current) {
      toggleViewModeRef.current();
    }
  }, [toggleTrigger]);



  useEffect(() => {
    if (map.current) return; // initialize map only once

    map.current = new maplibregl.Map({
      container: mapContainer.current!,
      style: "https://tiles.openfreemap.org/styles/liberty",
      center: center,
      zoom: zoom,
      pitch: 0,
      bearing: 0,
    });

    // Add navigation control
    map.current.addControl(new maplibregl.NavigationControl(), "top-right");

    // Map is ready for pin placement
    map.current.on("load", () => {
      console.log("Map loaded and ready for pin placement");
      setIs3DMode(false);
    });

    // Handle missing images
    map.current.on("styleimagemissing", (e) => {
      const id = e.id;
      // Create a dummy 1x1 pixel image
      const image = new Image();
      image.src =
        "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNkYPhfDwAChwGA60e6kgAAAABJRU5ErkJggg==";
      image.onload = () => {
        if (map.current && !map.current.hasImage(id)) {
          map.current.addImage(id, image);
        }
      };
    });

    return () => {
      if (map.current) {
        map.current.remove();
        map.current = null;
      }
    };
  }, []);

  // Update map center when center prop changes with fly animation
  useEffect(() => {
    if (map.current && map.current.isStyleLoaded()) {
      map.current.flyTo({
        center: center,
        duration: 1000,
        essential: true,
      });
    }
  }, [center]);

  // Update map zoom when zoom prop changes
  useEffect(() => {
    if (map.current && map.current.isStyleLoaded()) {
      map.current.setZoom(zoom);
    }
  }, [zoom]);

  // Hide hint after 10 seconds
  useEffect(() => {
    if (onLocationSelect) {
      const timer = setTimeout(() => {
        setShowHint(false);
      }, 10000);
      return () => clearTimeout(timer);
    }
  }, [onLocationSelect]);

  useEffect(() => {
    if (!map.current) return;

    // Clear existing markers
    markersRef.current.forEach((marker) => marker.remove());
    markersRef.current = [];

    // Add new markers
    businesses.forEach((business) => {
      const marker = new maplibregl.Marker({
        color: "#7c3aed", // Purple (primary color)
      })
        .setLngLat([business.lng, business.lat])
        .setPopup(
          new maplibregl.Popup().setHTML(`
          <div class="p-2">
            <h3 class="font-semibold">${business.name}</h3>
            <p class="text-sm text-gray-600">${business.category}</p>
            <p class="text-sm">${business.vicinity}</p>
            ${
              business.rating
                ? `<p class="text-sm">Rating: ${business.rating}</p>`
                : ""
            }
            ${
              business.isOpen !== null && business.isOpen !== undefined
                ? `<p class="text-sm">Status: ${
                    business.isOpen ? "Open" : "Closed"
                  }</p>`
                : ""
            }
          </div>
        `)
        )
        .addTo(map.current!);

      markersRef.current.push(marker);
    });
  }, [businesses]);

  return (
    <div
      className="relative w-full h-full"
      style={{ minHeight: "400px", touchAction: isDraggingPin ? "none" : "auto" }}
      onMouseMove={(e) => {
        if (isDraggingPin) {
          handlePinMouseMove(e);
        }
      }}
      onMouseUp={(e) => {
        if (isDraggingPin) {
          handlePinMouseUp(e);
        }
      }}
      onMouseLeave={(e) => {
        if (isDraggingPin) {
          handlePinMouseUp(e);
        }
      }}
      onTouchMove={(e) => {
        if (isDraggingPin) {
          handlePinMouseMove(e);
        }
      }}
      onTouchEnd={(e) => {
        if (isDraggingPin) {
          handlePinMouseUp(e);
        }
      }}
    >
      <div
        ref={mapContainer}
        className="w-full h-full rounded-lg"
        style={{ minHeight: "400px" }}
      />

      {/* Draggable Pin Button */}
      {onLocationSelect && (
        <button
          ref={pinButtonRef}
          className={`absolute z-20 w-12 h-12 rounded-full cursor-move flex items-center justify-center transition-all duration-200 ${
            isDraggingPin ? "scale-110" : "hover:scale-105"
          }`}
          style={{
            left: `${pinPosition.x}px`,
            top: `${pinPosition.y}px`,
            transform: "translate(-50%, -50%)",
            touchAction: "none",
          }}
          onMouseDown={handlePinMouseDown}
          onTouchStart={handlePinMouseDown}
          onTouchMove={handlePinMouseMove}
          onTouchEnd={handlePinMouseUp}
          title="Drag to place pin on map"
        >
          <span className="text-xl">📍</span>
        </button>
      )}

      {/* Instructions */}
      {showHint && onLocationSelect && (
        <div className="absolute top-18 left-1/2 transform -translate-x-1/2 z-10 bg-white/90 backdrop-blur-sm rounded-lg px-4 py-5 shadow-lg border border-gray-200">
          <p className="text-sm text-gray-700 font-medium">
            🎯 Drag the red pin to set your search location
          </p>
        </div>
      )}

      {/* Clear Pin Button */}
      {selectedLocation && onLocationSelect && (
        <button
          onClick={() => {
            if (selectedMarkerRef.current) {
              selectedMarkerRef.current.remove();
              selectedMarkerRef.current = null;
              setPinPosition(originalPinPos);
            }
            setSelectedLocation(null);
          }}
          className="absolute top-4 right-25 z-10 bg-red-500 hover:bg-red-600 text-white px-3 py-2 rounded-lg text-sm font-medium shadow-lg transition-all duration-200"
          title="Clear selected location"
        >
          ❌ Clear Pin
        </button>
      )}
    </div>
  );
}
