import React, { useState, useEffect } from 'react';
import {
  View,
  FlatList,
  StyleSheet,
  RefreshControl,
  Text,
  ScrollView,
  TouchableOpacity,
} from 'react-native';
import { PinCard } from '../../src/components/PinCard';
import { ModeToggle } from '../../src/components/ModeToggle';
import { useAppStore } from '../../src/store/appStore';
import api from '../../src/services/api';
import { useRouter } from 'expo-router';
import { PinCategory } from '../../src/types';

export default function FeedScreen() {
  const { userLocation, mode } = useAppStore();
  const [pins, setPins] = useState([]);
  const [refreshing, setRefreshing] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
  const router = useRouter();

  const fetchPins = async () => {
    if (!userLocation) return;
    try {
      const { data } = await api.get('/pins/nearby', {
        params: {
          lat: userLocation.latitude,
          lng: userLocation.longitude,
          mode,
          category: selectedCategory,
          radius: 20,
        },
      });
      setPins(data.pins);
    } catch (e) {
      console.error('Fetch feed error', e);
    }
  };

  useEffect(() => {
    fetchPins();
  }, [userLocation, mode, selectedCategory]);

  const onRefresh = async () => {
    setRefreshing(true);
    await fetchPins();
    setRefreshing(false);
  };

  const handleChat = async (pinId: string) => {
    try {
      const { data } = await api.post('/chats', { pinId });
      router.push(`/chat/${data.id}`);
    } catch (e) {
      console.error('Init chat error', e);
    }
  };

  const categories = Object.values(PinCategory);

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <ModeToggle />
        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.categories}>
          <TouchableOpacity
            style={[styles.chip, !selectedCategory && styles.activeChip]}
            onPress={() => setSelectedCategory(null)}
          >
            <Text style={[styles.chipText, !selectedCategory && styles.activeChipText]}>All</Text>
          </TouchableOpacity>
          {categories.map((cat) => (
            <TouchableOpacity
              key={cat}
              style={[styles.chip, selectedCategory === cat && styles.activeChip]}
              onPress={() => setSelectedCategory(cat)}
            >
              <Text style={[styles.chipText, selectedCategory === cat && styles.activeChipText]}>
                {cat.replace('_', ' ')}
              </Text>
            </TouchableOpacity>
          ))}
        </ScrollView>
      </View>

      <FlatList
        data={pins}
        keyExtractor={(item: any) => item.id}
        renderItem={({ item }) => (
          <PinCard
            pin={item}
            onPress={() => router.push(`/pin/${item.id}`)}
            onChatPress={() => handleChat(item.id)}
          />
        )}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor="#e94560" />
        }
        ListEmptyComponent={
          <View style={styles.empty}>
            <Text style={styles.emptyText}>
              No pins found nearby.{'\n'}Try changing your filters.
            </Text>
          </View>
        }
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#1a1a2e' },
  header: { paddingBottom: 10, borderBottomWidth: 1, borderBottomColor: '#0f3460' },
  categories: { flexDirection: 'row', paddingHorizontal: 16, marginTop: 5 },
  chip: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
    backgroundColor: '#16213e',
    marginRight: 8,
    borderWidth: 1,
    borderColor: '#0f3460',
  },
  activeChip: { backgroundColor: '#e94560', borderColor: '#e94560' },
  chipText: { color: '#95a5a6', fontSize: 12, fontWeight: '600' },
  activeChipText: { color: '#fff' },
  empty: { flex: 1, marginTop: 100, alignItems: 'center' },
  emptyText: { color: '#95a5a6', textAlign: 'center', lineHeight: 20 },
});
