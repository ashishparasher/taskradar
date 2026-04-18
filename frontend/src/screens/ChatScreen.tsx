import React, { useState, useEffect, useRef } from 'react';
import { View, Text, TextInput, TouchableOpacity, FlatList, KeyboardAvoidingView, Platform, Alert, Modal } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useAuthStore } from '../store';
import chatService from '../api/chat';
import client from '../api/client';
import { Send, MapPin, Camera, Handshake, Star, X } from 'lucide-react-native';

// Handle native-only modules for web compatibility
const Location = Platform.OS === 'web' ? null : require('expo-location');

export default function ChatScreen() {
  const { id: dealId } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const { user } = useAuthStore();
  const [messages, setMessages] = useState<any[]>([]);
  const [inputText, setInputText] = useState('');
  const [showRatingModal, setShowRatingModal] = useState(false);
  const [ratingScore, setRatingScore] = useState(0);
  const [ratingComment, setRatingComment] = useState('');
  const flatListRef = useRef<FlatList>(null);

  useEffect(() => {
    if (dealId && user) {
      chatService.connect(dealId, user.id);
      fetchMessages();

      chatService.onReceiveMessage((message) => {
        setMessages((prev) => [...prev, message]);
      });

      return () => chatService.disconnect();
    }
  }, [dealId, user]);

  const fetchMessages = async () => {
    try {
      const response = await client.get(`/deals/${dealId}/messages`);
      setMessages(response.data);
    } catch (e) {
      console.error('Fetch messages error:', e);
    }
  };

  const handleSend = () => {
    if (!inputText.trim()) return;
    chatService.sendMessage({
      dealId: dealId!,
      senderId: user.id,
      content: inputText,
    });
    setInputText('');
  };

  const handleShareLocation = async () => {
    if (Platform.OS === 'web') {
      Alert.alert('Simulated', 'Live location shared via browser context.');
      chatService.sendMessage({
        dealId: dealId!,
        senderId: user.id,
        content: 'Shared live location (Web Stream)',
      });
      return;
    }

    if (Location) {
      let { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== 'granted') return Alert.alert('Permission denied');
      let loc = await Location.getCurrentPositionAsync({});
      chatService.sendMessage({
        dealId: dealId!,
        senderId: user.id,
        lat: loc.coords.latitude,
        lng: loc.coords.longitude,
        content: 'Shared live location',
      });
    }
  };

  const handleHandshake = async () => {
    Alert.alert('Handshake Confirmation', 'By clicking Yes, you confirm the deal is done offline.', [
      { text: 'Cancel', style: 'cancel' },
      { 
        text: 'Yes, Deal Done!', 
        onPress: async () => {
          try {
            await client.post(`/deals/${dealId}/handshake`, { status: 'COMPLETED' });
            setShowRatingModal(true);
          } catch (e) {
            Alert.alert('Error', 'Could not complete handshake');
          }
        } 
      },
    ]);
  };

  const submitRating = async () => {
    if (ratingScore === 0) return Alert.alert('Error', 'Please select a star rating');
    try {
      await client.post('/ratings/create', { dealId, toId: 'TODO_OTHER_USER', score: ratingScore, comment: ratingComment });
      setShowRatingModal(false);
      Alert.alert('Thank you!', 'Rating submitted successfully.');
      router.back();
    } catch (e) {
      Alert.alert('Error', 'Failed to submit rating');
    }
  };

  const renderItem = ({ item }: { item: any }) => {
    const isMine = item.senderId === user?.id;
    return (
      <View className={`mb-4 max-w-[85%] ${isMine ? 'self-end' : 'self-start'}`}>
        <View className={`p-4 rounded-3xl ${isMine ? 'bg-orange-500 rounded-tr-none' : 'bg-zinc-100 dark:bg-zinc-800 rounded-tl-none'}`}>
          {item.lat ? (
            <View className="flex-row items-center">
              <MapPin size={18} color={isMine ? 'white' : '#f97316'} />
              <Text className={`ml-2 font-bold ${isMine ? 'text-white' : 'dark:text-white'}`}>Live Location</Text>
            </View>
          ) : (
            <Text className={`text-md ${isMine ? 'text-white font-medium' : 'dark:text-white'}`}>{item.content}</Text>
          )}
          <Text className={`text-[10px] mt-1 opacity-60 ${isMine ? 'text-white text-right' : 'dark:text-white'}`}>
             {new Date(item.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
          </Text>
        </View>
      </View>
    );
  };

  return (
    <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : 'height'} className="flex-1 bg-white dark:bg-black">
      <View className="flex-row items-center justify-between px-6 py-4 bg-white dark:bg-zinc-950 border-b border-zinc-100 dark:border-zinc-900 shadow-sm">
        <View>
          <Text className="font-black text-xl dark:text-white tracking-tighter">Private Chat</Text>
          <Text className="text-zinc-500 text-xs font-bold uppercase tracking-widest">End-to-End Encrypted</Text>
        </View>
        <TouchableOpacity 
          onPress={handleHandshake}
          className="bg-green-100 dark:bg-green-900/30 p-2.5 rounded-2xl border border-green-200 dark:border-green-800"
        >
          <Handshake size={24} color="#22c55e" />
        </TouchableOpacity>
      </View>

      <FlatList
        ref={flatListRef}
        data={messages}
        renderItem={renderItem}
        keyExtractor={(item) => item.id}
        className="flex-1 px-4 pt-4"
        onContentSizeChange={() => flatListRef.current?.scrollToEnd({ animated: true })}
      />

      <View className="p-6 flex-row items-center border-t border-zinc-100 dark:border-zinc-900 bg-white dark:bg-zinc-950">
        <TouchableOpacity onPress={handleShareLocation} className="mr-4 bg-zinc-100 dark:bg-zinc-800 p-3 rounded-2xl">
          <MapPin size={22} color="#f97316" />
        </TouchableOpacity>
        
        <View className="flex-1 bg-zinc-100 dark:bg-zinc-900 rounded-2xl flex-row items-center px-4 py-2">
          <TextInput
            placeholder="Type your message..."
            placeholderTextColor="#94a3b8"
            value={inputText}
            onChangeText={setInputText}
            className="flex-1 dark:text-white h-10 font-medium"
          />
          <TouchableOpacity onPress={handleSend} className="bg-orange-500 p-2 rounded-xl shadow-lg shadow-orange-500/20">
            <Send size={18} color="white" />
          </TouchableOpacity>
        </View>
      </View>

      {/* Rating Modal */}
      <Modal visible={showRatingModal} transparent animationType="fade">
        <View className="flex-1 justify-center bg-black/60 px-6">
          <View className="bg-white dark:bg-zinc-900 p-8 rounded-[40px] shadow-2xl">
            <Text className="text-3xl font-black dark:text-white tracking-tighter text-center mb-2">Deal Complete!</Text>
            <Text className="text-zinc-500 text-center mb-8 font-medium italic pr-4 pl-4">How was your experience with Rahul?</Text>
            
            <View className="flex-row justify-center mb-8">
              {[1, 2, 3, 4, 5].map((s) => (
                <TouchableOpacity key={s} onPress={() => setRatingScore(s)} className="mx-2">
                  <Star size={44} color={s <= ratingScore ? '#f59e0b' : '#e2e8f0'} fill={s <= ratingScore ? '#f59e0b' : 'transparent'} />
                </TouchableOpacity>
              ))}
            </View>
            
            <TextInput
              placeholder="Leave a public review..."
              placeholderTextColor="#94a3b8"
              multiline
              value={ratingComment}
              onChangeText={setRatingComment}
              className="bg-zinc-100 dark:bg-zinc-800 p-5 rounded-3xl dark:text-white mb-8 h-32 font-medium"
            />
            
            <TouchableOpacity onPress={submitRating} className="bg-zinc-950 dark:bg-white py-5 rounded-2xl shadow-xl">
              <Text className="text-center text-white dark:text-black font-black uppercase tracking-widest text-lg">Post Review</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </KeyboardAvoidingView>
  );
}
