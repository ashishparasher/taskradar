import { useState, useEffect } from 'react';
import * as Location from 'expo-location';
import { useAppStore } from '../store/appStore';

export const useLocation = () => {
  const [error, setError] = useState<string | null>(null);
  const [granted, setGranted] = useState(false);
  const setUserLocation = useAppStore((state) => state.setUserLocation);

  useEffect(() => {
    let watcher: Location.LocationSubscription | null = null;

    const startWatching = async () => {
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== 'granted') {
        setError('Permission to access location was denied');
        return;
      }
      setGranted(true);

      const loc = await Location.getCurrentPositionAsync({});
      setUserLocation({
        latitude: loc.coords.latitude,
        longitude: loc.coords.longitude,
      });

      watcher = await Location.watchPositionAsync(
        {
          accuracy: Location.Accuracy.Balanced,
          timeInterval: 10000,
          distanceInterval: 50,
        },
        (loc) => {
          setUserLocation({
            latitude: loc.coords.latitude,
            longitude: loc.coords.longitude,
          });
        },
      );
    };

    startWatching();

    return () => {
      if (watcher) watcher.remove();
    };
  }, []);

  return { error, granted };
};
