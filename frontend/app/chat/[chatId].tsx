import React, { useState, useEffect, useRef } from 'react';
import {
  View,
  Text,
  FlatList,
  TextInput,
  TouchableOpacity,
  KeyboardAvoidingView,
  Platform,
  StyleSheet,
  ActivityIndicator,
} from 'react-native';
import { useLocalSearchParams } from 'expo-router';
import { useAuthStore } from '../../src/store/authStore';
import { getSocket } from '../../src/services/socket';
import api from '../../src/services/api';
import { Message, MessageType } from '../../src/types';
import { Ionicons } from '@expo/vector-icons';

export default function ChatRoomScreen() {
  const { chatId } = useLocalSearchParams<{ chatId: string }>();
  const { user } = useAuthStore();
  const [messages, setMessages] = useState<Message[]>([]);
  const [text, setText] = useState('');
  const [loading, setLoading] = useState(true);
  const [isTyping, setIsTyping] = useState(false);
  const socketRef = useRef<any>(null);
  const flatListRef = useRef<FlatList>(null);

  useEffect(() => {
    const initChat = async () => {
      try {
        const { data } = await api.get(`/chats/${chatId}/messages`);
        setMessages(data);

        const socket = await getSocket();
        if (socket) {
          socketRef.current = socket;
          socket.emit('join:chat', chatId);

          socket.on('message:new', (msg: Message) => {
            setMessages((prev) => [...prev, msg]);
            setTimeout(() => flatListRef.current?.scrollToEnd({ animated: true }), 100);
          });

          socket.on('typing:update', (data: any) => {
            if (data.userId !== user?.id) setIsTyping(data.isTyping);
          });
        }
      } catch (e) {
        console.error(e);
      } finally {
        setLoading(false);
      }
    };

    initChat();
    return () => {
      if (socketRef.current) {
        socketRef.current.emit('leave:chat', chatId);
        socketRef.current.off('message:new');
        socketRef.current.off('typing:update');
      }
    };
  }, [chatId]);

  const handleSend = () => {
    if (!text.trim() || !socketRef.current) return;
    socketRef.current.emit('message:send', { chatId, content: text, type: MessageType.TEXT });
    setText('');
    socketRef.current.emit('typing:stop', chatId);
  };

  const handleTyping = (val: string) => {
    setText(val);
    if (!socketRef.current) return;
    if (val.length > 0) socketRef.current.emit('typing:start', chatId);
    else socketRef.current.emit('typing:stop', chatId);
  };

  const renderItem = ({ item }: { item: Message }) => {
    const isMine = item.senderId === user?.id;
    return (
      <View style={[styles.msgWrapper, isMine ? styles.msgRight : styles.msgLeft]}>
        {!isMine && <Text style={styles.senderName}>{item.sender?.name}</Text>}
        <View style={[styles.bubble, isMine ? styles.bubbleRight : styles.bubbleLeft]}>
          <Text style={styles.msgText}>{item.content}</Text>
          <Text style={styles.msgTime}>
            {new Date(item.createdAt).toLocaleTimeString([], {
              hour: '2-digit',
              minute: '2-digit',
            })}
          </Text>
        </View>
      </View>
    );
  };

  if (loading)
    return (
      <View style={styles.center}>
        <ActivityIndicator color="#e94560" />
      </View>
    );

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      keyboardVerticalOffset={100}
      style={styles.container}
    >
      <FlatList
        ref={flatListRef}
        data={messages}
        keyExtractor={(item) => item.id}
        renderItem={renderItem}
        contentContainerStyle={styles.list}
        onContentSizeChange={() => flatListRef.current?.scrollToEnd()}
      />

      {isTyping && <Text style={styles.typing}>Someone is typing...</Text>}

      <View style={styles.inputArea}>
        <TouchableOpacity style={styles.iconBtn}>
          <Ionicons name="add" size={24} color="#e94560" />
        </TouchableOpacity>
        <TextInput
          style={styles.input}
          placeholder="Type a message..."
          placeholderTextColor="#95a5a6"
          value={text}
          onChangeText={handleTyping}
          multiline
        />
        <TouchableOpacity style={styles.sendBtn} onPress={handleSend}>
          <Ionicons name="send" size={24} color="#fff" />
        </TouchableOpacity>
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#1a1a2e' },
  center: { flex: 1, backgroundColor: '#1a1a2e', justifyContent: 'center' },
  list: { padding: 16 },
  msgWrapper: { marginBottom: 15, maxWidth: '80%' },
  msgLeft: { alignSelf: 'flex-start' },
  msgRight: { alignSelf: 'flex-end' },
  senderName: { color: '#95a5a6', fontSize: 10, marginBottom: 2, marginLeft: 4 },
  bubble: { padding: 10, borderRadius: 12 },
  bubbleLeft: { backgroundColor: '#16213e', borderBottomLeftRadius: 2 },
  bubbleRight: { backgroundColor: '#e94560', borderBottomRightRadius: 2 },
  msgText: { color: '#fff', fontSize: 14 },
  msgTime: { color: 'rgba(255,255,255,0.5)', fontSize: 9, alignSelf: 'flex-end', marginTop: 4 },
  typing: {
    color: '#4ecca3',
    fontSize: 11,
    fontStyle: 'italic',
    paddingHorizontal: 16,
    marginBottom: 5,
  },
  inputArea: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 10,
    backgroundColor: '#16213e',
    borderTopWidth: 1,
    borderTopColor: '#0f3460',
  },
  iconBtn: { padding: 8 },
  input: {
    flex: 1,
    backgroundColor: '#0f3460',
    borderRadius: 20,
    paddingHorizontal: 15,
    paddingVertical: 8,
    color: '#fff',
    maxHeight: 100,
  },
  sendBtn: {
    backgroundColor: '#e94560',
    width: 44,
    height: 44,
    borderRadius: 22,
    justifyContent: 'center',
    alignItems: 'center',
    marginLeft: 10,
  },
});
