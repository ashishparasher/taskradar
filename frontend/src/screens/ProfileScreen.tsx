import React, { useEffect, useState } from 'react';
import { View, Text, TouchableOpacity, ScrollView, Alert, Dimensions, Share } from 'react-native';
import { useTranslation } from 'react-i18next';
import { User, Globe, Share2, Shield, LogOut, Star, CheckCircle, ChevronRight, Zap, Bell, ShieldCheck } from 'lucide-react-native';
import { useAuthStore } from '../store';
import client from '../api/client';

export default function ProfileScreen() {
  const { t, i18n } = useTranslation();
  const { user, logout } = useAuthStore();
  const [profileData, setProfileData] = useState<any>(null);

  useEffect(() => {
    fetchProfile();
  }, []);

  const fetchProfile = async () => {
    try {
      const response = await client.get('/user/profile');
      setProfileData(response.data);
    } catch (error) {
      console.error('Error fetching profile:', error);
      // Fallback for demo
      setProfileData(user);
    }
  };

  const toggleLanguage = () => {
    const nextLng = i18n.language === 'en' ? 'hi' : 'en';
    i18n.changeLanguage(nextLng);
  };

  const handleVerify = async () => {
    try {
      await client.post('/user/verify');
      Alert.alert('✅ Verification Complete', 'Your Aadhaar identity has been verified. Blue tick added!');
      fetchProfile();
    } catch (error) {
      Alert.alert('Error', 'Verification failed. Please try again.');
    }
  };

  const onShare = async () => {
    try {
      await Share.share({
        message: 'Join TaskRadar and find hyper-local skills and manpower! Use my code: TR-' + user?.phone?.slice(-4),
      });
    } catch (error) {}
  };

  if (!profileData) return <View className="flex-1 bg-white dark:bg-black" />;

  const isVerified = profileData.badges?.includes('VERIFIED');

  return (
    <ScrollView className="flex-1 bg-zinc-50 dark:bg-black" showsVerticalScrollIndicator={false}>
      {/* Header Profile Section */}
      <View className="bg-white dark:bg-zinc-950 px-6 pt-16 pb-10 rounded-b-3xl shadow-sm border-b border-zinc-100 dark:border-zinc-900">
        <View className="flex-row items-center justify-between mb-8">
          <View className="w-24 h-24 bg-zinc-100 dark:bg-zinc-900 rounded-3xl items-center justify-center border-2 border-white dark:border-zinc-800 shadow-xl">
            <User size={48} color="#f97316" />
            <View className="absolute -bottom-2 -right-2 bg-green-500 w-6 h-6 rounded-full border-2 border-white dark:border-zinc-950" />
          </View>
          <View className="flex-1 ml-6">
            <View className="flex-row items-center mb-1">
              <Text className="text-3xl font-black dark:text-white tracking-tighter">{profileData.name || 'Task User'}</Text>
              {isVerified && (
                <View className="ml-2 bg-blue-500 rounded-full p-1">
                  <ShieldCheck size={14} color="white" />
                </View>
              )}
            </View>
            <Text className="text-zinc-500 font-bold uppercase text-[10px] tracking-widest">{profileData.phone}</Text>
            
            <View className="flex-row items-center mt-3 bg-orange-500/10 self-start px-3 py-1.5 rounded-full border border-orange-500/20">
              <Star size={14} color="#f97316" fill="#f97316" />
              <Text className="ml-2 text-orange-600 font-black text-xs uppercase tracking-tighter">
                {profileData.reputationScore?.toFixed(1) || '0.0'} Rep Score
              </Text>
            </View>
          </View>
        </View>

        <View className="flex-row gap-4">
           <ProfileStat label="Completed" value="42" />
           <ProfileStat label="Reviews" value="18" />
           <ProfileStat label="Saves" value="12" />
        </View>
      </View>

      <View className="p-6">
        {/* Verification Banner */}
        {!isVerified && (
          <TouchableOpacity 
            onPress={handleVerify}
            className="bg-blue-600 p-5 rounded-3xl mb-8 flex-row items-center shadow-lg shadow-blue-600/20"
          >
            <View className="bg-white/20 p-3 rounded-2xl">
              <ShieldCheck size={24} color="white" />
            </View>
            <View className="flex-1 ml-4">
              <Text className="text-white font-black text-lg tracking-tight">Identity Verification</Text>
              <Text className="text-blue-100 text-xs font-medium">Get your Blue Tick (Aadhaar/DigiLocker)</Text>
            </View>
            <ChevronRight size={20} color="white" />
          </TouchableOpacity>
        )}

        <Text className="text-zinc-400 font-black uppercase text-[10px] tracking-[2px] mb-4">Core Settings</Text>
        
        <View className="bg-white dark:bg-zinc-900 rounded-3xl overflow-hidden mb-8 border border-zinc-100 dark:border-zinc-800">
          <ProfileLink 
            icon={<Globe size={20} color="#6366f1" />} 
            label="App Language" 
            value={i18n.language === 'en' ? 'English' : 'Hindi'} 
            onPress={toggleLanguage} 
          />
          <ProfileLink 
            icon={<Share2 size={20} color="#f97316" />} 
            label="Refer & Earn" 
            value="5 Bump Credits" 
            onPress={onShare} 
          />
          <ProfileLink 
            icon={<Bell size={20} color="#ec4899" />} 
            label="Notifications" 
            value="Enabled" 
          />
        </View>

        <TouchableOpacity 
          onPress={logout} 
          className="bg-red-500/10 border border-red-500/20 py-5 rounded-3xl items-center mb-10"
        >
          <Text className="text-red-500 font-black uppercase tracking-widest text-sm">Sign Out Account</Text>
        </TouchableOpacity>
        
        <Text className="text-center text-zinc-300 dark:text-zinc-700 text-[10px] font-bold uppercase tracking-widest">
           TaskRadar v1.0.0 • Delhi Cluster
        </Text>
      </View>
    </ScrollView>
  );
}

function ProfileStat({ label, value }: { label: string, value: string }) {
  return (
    <View className="flex-1 items-center bg-zinc-50 dark:bg-zinc-900 py-3 rounded-2xl border border-zinc-100 dark:border-zinc-800">
      <Text className="text-lg font-black dark:text-white uppercase tracking-tighter">{value}</Text>
      <Text className="text-[8px] text-zinc-400 font-bold uppercase tracking-widest">{label}</Text>
    </View>
  );
}

function ProfileLink({ icon, label, value, onPress }: any) {
  return (
    <TouchableOpacity 
      onPress={onPress}
      className="flex-row items-center p-5 border-b border-zinc-50 dark:border-zinc-800/50"
    >
      <View className="bg-zinc-50 dark:bg-zinc-800 p-2.5 rounded-xl">{icon}</View>
      <View className="flex-1 ml-4">
        <Text className="dark:text-white font-bold tracking-tight">{label}</Text>
      </View>
      <Text className="text-zinc-400 font-bold text-xs mr-2">{value}</Text>
      <ChevronRight size={16} color="#d1d5db" />
    </TouchableOpacity>
  );
}
