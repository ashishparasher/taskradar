import React, { useState, useEffect } from 'react';
import { View, TouchableOpacity, Text, ScrollView, Platform } from 'react-native';
import { usePinStore } from '../store';
import { useTranslation } from 'react-i18next';
import { MapPin, Users, Hammer, Radar, Navigation } from 'lucide-react-native';
import client from '../api/client';
import { useRouter } from 'expo-router';

export default function MapScreen() {
  const { t } = useTranslation();
  const router = useRouter();
  const { mode, setMode, pins, setPins } = usePinStore();
  
  useEffect(() => {
    const fetchPins = async () => {
      try {
        const response = await client.get('/pins/nearby', {
          params: { lat: 28.6139, lng: 77.2090, radius: 5000 },
        });
        setPins(response.data);
      } catch (e) {
        console.error('Fetch pins error:', e);
      }
    };
    fetchPins();
  }, []);

  return (
    <View className="flex-1 bg-zinc-50 dark:bg-black items-center justify-center p-6">
      <View className="w-full max-w-4xl bg-white dark:bg-zinc-900 rounded-[40px] shadow-2xl overflow-hidden border border-zinc-100 dark:border-zinc-800">
        <View className="h-[500px] bg-zinc-100 dark:bg-zinc-950 relative items-center justify-center overflow-hidden">
          {/* Animated Radar Background */}
          <View className="absolute inset-0 items-center justify-center opacity-20">
             <View className="w-[600px] h-[600px] rounded-full border border-orange-500 animate-ping absolute" />
             <View className="w-[400px] h-[400px] rounded-full border border-orange-500 opacity-50 absolute" />
             <View className="w-[200px] h-[200px] rounded-full border border-orange-500 opacity-25 absolute" />
          </View>

          <View className="items-center z-10">
            <View className={`p-6 rounded-full bg-orange-500 shadow-2xl shadow-orange-500/50`}>
              <Radar size={64} color="white" />
            </View>
            <Text className="text-4xl font-black dark:text-white mt-8 tracking-tighter text-center px-10">
              {pins.length} Radars Found Nearby
            </Text>
            <Text className="text-zinc-500 font-bold uppercase tracking-[4px] text-xs mt-4">
               Real-time Manpower Sync Active
            </Text>
          </View>

          {/* Simulated Markers */}
          <View className="absolute top-20 left-1/3 bg-orange-600 p-3 rounded-2xl shadow-xl shadow-orange-500/30">
             <MapPin size={24} color="white" />
          </View>
          <View className="absolute bottom-32 right-1/4 bg-green-600 p-3 rounded-2xl shadow-xl shadow-green-500/30">
             <MapPin size={24} color="white" />
          </View>
        </View>

        <View className="p-10 border-t border-zinc-100 dark:border-zinc-800 flex-row items-center justify-between">
          <View className="flex-1 pr-10">
            <Text className="text-2xl font-black dark:text-white mb-2 leading-tight">Hyper-Local Map View</Text>
            <Text className="text-zinc-500 font-medium">
              The full Google Maps experience is optimized for native iOS/Android. Browse the Feed to view item details on web.
            </Text>
          </View>
          <TouchableOpacity 
            onPress={() => router.push('/(tabs)')}
            className="bg-zinc-950 dark:bg-white px-10 py-5 rounded-2xl shadow-2xl flex-row items-center"
          >
            <Navigation size={20} color={'#f97316'} />
            <Text className="text-white dark:text-black font-black uppercase tracking-widest text-sm ml-3">Switch to Feed</Text>
          </TouchableOpacity>
        </View>
      </View>

      {/* Mode Toggle */}
      <View className="absolute top-12 left-6 right-6 flex-row gap-4 justify-center">
        <TouchableOpacity
          onPress={() => setMode('everyday')}
          className={`px-8 py-4 rounded-full flex-row items-center shadow-lg ${mode === 'everyday' ? 'bg-orange-500' : 'bg-white dark:bg-zinc-900 border border-zinc-100 dark:border-zinc-800'}`}
        >
          <Users size={18} color={mode === 'everyday' ? 'white' : '#6b7280'} />
          <Text className={`ml-3 font-black uppercase text-xs tracking-widest ${mode === 'everyday' ? 'text-white' : 'text-zinc-500'}`}>Everyday</Text>
        </TouchableOpacity>
        <TouchableOpacity
          onPress={() => setMode('contractor')}
          className={`px-8 py-4 rounded-full flex-row items-center shadow-lg ${mode === 'contractor' ? 'bg-blue-600' : 'bg-white dark:bg-zinc-900 border border-zinc-100 dark:border-zinc-800'}`}
        >
          <Hammer size={18} color={mode === 'contractor' ? 'white' : '#6b7280'} />
          <Text className={`ml-3 font-black uppercase text-xs tracking-widest ${mode === 'contractor' ? 'text-white' : 'text-zinc-500'}`}>Contractor</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}
