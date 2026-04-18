import React, { useState, useEffect } from 'react';
import { View, StyleSheet, TouchableOpacity, Text, Alert, Platform } from 'react-native';
import { usePinStore } from '../store';
import { useTranslation } from 'react-i18next';
import { MapPin, Users, Hammer } from 'lucide-react-native';
import client from '../api/client';
import { useRouter } from 'expo-router';

// Late-bind native modules to prevent web bundling errors
const MapView = Platform.OS === 'web' ? null : require('react-native-maps').default;
const Marker = Platform.OS === 'web' ? null : require('react-native-maps').Marker;
const Callout = Platform.OS === 'web' ? null : require('react-native-maps').Callout;

export default function MapScreen() {
  const { t } = useTranslation();
  const router = useRouter();
  const { mode, setMode, pins, setPins } = usePinStore();
  const [region, setRegion] = useState({
    latitude: 28.6139,
    longitude: 77.2090,
    latitudeDelta: 0.05,
    longitudeDelta: 0.05,
  });

  useEffect(() => {
    fetchPins();
  }, [region, mode]);

  const fetchPins = async () => {
    try {
      const response = await client.get('/pins/nearby', {
        params: { lat: region.latitude, lng: region.longitude, radius: 5000 },
      });
      // Filter pins locally based on mode if needed, though backend handles B2B gating
      setPins(response.data);
    } catch (error) {
      console.error('Error fetching pins:', error);
    }
  };

  const handleInterest = async (pinId: string) => {
    try {
      const response = await client.post('/deals/create', { pinId });
      router.push(`/chat/${response.data.id}`);
    } catch (error: any) {
      Alert.alert('Error', error.response?.data?.error || 'Failed to start chat');
    }
  };

  const getMarkerColor = (pin: any) => {
    if (pin.isB2B) return '#3b82f6'; // Blue for B2B
    return pin.type === 'NEED' ? '#ef4444' : '#22c55e'; // Red for Need, Green for Have
  };

  if (!process.env.EXPO_PUBLIC_GOOGLE_MAPS_API_KEY || process.env.EXPO_PUBLIC_GOOGLE_MAPS_API_KEY.includes('Placeholder')) {
    console.warn('Map rendering with placeholder key');
  }

  if (Platform.OS === 'web') {
    return (
      <View className="flex-1 bg-zinc-50 dark:bg-black p-10 items-center justify-center">
        {/* Mock Interactive Map for Web */}
        <View className="w-full max-w-4xl bg-white dark:bg-zinc-900 rounded-3xl shadow-2xl overflow-hidden border border-zinc-200 dark:border-zinc-800">
          <View className="h-96 bg-zinc-100 dark:bg-zinc-800 relative items-center justify-center">
            {/* Simulation Grid */}
            <View className="absolute inset-0 opacity-10" style={{ backgroundImage: 'radial-gradient(#000 1px, transparent 0)', backgroundSize: '40px 40px' }} />
            
            <MapPin size={64} color="#f97316" className="animate-bounce" />
            <Text className="text-xl font-black dark:text-white mt-4 uppercase tracking-[4px]">Interactive Map Sim</Text>
            <Text className="text-zinc-500 text-xs mt-2 font-bold">{pins.length} Active Radars in your radius</Text>

            {/* Custom Mock Markers */}
            <View className="absolute top-20 left-1/4 bg-orange-500 p-2 rounded-full border-4 border-white shadow-lg shadow-orange-500/50">
               <View className="w-2 h-2 bg-white rounded-full" />
            </View>
            <View className="absolute bottom-20 right-1/4 bg-green-500 p-2 rounded-full border-4 border-white shadow-lg shadow-green-500/50">
               <View className="w-2 h-2 bg-white rounded-full" />
            </View>
          </View>

          <View className="p-8 border-t border-zinc-100 dark:border-zinc-800 flex-row items-center justify-between">
            <View>
              <Text className="text-2xl font-black dark:text-white tracking-tighter">Hyper-Local Feed</Text>
              <Text className="text-zinc-500 text-sm font-medium">Switch to the Feed tab to interact with nearby pins.</Text>
            </View>
            <TouchableOpacity 
              onPress={() => router.push('/(tabs)/')}
              className="bg-orange-500 px-8 py-4 rounded-2xl shadow-xl shadow-orange-500/30"
            >
              <Text className="text-white font-black uppercase tracking-widest text-xs">Browse Feed</Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* Dual UI Toggle in Fallback */}
        <View className="mt-10 flex-row bg-white dark:bg-zinc-900 rounded-full p-1 shadow-lg border border-zinc-200 dark:border-zinc-800 w-80">
          <TouchableOpacity
            onPress={() => setMode('everyday')}
            className={`flex-1 flex-row items-center justify-center py-3 rounded-full ${mode === 'everyday' ? 'bg-orange-500' : ''}`}
          >
            <Users size={16} color={mode === 'everyday' ? 'white' : '#6b7280'} />
            <Text className={`ml-2 font-bold ${mode === 'everyday' ? 'text-white' : 'text-zinc-500'}`}>Everyday</Text>
          </TouchableOpacity>
          <TouchableOpacity
            onPress={() => setMode('contractor')}
            className={`flex-1 flex-row items-center justify-center py-3 rounded-full ${mode === 'contractor' ? 'bg-blue-600' : ''}`}
          >
            <Hammer size={16} color={mode === 'contractor' ? 'white' : '#6b7280'} />
            <Text className={`ml-2 font-bold ${mode === 'contractor' ? 'text-white' : 'text-zinc-500'}`}>Contractor</Text>
          </TouchableOpacity>
        </View>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <MapView
...
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  map: { width: '100%', height: '100%' },
});
