import React, { useState, useEffect } from 'react';
import { View, FlatList, StyleSheet, Text, Image, TouchableOpacity } from 'react-native';
import api from '../../src/services/api';
import { useRouter, useFocusEffect } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';

export default function ChatsScreen() {
  const [chats, setChats] = useState([]);
  const [loading, setLoading] = useState(true);
  const router = useRouter();

  const fetchChats = async () => {
    try {
      const { data } = await api.get('/chats');
      setChats(data);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  useFocusEffect(
    React.useCallback(() => {
      fetchChats();
    }, []),
  );

  const renderItem = ({ item }: { item: any }) => {
    const otherParticipant = item.participants[0]?.user;
    const lastMessage = item.messages[0];

    return (
      <TouchableOpacity style={styles.chatItem} onPress={() => router.push(`/chat/${item.id}`)}>
        <View style={styles.avatar}>
          {otherParticipant?.avatarUrl ? (
            <Image source={{ uri: otherParticipant.avatarUrl }} style={styles.img} />
          ) : (
            <View style={styles.placeholder}>
              <Text style={styles.initial}>{otherParticipant?.name?.[0] || 'U'}</Text>
            </View>
          )}
        </View>
        <View style={styles.details}>
          <View style={styles.row}>
            <Text style={styles.pinTitle} numberOfLines={1}>
              {item.pin.title}
            </Text>
            <Text style={styles.time}>
              {lastMessage ? new Date(lastMessage.createdAt).toLocaleDateString() : ''}
            </Text>
          </View>
          <Text style={styles.userName}>{otherParticipant?.name || 'Unknown'}</Text>
          <Text style={styles.lastMsg} numberOfLines={1}>
            {lastMessage?.content || 'Sent a photo/location'}
          </Text>
        </View>
        <Ionicons name="chevron-forward" size={16} color="#0f3460" />
      </TouchableOpacity>
    );
  };

  return (
    <View style={styles.container}>
      <FlatList
        data={chats}
        keyExtractor={(item) => item.id}
        renderItem={renderItem}
        ListEmptyComponent={
          <View style={styles.empty}>
            <Text style={styles.emptyText}>
              No active chats yet.{'\n'}Talk to people to get started!
            </Text>
          </View>
        }
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#1a1a2e' },
  chatItem: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#0f3460',
  },
  avatar: { width: 48, height: 48, borderRadius: 24, overflow: 'hidden', marginRight: 12 },
  img: { width: '100%', height: '100%' },
  placeholder: {
    width: '100%',
    height: '100%',
    backgroundColor: '#0f3460',
    justifyContent: 'center',
    alignItems: 'center',
  },
  initial: { color: '#fff', fontSize: 18, fontWeight: 'bold' },
  details: { flex: 1 },
  row: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 2 },
  pinTitle: { color: '#e94560', fontWeight: 'bold', fontSize: 14, flex: 1 },
  time: { color: '#95a5a6', fontSize: 11 },
  userName: { color: '#fff', fontWeight: '600', fontSize: 13, marginBottom: 2 },
  lastMsg: { color: '#95a5a6', fontSize: 12 },
  empty: { flex: 1, marginTop: 100, alignItems: 'center' },
  emptyText: { color: '#95a5a6', textAlign: 'center', lineHeight: 20 },
});
