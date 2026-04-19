import { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  ActivityIndicator,
  Alert,
} from 'react-native';
import { useAuthStore } from '../../src/store/authStore';
import api from '../../src/services/api';

export default function LoginScreen() {
  const [phone, setPhone] = useState('');
  const [code, setCode] = useState('');
  const [step, setStep] = useState(1);
  const [loading, setLoading] = useState(false);
  const [devOtp, setDevOtp] = useState<string | null>(null);

  const login = useAuthStore((state) => state.login);

  const handleSendOtp = async () => {
    if (!phone) return Alert.alert('Error', 'Please enter a valid phone number');
    setLoading(true);
    try {
      const { data } = await api.post('/auth/send-otp', { phone });
      if (data.dev_otp) setDevOtp(data.dev_otp);
      setStep(2);
    } catch (e: any) {
      Alert.alert('Error', e.response?.data?.error || 'Failed to send OTP');
    } finally {
      setLoading(false);
    }
  };

  const handleVerifyOtp = async () => {
    if (!code) return Alert.alert('Error', 'Please enter the 6-digit OTP');
    setLoading(true);
    try {
      await login(phone, code);
    } catch (e: any) {
      Alert.alert('Error', e.response?.data?.error || 'Invalid OTP');
    } finally {
      setLoading(false);
    }
  };

  return (
    <View style={styles.container}>
      <Text style={styles.logo}>TaskRadar</Text>
      <Text style={styles.tagline}>Hyper-local help at your fingertips</Text>

      <View style={styles.card}>
        {step === 1 ? (
          <>
            <Text style={styles.label}>Phone Number</Text>
            <TextInput
              style={styles.input}
              placeholder="+91 98765 43210"
              placeholderTextColor="#95a5a6"
              keyboardType="phone-pad"
              value={phone}
              onChangeText={setPhone}
            />
            <TouchableOpacity style={styles.button} onPress={handleSendOtp} disabled={loading}>
              {loading ? (
                <ActivityIndicator color="#fff" />
              ) : (
                <Text style={styles.buttonText}>Continue</Text>
              )}
            </TouchableOpacity>
          </>
        ) : (
          <>
            <Text style={styles.label}>Enter 6-digit OTP</Text>
            <TextInput
              style={styles.input}
              placeholder="123456"
              placeholderTextColor="#95a5a6"
              keyboardType="number-pad"
              maxLength={6}
              value={code}
              onChangeText={setCode}
            />
            {devOtp && (
              <View style={styles.devHint}>
                <Text style={styles.devHintText}>Dev Mode OTP: {devOtp}</Text>
              </View>
            )}
            <TouchableOpacity style={styles.button} onPress={handleVerifyOtp} disabled={loading}>
              {loading ? (
                <ActivityIndicator color="#fff" />
              ) : (
                <Text style={styles.buttonText}>Verify & Login</Text>
              )}
            </TouchableOpacity>
            <TouchableOpacity style={styles.textButton} onPress={() => setStep(1)}>
              <Text style={styles.textButtonText}>Change Phone Number</Text>
            </TouchableOpacity>
          </>
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#1a1a2e',
    justifyContent: 'center',
    padding: 20,
  },
  logo: {
    color: '#e94560',
    fontSize: 48,
    fontWeight: 'bold',
    textAlign: 'center',
    marginBottom: 8,
  },
  tagline: {
    color: '#95a5a6',
    fontSize: 16,
    textAlign: 'center',
    marginBottom: 40,
  },
  card: {
    backgroundColor: '#16213e',
    padding: 24,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#0f3460',
  },
  label: {
    color: '#fff',
    fontSize: 14,
    marginBottom: 8,
    fontWeight: '600',
  },
  input: {
    backgroundColor: '#0f3460',
    borderRadius: 8,
    padding: 12,
    color: '#fff',
    fontSize: 18,
    marginBottom: 20,
  },
  button: {
    backgroundColor: '#e94560',
    padding: 16,
    borderRadius: 8,
    alignItems: 'center',
  },
  buttonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
  },
  devHint: {
    backgroundColor: 'rgba(78, 204, 163, 0.1)',
    padding: 10,
    borderRadius: 8,
    marginBottom: 15,
    borderWidth: 1,
    borderColor: '#4ecca3',
  },
  devHintText: {
    color: '#4ecca3',
    textAlign: 'center',
    fontWeight: 'bold',
  },
  textButton: {
    marginTop: 20,
    alignItems: 'center',
  },
  textButtonText: {
    color: '#e94560',
    fontSize: 14,
  },
});
