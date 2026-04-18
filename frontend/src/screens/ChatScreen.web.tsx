import React, { useState, useEffect, useRef } from 'react';
import { View, Text, TextInput, TouchableOpacity, FlatList, KeyboardAvoidingView, Platform, Alert, Modal } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useAuthStore } from '../store';
import chatService from '../api/chat';
import client from '../api/client';
import { Send, MapPin, Camera, Handshake, Star, X, Info } from 'lucide-react-native';

export default function ChatScreen() {
  const { id: dealId } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const { user } = useAuthStore();
  const [messages, setMessages] = useState<any[]>([]);
  const [inputText, setInputText] = useState('');
  const [showRatingModal, setShowRatingModal] = useState(false);
  const [ratingScore, setRatingScore] = useState(0);
  const flatListRef = useRef<FlatList>(null);

  useEffect(() => {
    if (dealId && user) {
      chatService.connect(dealId, user.id);
      fetchMessages();
      chatService.onReceiveMessage((m) => setMessages(prev => [...prev, m]));
      return () => chatService.disconnect();
    }
  }, [dealId, user]);

  const fetchMessages = async () => {
    try {
      const response = await client.get(`/deals/${dealId}/messages`);
      setMessages(response.data);
    } catch (e) {}
  };

  const handleSend = () => {
    if (!inputText.trim()) return;
    chatService.sendMessage({ dealId: dealId!, senderId: user?.id, content: inputText });
    setInputText('');
  };

  return (
    <View className="flex-1 bg-white dark:bg-black items-center justify-center p-6">
      <View className="w-full max-w-4xl bg-zinc-50 dark:bg-zinc-900 rounded-[40px] shadow-2xl overflow-hidden border border-zinc-200 dark:border-zinc-800 flex-1">
        <View className="p-8 border-b border-zinc-200 dark:border-zinc-800 flex-row items-center justify-between bg-white dark:bg-zinc-950">
          <View>
             <Text className="text-3xl font-black dark:text-white tracking-tighter">Deal Chat</Text>
             <Text className="text-orange-500 font-bold uppercase text-[10px] tracking-widest mt-1">Live Web Session</Text>
          </View>
          <View className="bg-zinc-100 dark:bg-zinc-800 p-3 rounded-2xl">
            <Info size={24} color="#94a3b8" />
          </View>
        </View>

        <FlatList
          ref={flatListRef}
          data={messages}
          renderItem={({ item }) => (
            <View className={`mb-6 max-w-[70%] ${item.senderId === user?.id ? 'self-end' : 'self-start'}`}>
              <View className={`p-5 rounded-3xl ${item.senderId === user?.id ? 'bg-orange-600 rounded-tr-none' : 'bg-white dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 rounded-tl-none'}`}>
                <Text className={`text-md ${item.senderId === user?.id ? 'text-white' : 'dark:text-white'}`}>{item.content}</Text>
              </View>
            </View>
          )}
          keyExtractor={(item) => item.id}
          className="flex-1 p-8"
          onContentSizeChange={() => flatListRef.current?.scrollToEnd()}
        />

        <View className="p-8 bg-white dark:bg-zinc-950 border-t border-zinc-200 dark:border-zinc-800 flex-row items-center gap-4">
          <View className="flex-1 bg-zinc-100 dark:bg-zinc-900 rounded-3xl p-2 px-6 flex-row items-center">
            <TextInput
              placeholder="Type your message..."
              placeholderTextColor="#94a3b8"
              value={inputText}
              onChangeText={setInputText}
              className="flex-1 h-12 dark:text-white font-medium"
            />
            <TouchableOpacity onPress={handleSend} className="bg-orange-500 p-3 rounded-2xl shadow-lg">
              <Send size={20} color="white" />
            </TouchableOpacity>
          </View>
        </View>
      </View>
      
      <Text className="text-zinc-400 font-bold uppercase text-[10px] tracking-widest mt-8">
        Multimedia features (Camera/Location) are optimized for mobile.
      </Text>
    </View>
  );
}
