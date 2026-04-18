import React, { useState, useEffect } from 'react';
import { View, Text, FlatList, RefreshControl, TouchableOpacity, TextInput, Image } from 'react-native';
import { usePinStore, useAuthStore } from '../store';
import { useTranslation } from 'react-i18next';
import { Filter, MapPin, Search, Zap, Crown, SlidersHorizontal } from 'lucide-react-native';
import client from '../api/client';
import { useRouter } from 'expo-router';

export default function HomeScreen() {
  const { t } = useTranslation();
  const router = useRouter();
  const { pins, setPins, mode } = usePinStore();
  const { user } = useAuthStore();
  const [refreshing, setRefreshing] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  const fetchPins = async () => {
    try {
      const response = await client.get('/pins/nearby', {
        params: { 
          lat: 28.6139, 
          lng: 77.2090, 
          radius: 10000,
          userId: user?.id 
        },
      });
      setPins(response.data);
    } catch (e) {
      console.error('Fetch pins error:', e);
    }
  };

  useEffect(() => {
    fetchPins();
  }, [user]);

  const onRefresh = React.useCallback(async () => {
    setRefreshing(true);
    await fetchPins();
    setRefreshing(false);
  }, []);

  const filteredPins = pins.filter((pin) => {
    const matchesSearch = pin.category.toLowerCase().includes(searchQuery.toLowerCase()) || 
                         (pin.description?.toLowerCase().includes(searchQuery.toLowerCase()));
    return matchesSearch;
  });

  const renderItem = ({ item }: { item: any }) => {
    const isMyPin = item.userId === user?.id;
    const isNeed = item.type === 'NEED';
    
    return (
      <TouchableOpacity 
        onPress={() => router.push({ pathname: '/chat/[id]', params: { id: item.id } })}
        className="bg-white dark:bg-zinc-900 mx-4 my-2 p-5 rounded-3xl shadow-sm border border-zinc-100 dark:border-zinc-800"
      >
        <View className="flex-row justify-between items-start mb-3">
          <View className="flex-row items-center">
            <View className={`px-3 py-1.5 rounded-full ${isNeed ? 'bg-red-50 dark:bg-red-900/20' : 'bg-green-50 dark:bg-green-900/20'}`}>
              <Text className={`${isNeed ? 'text-red-600' : 'text-green-600'} font-bold uppercase text-[10px] tracking-widest`}>
                {isNeed ? 'I Need' : 'I Have'} • {item.category}
              </Text>
            </View>
            {item.isB2B && (
              <View className="ml-2 bg-blue-50 dark:bg-blue-900/20 px-2.5 py-1 rounded-full border border-blue-100 dark:border-blue-800">
                <Text className="text-blue-600 font-bold text-[8px]">B2B HUB</Text>
              </View>
            )}
          </View>
          <Text className="text-zinc-900 dark:text-white font-extrabold text-lg">{item.priceRange || '₹ Negotiable'}</Text>
        </View>

        <Text className="text-xl font-bold dark:text-white mb-2 leading-7" numberOfLines={2}>
          {item.description || 'Quick assistance needed for local task'}
        </Text>

        <View className="flex-row justify-between items-center mt-4">
          <View className="flex-row items-center">
            <View className="w-8 h-8 rounded-full bg-zinc-100 dark:bg-zinc-800 items-center justify-center">
              <MapPin size={14} color="#f97316" />
            </View>
            <Text className="text-zinc-500 dark:text-zinc-400 text-xs ml-2 font-medium">Within {item.radiusKm} km</Text>
          </View>

          {isMyPin ? (
            <TouchableOpacity 
              onPress={() => router.push('/subscriptions')}
              className="bg-orange-500 px-4 py-2 rounded-xl flex-row items-center shadow-lg shadow-orange-500/20"
            >
              <Zap size={14} color="white" fill="white" />
              <Text className="text-white font-bold text-xs ml-2">Bump Up</Text>
            </TouchableOpacity>
          ) : (
            <Text className="text-zinc-400 text-xs italic">Listed {new Date(item.createdAt).toLocaleDateString()}</Text>
          )}
        </View>
      </TouchableOpacity>
    );
  };

  return (
    <View className="flex-1 bg-zinc-50 dark:bg-black">
      {/* Premium Header */}
      <View className="pt-14 pb-4 px-4 bg-white dark:bg-zinc-950 border-b border-zinc-100 dark:border-zinc-900">
        <View className="flex-row items-center justify-between mb-6">
          <View>
            <Text className="text-gray-500 text-xs font-bold uppercase tracking-widest mb-1">Live in Delhi</Text>
            <Text className="text-3xl font-black dark:text-white tracking-tighter">TaskRadar</Text>
          </View>
          <TouchableOpacity 
            onPress={() => router.push('/subscriptions')}
            className="p-1 rounded-full border-2 border-orange-500/20"
          >
            <View className="bg-zinc-950 dark:bg-white px-5 py-2.5 rounded-full flex-row items-center shadow-2xl">
              <Crown size={16} color="#f97316" fill="#f97316" />
              <Text className="ml-2 font-black text-white dark:text-black text-xs uppercase letter-spacing-1">Join Hub</Text>
            </View>
          </TouchableOpacity>
        </View>

        <View className="flex-row items-center gap-3">
          <View className="flex-1 flex-row items-center bg-zinc-100 dark:bg-zinc-900 rounded-2xl px-4 py-3 border border-zinc-200/50 dark:border-zinc-800">
            <Search size={20} color="#94a3b8" />
            <TextInput
              placeholder="Plumbing, Mechanics, Tools..."
              placeholderTextColor="#94a3b8"
              className="flex-1 ml-3 dark:text-white font-medium"
              value={searchQuery}
              onChangeText={setSearchQuery}
            />
          </View>
          <TouchableOpacity className="bg-orange-500 p-3.5 rounded-2xl shadow-lg shadow-orange-500/30">
            <SlidersHorizontal size={20} color="white" />
          </TouchableOpacity>
        </View>
      </View>

      <FlatList
        data={filteredPins}
        renderItem={renderItem}
        keyExtractor={(item) => item.id}
        contentContainerStyle={{ paddingVertical: 12 }}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor="#f97316" />}
        ListEmptyComponent={
          <View className="flex-1 items-center justify-center mt-32 px-10">
            <View className="w-20 h-20 bg-zinc-100 dark:bg-zinc-900 rounded-full items-center justify-center mb-6">
              <Search size={32} color="#f97316" />
            </View>
            <Text className="text-xl font-bold dark:text-white text-center mb-2">No active radars here</Text>
            <Text className="text-gray-500 text-center leading-5 uppercase text-[10px] tracking-widest font-bold">
              Be the first to drop a pin in your area
            </Text>
          </View>
        }
      />
    </View>
  );
}
