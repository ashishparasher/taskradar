import React, { useEffect, useState } from 'react';
import { StyleSheet, View, ActivityIndicator } from 'react-native';
import MapView, { PROVIDER_GOOGLE } from 'react-native-maps';
import { useAppStore } from '../../src/store/appStore';
import { ModeToggle } from '../../src/components/ModeToggle';
import { PinMarker } from '../../src/components/PinMarker';
import api from '../../src/services/api';
import { useRouter } from 'expo-router';

export default function MapScreen() {
  const { userLocation, mode } = useAppStore();
  const [pins, setPins] = useState([]);
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  const fetchPins = async () => {
    if (!userLocation) return;
    setLoading(true);
    try {
      const { data } = await api.get('/pins/nearby', {
        params: {
          lat: userLocation.latitude,
          lng: userLocation.longitude,
          mode,
          radius: 10,
        },
      });
      setPins(data.pins);
    } catch (e) {
      console.error('Fetch pins error', e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPins();
    const interval = setInterval(fetchPins, 30000); // refresh every 30s
    return () => clearInterval(interval);
  }, [userLocation, mode]);

  if (!userLocation) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color="#e94560" />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <MapView
        provider={PROVIDER_GOOGLE}
        style={styles.map}
        initialRegion={{
          latitude: userLocation.latitude,
          longitude: userLocation.longitude,
          latitudeDelta: 0.05,
          longitudeDelta: 0.05,
        }}
        customMapStyle={darkMapStyle}
      >
        {pins.map((pin: any) => (
          <PinMarker key={pin.id} pin={pin} onPress={() => router.push(`/pin/${pin.id}`)} />
        ))}
      </MapView>

      <View style={styles.overlay}>
        <ModeToggle />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  map: { flex: 1 },
  overlay: {
    position: 'absolute',
    top: 10,
    left: 0,
    right: 0,
    alignItems: 'center',
  },
  center: {
    flex: 1,
    backgroundColor: '#1a1a2e',
    justifyContent: 'center',
    alignItems: 'center',
  },
});

const darkMapStyle = [
  { elementType: 'geometry', stylers: [{ color: '#242f3e' }] },
  { elementType: 'labels.text.fill', stylers: [{ color: '#746855' }] },
  { elementType: 'labels.text.stroke', stylers: [{ color: '#242f3e' }] },
  {
    featureType: 'administrative.locality',
    elementType: 'labels.text.fill',
    stylers: [{ color: '#d59563' }],
  },
  { featureType: 'poi', elementType: 'labels.text.fill', stylers: [{ color: '#d59563' }] },
  { featureType: 'road', elementType: 'geometry', stylers: [{ color: '#38414e' }] },
  { featureType: 'road', elementType: 'geometry.stroke', stylers: [{ color: '#212a37' }] },
  { featureType: 'road', elementType: 'labels.text.fill', stylers: [{ color: '#9ca5b3' }] },
  { featureType: 'water', elementType: 'geometry', stylers: [{ color: '#17263c' }] },
];
