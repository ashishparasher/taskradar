import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  ScrollView,
  StyleSheet,
  Switch,
  Alert,
  ActivityIndicator,
} from 'react-native';
import { PinType, PinCategory, UserMode } from '../../src/types';
import { useAppStore } from '../../src/store/appStore';
import api from '../../src/services/api';
import { useRouter } from 'expo-router';

export default function CreatePinScreen() {
  const [type, setType] = useState(PinType.I_NEED);
  const [category, setCategory] = useState(PinCategory.MANPOWER);
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [radius, setRadius] = useState(5);
  const [expiry, setExpiry] = useState(24);
  const [isUrgent, setIsUrgent] = useState(false);
  const [isStanding, setIsStanding] = useState(false);
  const [loading, setLoading] = useState(false);

  const { userLocation, mode } = useAppStore();
  const router = useRouter();

  const handleSubmit = async () => {
    if (!title || title.length < 5) return Alert.alert('Error', 'Title too short');
    if (!description || description.length < 10)
      return Alert.alert('Error', 'Description too short');
    if (!userLocation) return Alert.alert('Error', 'Location not found');

    setLoading(true);
    try {
      const expiresAt = new Date();
      expiresAt.setHours(expiresAt.getHours() + expiry);

      await api.post('/pins', {
        type,
        mode,
        category,
        title,
        description,
        latitude: userLocation.latitude,
        longitude: userLocation.longitude,
        radiusKm: radius,
        isUrgent,
        expiresAt: expiresAt.toISOString(),
        isStanding,
      });

      Alert.alert('Success', 'Pin posted successfully!', [
        { text: 'OK', onPress: () => router.back() },
      ]);
    } catch (e: any) {
      Alert.alert('Error', e.response?.data?.error || 'Failed to post pin');
    } finally {
      setLoading(false);
    }
  };

  return (
    <ScrollView style={styles.container}>
      <View style={styles.toggleRow}>
        <TouchableOpacity
          style={[styles.toggleBtn, type === PinType.I_NEED && styles.needActive]}
          onPress={() => setType(PinType.I_NEED)}
        >
          <Text style={[styles.toggleText, type === PinType.I_NEED && styles.activeText]}>
            I Need Help
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.toggleBtn, type === PinType.I_HAVE && styles.haveActive]}
          onPress={() => setType(PinType.I_HAVE)}
        >
          <Text style={[styles.toggleText, type === PinType.I_HAVE && styles.activeText]}>
            I Have Supplies
          </Text>
        </TouchableOpacity>
      </View>

      <Text style={styles.label}>Category</Text>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.categories}>
        {Object.values(PinCategory).map((cat) => (
          <TouchableOpacity
            key={cat}
            style={[styles.chip, category === cat && styles.activeChip]}
            onPress={() => setCategory(cat)}
          >
            <Text style={[styles.chipText, category === cat && styles.activeChipText]}>
              {cat.replace('_', ' ')}
            </Text>
          </TouchableOpacity>
        ))}
      </ScrollView>

      <Text style={styles.label}>Title</Text>
      <TextInput
        style={styles.input}
        value={title}
        onChangeText={setTitle}
        placeholder="Short summary of what you need/have"
        placeholderTextColor="#95a5a6"
      />

      <Text style={styles.label}>Description</Text>
      <TextInput
        style={[styles.input, styles.textArea]}
        value={description}
        onChangeText={setDescription}
        placeholder="Detailed information..."
        placeholderTextColor="#95a5a6"
        multiline
        numberOfLines={4}
      />

      <Text style={styles.label}>Radius (km)</Text>
      <View style={styles.options}>
        {[1, 2, 5, 10, 20].map((r) => (
          <TouchableOpacity
            key={r}
            style={[styles.optBtn, radius === r && styles.optActive]}
            onPress={() => setRadius(r)}
          >
            <Text style={[styles.optText, radius === r && styles.activeText]}>{r}</Text>
          </TouchableOpacity>
        ))}
      </View>

      <Text style={styles.label}>Expires in (hours)</Text>
      <View style={styles.options}>
        {[2, 4, 12, 24, 48].map((h) => (
          <TouchableOpacity
            key={h}
            style={[styles.optBtn, expiry === h && styles.optActive]}
            onPress={() => setExpiry(h)}
          >
            <Text style={[styles.optText, expiry === h && styles.activeText]}>{h}</Text>
          </TouchableOpacity>
        ))}
      </View>

      <View style={styles.switchRow}>
        <Text style={styles.label}>Mark as Urgent</Text>
        <Switch
          value={isUrgent}
          onValueChange={setIsUrgent}
          trackColor={{ false: '#0f3460', true: '#e94560' }}
        />
      </View>

      <View style={styles.switchRow}>
        <Text style={styles.label}>Standing Availability (Recurring)</Text>
        <Switch
          value={isStanding}
          onValueChange={setIsStanding}
          trackColor={{ false: '#0f3460', true: '#4ecca3' }}
        />
      </View>

      <TouchableOpacity style={styles.submit} onPress={handleSubmit} disabled={loading}>
        {loading ? (
          <ActivityIndicator color="#fff" />
        ) : (
          <Text style={styles.submitText}>Post Pin to Radar</Text>
        )}
      </TouchableOpacity>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#1a1a2e', padding: 20 },
  label: { color: '#fff', fontSize: 14, fontWeight: 'bold', marginTop: 15, marginBottom: 8 },
  toggleRow: {
    flexDirection: 'row',
    backgroundColor: '#16213e',
    borderRadius: 10,
    overflow: 'hidden',
    marginBottom: 20,
  },
  toggleBtn: { flex: 1, padding: 12, alignItems: 'center' },
  toggleText: { color: '#95a5a6', fontWeight: 'bold' },
  needActive: { backgroundColor: '#e94560' },
  haveActive: { backgroundColor: '#4ecca3' },
  activeText: { color: '#fff' },
  categories: { flexDirection: 'row', marginBottom: 10 },
  chip: {
    paddingHorizontal: 15,
    paddingVertical: 8,
    borderRadius: 20,
    backgroundColor: '#16213e',
    marginRight: 8,
    borderWidth: 1,
    borderColor: '#0f3460',
  },
  activeChip: { backgroundColor: '#e94560', borderColor: '#e94560' },
  chipText: { color: '#95a5a6', fontSize: 13 },
  activeChipText: { color: '#fff' },
  input: {
    backgroundColor: '#16213e',
    borderRadius: 8,
    padding: 12,
    color: '#fff',
    borderWidth: 1,
    borderColor: '#0f3460',
  },
  textArea: { height: 100, textAlignVertical: 'top' },
  options: { flexDirection: 'row', justifyContent: 'space-between' },
  optBtn: {
    backgroundColor: '#16213e',
    width: 50,
    height: 40,
    justifyContent: 'center',
    alignItems: 'center',
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#0f3460',
  },
  optActive: { backgroundColor: '#e94560', borderColor: '#e94560' },
  optText: { color: '#95a5a6' },
  switchRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 15,
  },
  submit: {
    backgroundColor: '#e94560',
    padding: 18,
    borderRadius: 10,
    alignItems: 'center',
    marginTop: 30,
    marginBottom: 50,
  },
  submitText: { color: '#fff', fontSize: 18, fontWeight: 'bold' },
});
