import React, { forwardRef, useImperativeHandle, useRef } from 'react';
import { StyleSheet } from 'react-native';
import { WebView, WebViewMessageEvent } from 'react-native-webview';

export interface MapMarker {
  id: string;
  lat: number;
  lng: number;
  label: string;
  color?: string;
}

export interface LeafletMapHandle {
  /** Mueve/crea un marcador sin recargar el mapa (evita parpadeo en tracking en vivo). */
  updateMarker: (marker: MapMarker) => void;
}

interface Props {
  center: { lat: number; lng: number };
  markers?: MapMarker[];
  zoom?: number;
  onReady?: () => void;
}

// Mapa vía Leaflet + OpenStreetMap dentro de un WebView. Se eligió esto en vez de
// react-native-maps porque VAMOS ya usa OpenStreetMap como proveedor por defecto en el
// backend (ver MAP_PROVIDER) y evita el config plugin nativo que react-native-maps
// requiere en Expo — funciona igual en Expo Go sin generar un dev build.
const buildHtml = (center: { lat: number; lng: number }, zoom: number) => `
<!DOCTYPE html>
<html>
<head>
  <meta name="viewport" content="width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no" />
  <link rel="stylesheet" href="https://unpkg.com/leaflet@1.9.4/dist/leaflet.css" />
  <style>
    html, body, #map { height: 100%; margin: 0; padding: 0; }
  </style>
</head>
<body>
  <div id="map"></div>
  <script src="https://unpkg.com/leaflet@1.9.4/dist/leaflet.js"></script>
  <script>
    const map = L.map('map').setView([${center.lat}, ${center.lng}], ${zoom});
    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '&copy; OpenStreetMap contributors',
      maxZoom: 19,
    }).addTo(map);

    const markers = {};

    function upsertMarker(id, lat, lng, label, color) {
      if (markers[id]) {
        markers[id].setLatLng([lat, lng]);
      } else {
        const icon = L.divIcon({
          className: '',
          html: '<div style="background:' + (color || '#2563eb') + ';width:16px;height:16px;border-radius:8px;border:2px solid white;box-shadow:0 0 4px rgba(0,0,0,0.5)"></div>',
          iconSize: [16, 16],
        });
        markers[id] = L.marker([lat, lng], { icon }).addTo(map).bindPopup(label);
      }
    }

    window.addEventListener('message', (event) => {
      try {
        const msg = JSON.parse(event.data);
        if (msg.type === 'upsertMarker') {
          upsertMarker(msg.id, msg.lat, msg.lng, msg.label, msg.color);
        } else if (msg.type === 'fitBounds' && msg.markerIds?.length) {
          const pts = msg.markerIds.filter((id) => markers[id]).map((id) => markers[id].getLatLng());
          if (pts.length) map.fitBounds(pts, { padding: [40, 40] });
        }
      } catch (e) {}
    });
    document.addEventListener('message', (event) => window.dispatchEvent(new MessageEvent('message', { data: event.data })));

    if (window.ReactNativeWebView) window.ReactNativeWebView.postMessage(JSON.stringify({ type: 'ready' }));
  </script>
</body>
</html>
`;

export const LeafletMap = forwardRef<LeafletMapHandle, Props>(({ center, markers = [], zoom = 13, onReady }, ref) => {
  const webviewRef = useRef<WebView>(null);

  useImperativeHandle(ref, () => ({
    updateMarker: (marker: MapMarker) => {
      const payload = JSON.stringify({ type: 'upsertMarker', ...marker });
      webviewRef.current?.postMessage(payload);
    },
  }));

  const onMessage = (event: WebViewMessageEvent) => {
    try {
      const msg = JSON.parse(event.nativeEvent.data);
      if (msg.type === 'ready') {
        markers.forEach((m) => webviewRef.current?.postMessage(JSON.stringify({ type: 'upsertMarker', ...m })));
        onReady?.();
      }
    } catch {
      // mensajes no-JSON del WebView se ignoran
    }
  };

  return (
    <WebView
      ref={webviewRef}
      style={styles.webview}
      originWhitelist={['*']}
      source={{ html: buildHtml(center, zoom) }}
      onMessage={onMessage}
      javaScriptEnabled
      domStorageEnabled
    />
  );
});

const styles = StyleSheet.create({
  webview: { flex: 1 },
});
