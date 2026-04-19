import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Image,
  ActivityIndicator,
  Alert,
} from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import api from '../../src/services/api';
import { Pin, UserMode, PinType } from '../../src/types';
import { Ionicons } from '@expo/vector-icons';
import { useAuthStore } from '../../src/store/authStore';

export default function PinDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const [pin, setPin] = useState<Pin | null>(null);
  const [loading, setLoading] = useState(true);
  const { user } = useAuthStore();
  const router = useRouter();

  useEffect(() => {
    const fetchPin = async () => {
      try {
        const { data } = await api.get(`/pins/${id}`);
        setPin(data);
      } catch (e) {
        console.error(e);
      } finally {
        setLoading(false);
      }
    };
    fetchPin();
  }, [id]);

  const handleChat = async () => {
    if (!pin) return;
    try {
      const { data } = await api.post('/chats', { pinId: pin.id });
      router.push(`/chat/${data.id}`);
    } catch (e) {
      console.error(e);
      Alert.alert('Error', 'Could not initiate chat');
    }
  };

  if (loading)
    return (
      <View style={styles.center}>
        <ActivityIndicator color="#e94560" />
      </View>
    );
  if (!pin)
    return (
      <View style={styles.center}>
        <Text style={styles.error}>Pin not found</Text>
      </View>
    );

  const isOwner = user?.id === pin.userId;
  const isNeed = pin.type === PinType.I_NEED;
  const color = isNeed ? '#e94560' : '#4ecca3';

  return (
    <ScrollView style={styles.container}>
      <View style={[styles.header, { backgroundColor: `${color}10` }]}>
        <View style={[styles.badge, { backgroundColor: color }]}>
          <Text style={styles.badgeText}>{pin.type.replace('_', ' ')}</Text>
        </View>
        <Text style={styles.title}>{pin.title}</Text>
        <View style={styles.meta}>
          <Text style={styles.category}>{pin.category}</Text>
          <Text style={styles.dot}>•</Text>
          <Text style={styles.mode}>{pin.mode}</Text>
        </View>
      </View>

      <View style={styles.content}>
        <Text style={styles.sectionLabel}>Description</Text>
        <Text style={styles.description}>{pin.description}</Text>

        <View style={styles.grid}>
          <View style={styles.gridItem}>
            <Ionicons name="expand-outline" size={20} color="#e94560" />
            <Text style={styles.gridVal}>{pin.radiusKm} km</Text>
            <Text style={styles.gridLabel}>Radius</Text>
          </View>
          <View style={styles.gridItem}>
            <Ionicons name="time-outline" size={20} color="#e94560" />
            <Text style={styles.gridVal}>
              {Math.ceil((new Date(pin.expiresAt).getTime() - Date.now()) / (1000 * 60 * 60))}h
            </Text>
            <Text style={styles.gridLabel}>Remaining</Text>
          </View>
          <View style={styles.gridItem}>
            <Ionicons name="eye-outline" size={20} color="#e94560" />
            <Text style={styles.gridVal}>{pin.viewCount}</Text>
            <Text style={styles.gridLabel}>Views</Text>
          </View>
        </View>

        <Text style={styles.sectionLabel}>Posted By</Text>
        <TouchableOpacity
          style={styles.userCard}
          onPress={() => router.push(`/profile/${pin.userId}`)}
        >
          <View style={styles.avatar}>
            <Text style={styles.initial}>{pin.userName?.[0] || 'U'}</Text>
          </View>
          <View style={styles.userInfo}>
            <Text style={styles.name}>{pin.userName || 'Anonymous User'}</Text>
            <View style={styles.userMeta}>
              <Text style={styles.userRep}>⭐ {pin.userReputation?.toFixed(1)}</Text>
              {pin.aadhaarVerified && (
                <View style={styles.verified}>
                  <Ionicons name="checkmark-circle" size={14} color="#3498db" />
                  <Text style={styles.verifiedText}>Aadhaar Verified</Text>
                </View>
              )}
            </View>
          </View>
        </TouchableOpacity>
      </View>

      <View style={styles.footer}>
        {isOwner ? (
          <TouchableOpacity style={styles.bumpBtn}>
            <Ionicons name="trending-up" size={20} color="#fff" />
            <Text style={styles.btnText}>Bump Up (₹49)</Text>
          </TouchableOpacity>
        ) : (
          <TouchableOpacity style={styles.chatBtn} onPress={handleChat}>
            <Ionicons name="chatbubble" size={20} color="#fff" />
            <Text style={styles.btnText}>Chat with {pin.userName || 'User'}</Text>
          </TouchableOpacity>
        )}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#1a1a2e' },
  center: { flex: 1, backgroundColor: '#1a1a2e', justifyContent: 'center', alignItems: 'center' },
  error: { color: '#e94560' },
  header: { padding: 24, paddingTop: 40 },
  badge: {
    alignSelf: 'flex-start',
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 20,
    marginBottom: 12,
  },
  badgeText: { color: '#fff', fontSize: 12, fontWeight: 'bold' },
  title: { color: '#fff', fontSize: 28, fontWeight: 'bold', lineHeight: 34 },
  meta: { flexDirection: 'row', alignItems: 'center', marginTop: 8 },
  category: { color: '#e94560', fontWeight: 'bold' },
  dot: { color: '#95a5a6', marginHorizontal: 8 },
  mode: { color: '#95a5a6' },
  content: { padding: 24 },
  sectionLabel: {
    color: '#95a5a6',
    fontSize: 12,
    textTransform: 'uppercase',
    letterSpacing: 1,
    marginBottom: 8,
    marginTop: 20,
  },
  description: { color: '#fff', fontSize: 16, lineHeight: 24 },
  grid: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 30,
    backgroundColor: '#16213e',
    borderRadius: 12,
    padding: 20,
  },
  gridItem: { alignItems: 'center', flex: 1 },
  gridVal: { color: '#fff', fontSize: 16, fontWeight: 'bold', marginTop: 4 },
  gridLabel: { color: '#95a5a6', fontSize: 10, marginTop: 2 },
  userCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#16213e',
    padding: 15,
    borderRadius: 12,
    marginTop: 10,
  },
  avatar: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: '#0f3460',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  initial: { color: '#fff', fontSize: 18, fontWeight: 'bold' },
  userInfo: { flex: 1 },
  name: { color: '#fff', fontSize: 16, fontWeight: 'bold' },
  userMeta: { flexDirection: 'row', alignItems: 'center', marginTop: 2 },
  userRep: { color: '#f1c40f', fontSize: 12 },
  verified: { flexDirection: 'row', alignItems: 'center', marginLeft: 10 },
  verifiedText: { color: '#3498db', fontSize: 10, marginLeft: 2 },
  footer: { padding: 24, paddingBottom: 50 },
  chatBtn: {
    backgroundColor: '#e94560',
    flexDirection: 'row',
    padding: 18,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
  },
  bumpBtn: {
    backgroundColor: '#4ecca3',
    flexDirection: 'row',
    padding: 18,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
  },
  btnText: { color: '#fff', fontSize: 16, fontWeight: 'bold', marginLeft: 8 },
});
