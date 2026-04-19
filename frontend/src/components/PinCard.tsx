import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet, Image } from 'react-native';
import { Pin, PinType } from '../types';
import { Ionicons } from '@expo/vector-icons';

interface Props {
  pin: Pin;
  onPress: () => void;
  onChatPress: () => void;
}

export const PinCard = ({ pin, onPress, onChatPress }: Props) => {
  const isNeed = pin.type === PinType.I_NEED;
  const color = isNeed ? '#e94560' : '#4ecca3';

  return (
    <TouchableOpacity style={styles.card} onPress={onPress}>
      <View style={[styles.stripe, { backgroundColor: color }]} />
      <View style={styles.content}>
        <View style={styles.header}>
          <View style={[styles.badge, { backgroundColor: `${color}20` }]}>
            <Text style={[styles.badgeText, { color }]}>{pin.type.replace('_', ' ')}</Text>
          </View>
          {pin.isUrgent && (
            <View style={styles.urgentBadge}>
              <Text style={styles.urgentText}>URGENT</Text>
            </View>
          )}
          <Text style={styles.distance}>{pin.distance_km?.toFixed(1)} km away</Text>
        </View>

        <Text style={styles.title} numberOfLines={1}>
          {pin.title}
        </Text>
        <Text style={styles.category}>{pin.category}</Text>

        <View style={styles.footer}>
          <View style={styles.userInfo}>
            <Text style={styles.userName}>{pin.userName || 'User'}</Text>
            {pin.aadhaarVerified && (
              <Ionicons
                name="checkmark-circle"
                size={14}
                color="#3498db"
                style={{ marginLeft: 4 }}
              />
            )}
            <Text style={styles.reputation}>⭐ {pin.userReputation?.toFixed(1)}</Text>
          </View>
          <TouchableOpacity style={styles.chatButton} onPress={onChatPress}>
            <Text style={styles.chatButtonText}>Chat Now</Text>
          </TouchableOpacity>
        </View>
      </View>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  card: {
    backgroundColor: '#16213e',
    borderRadius: 12,
    marginVertical: 8,
    marginHorizontal: 16,
    flexDirection: 'row',
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: '#0f3460',
    elevation: 3,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.3,
    shadowRadius: 4,
  },
  stripe: {
    width: 6,
    height: '100%',
  },
  content: {
    flex: 1,
    padding: 12,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 6,
  },
  badge: {
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 4,
    marginRight: 8,
  },
  badgeText: {
    fontSize: 10,
    fontWeight: 'bold',
  },
  urgentBadge: {
    backgroundColor: '#e94560',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
    marginRight: 8,
  },
  urgentText: {
    color: '#fff',
    fontSize: 9,
    fontWeight: 'bold',
  },
  distance: {
    color: '#95a5a6',
    fontSize: 11,
    marginLeft: 'auto',
  },
  title: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 2,
  },
  category: {
    color: '#95a5a6',
    fontSize: 12,
    marginBottom: 10,
  },
  footer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderTopWidth: 1,
    borderTopColor: '#0f3460',
    paddingTop: 8,
  },
  userInfo: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  userName: {
    color: '#fff',
    fontSize: 13,
  },
  reputation: {
    color: '#f1c40f',
    fontSize: 12,
    marginLeft: 8,
  },
  chatButton: {
    backgroundColor: '#e94560',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 6,
  },
  chatButtonText: {
    color: '#fff',
    fontSize: 12,
    fontWeight: 'bold',
  },
});
