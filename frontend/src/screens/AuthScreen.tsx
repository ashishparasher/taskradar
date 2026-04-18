import React, { useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, Alert, KeyboardAvoidingView, Platform, Image } from 'react-native';
import { useRouter } from 'expo-router';
import { useAuthStore } from '../store';
import { Phone, CheckCircle2, ShieldCheck, ChevronRight } from 'lucide-react-native';

export default function AuthScreen() {
  const [phone, setPhone] = useState('');
  const [otp, setOtp] = useState('');
  const [step, setStep] = useState<'phone' | 'otp'>('phone');
  const router = useRouter();
  const { setUser } = useAuthStore();

  const handleRequestOtp = () => {
    if (phone.length < 10) {
      Alert.alert('Error', 'Please enter a valid 10-digit phone number');
      return;
    }
    setStep('otp');
  };

  const handleVerifyOtp = () => {
    // In a real app, verify via Firebase. For demo: 123456
    if (otp === '123456') {
      setUser({ 
        id: 'demo-user-id',
        phone, 
        name: 'Task User',
        reputationScore: 5.0,
        subscriptionTier: 'FREE' 
      });
      router.replace('/(tabs)/map');
    } else {
      Alert.alert('Invalid OTP', 'Please enter 123456 for testing.');
    }
  };

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      className="flex-1 bg-white dark:bg-black p-8 justify-center"
    >
      <View className="mb-12">
        <View className="w-16 h-16 bg-orange-600 rounded-3xl items-center justify-center mb-6 shadow-xl shadow-orange-500/40">
           <Text className="text-white text-3xl font-black">TR</Text>
        </View>
        <Text className="text-4xl font-black dark:text-white tracking-tighter mb-2">Welcome to TaskRadar</Text>
        <Text className="text-zinc-500 text-lg leading-6 pr-10">Hyper-local manpower, skills, and tools in your radius.</Text>
      </View>

      {step === 'phone' ? (
        <View>
          <View className="flex-row items-center bg-zinc-100 dark:bg-zinc-900 rounded-2xl p-5 mb-6 border border-zinc-200/50 dark:border-zinc-800">
            <Phone size={22} color="#f97316" />
            <Text className="ml-4 text-lg font-bold dark:text-white">+91</Text>
            <TextInput
              placeholder="Enter Mobile Number"
              placeholderTextColor="#94a3b8"
              keyboardType="phone-pad"
              maxLength={10}
              value={phone}
              onChangeText={setPhone}
              className="flex-1 ml-2 dark:text-white text-lg font-bold"
              autoFocus
            />
          </View>
          <TouchableOpacity
            onPress={handleRequestOtp}
            className="bg-zinc-950 dark:bg-white py-5 rounded-2xl flex-row items-center justify-center shadow-2xl"
          >
            <Text className="text-white dark:text-black font-black text-lg uppercase tracking-widest">Get Verification Code</Text>
            <ChevronRight size={20} color={Platform.OS === 'ios' ? '#fff' : '#000'} style={{marginLeft: 8}} />
          </TouchableOpacity>
        </View>
      ) : (
        <View>
          <Text className="text-zinc-400 mb-6 font-bold uppercase tracking-widest text-xs">Verification code sent to +91 {phone}</Text>
          <View className="flex-row items-center bg-zinc-100 dark:bg-zinc-900 rounded-2xl p-5 mb-6 border border-zinc-200/50 dark:border-zinc-800">
            <ShieldCheck size={22} color="#f97316" />
            <TextInput
              placeholder="Enter 6-digit Code"
              placeholderTextColor="#94a3b8"
              keyboardType="number-pad"
              maxLength={6}
              value={otp}
              onChangeText={setOtp}
              className="flex-1 ml-4 dark:text-white text-lg font-black tracking-[10px]"
              autoFocus
            />
          </View>
          <TouchableOpacity
            onPress={handleVerifyOtp}
            className="bg-orange-600 py-5 rounded-2xl shadow-2xl shadow-orange-600/30"
          >
            <Text className="text-center text-white font-black text-lg uppercase tracking-widest">Verify & Continue</Text>
          </TouchableOpacity>
          <TouchableOpacity onPress={() => setStep('phone')} className="mt-8">
            <Text className="text-center text-zinc-400 font-bold uppercase text-xs tracking-widest underline">Edit Phone Number</Text>
          </TouchableOpacity>
        </View>
      )}

      <View className="absolute bottom-12 left-0 right-0 px-12">
        <Text className="text-center text-zinc-400 text-[10px] leading-4 font-medium italic">
          By continuing, you agree to TaskRadar's <Text className="text-orange-600 underline">Terms</Text> & <Text className="text-orange-600 underline">Privacy Policy</Text> in compliance with DPDP Act 2023.
        </Text>
      </View>
    </KeyboardAvoidingView>
  );
}
