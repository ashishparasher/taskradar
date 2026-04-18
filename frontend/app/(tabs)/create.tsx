import React, { useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, ScrollView, Alert } from 'react-native';
import { CATEGORIES } from '../../src/constants/categories';
import { useTranslation } from 'react-i18next';
import { usePinStore } from '../../src/store';
import { Shield, AlertTriangle } from 'lucide-react-native';
import client from '../../src/api/client';
import { useRouter } from 'expo-router';

export default function CreatePinScreen() {
  const { t } = useTranslation();
  const router = useRouter();
  const { mode } = usePinStore();
  const [type, setType] = useState<'NEED' | 'HAVE'>('NEED');
  const [category, setCategory] = useState(CATEGORIES[0].id);
  const [description, setDescription] = useState('');
  const [price, setPrice] = useState('');
  const [radius, setRadius] = useState(1);

  const handleDropPin = async () => {
    try {
      // For demo, using static coords if location not available
      const lat = 28.6139;
      const lng = 77.2090;

      await client.post('/pins/create', {
        type,
        category,
        lat,
        lng,
        radiusKm: radius,
        priceRange: price,
        description,
      });

      Alert.alert('Success', 'Pin dropped on the map!');
      router.replace('/(tabs)/map');
    } catch (error: any) {
      console.error('Error creating pin:', error);
      Alert.alert('Error', error.response?.data?.error || 'Failed to drop pin');
    }
  };

  return (
    <ScrollView className="flex-1 bg-white dark:bg-black p-4">
      <Text className="text-2xl font-bold dark:text-white mb-6">{t('create')}</Text>

      <View className="flex-row mb-6 bg-zinc-100 dark:bg-zinc-900 rounded-xl p-1">
        <TouchableOpacity
          onPress={() => setType('NEED')}
          className={`flex-1 py-3 rounded-lg ${type === 'NEED' ? 'bg-orange-500' : ''}`}
        >
          <Text className={`text-center font-bold ${type === 'NEED' ? 'text-white' : 'text-gray-500'}`}>{t('need')}</Text>
        </TouchableOpacity>
        <TouchableOpacity
          onPress={() => setType('HAVE')}
          className={`flex-1 py-3 rounded-lg ${type === 'HAVE' ? 'bg-green-600' : ''}`}
        >
          <Text className={`text-center font-bold ${type === 'HAVE' ? 'text-white' : 'text-gray-500'}`}>{t('have')}</Text>
        </TouchableOpacity>
      </View>

      <Text className="font-bold dark:text-white mb-2">Select Category</Text>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} className="mb-6">
        {CATEGORIES.map((cat) => (
          <TouchableOpacity
            key={cat.id}
            onPress={() => setCategory(cat.id)}
            className={`mr-2 px-4 py-2 rounded-full border ${category === cat.id ? 'bg-zinc-800 border-zinc-800' : 'border-zinc-200'}`}
          >
            <Text className={category === cat.id ? 'text-white' : 'text-zinc-600'}>{cat.name}</Text>
          </TouchableOpacity>
        ))}
      </ScrollView>

      <TextInput
        placeholder="What do you need/have? (e.g. Broken pipe in kitchen)"
        placeholderTextColor="gray"
        value={description}
        onChangeText={setDescription}
        className="bg-zinc-100 dark:bg-zinc-900 dark:text-white p-4 rounded-xl mb-4 h-32 text-top"
        multiline
      />

      <TextInput
        placeholder="Price/Budget (optional)"
        placeholderTextColor="gray"
        value={price}
        onChangeText={setPrice}
        className="bg-zinc-100 dark:bg-zinc-900 dark:text-white p-4 rounded-xl mb-6"
      />

      <View className="bg-orange-50 dark:bg-orange-900/20 p-4 rounded-xl flex-row items-center mb-6">
        <Shield size={24} color="#f97316" />
        <View className="ml-3 flex-1">
          <Text className="text-orange-800 dark:text-orange-200 font-bold">{t('safety_notice')}</Text>
        </View>
      </View>

      <TouchableOpacity
        onPress={handleDropPin}
        className="bg-zinc-900 dark:bg-white py-4 rounded-xl mb-10"
      >
        <Text className="text-center font-bold text-lg dark:text-black text-white">{t('drop_pin')}</Text>
      </TouchableOpacity>
    </ScrollView>
  );
}
