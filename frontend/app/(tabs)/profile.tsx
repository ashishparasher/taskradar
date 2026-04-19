import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ScrollView, Alert } from 'react-native';
import { useAuthStore } from '../../src/store/authStore';
import { Ionicons } from '@expo/vector-icons';

export default function ProfileScreen() {
  const { user, logout } = useAuthStore();

  const handleLogout = () => {
    Alert.alert('Logout', 'Are you sure you want to sign out?', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Logout', onPress: logout, style: 'destructive' },
    ]);
  };

  if (!user) return null;

  return (
    <ScrollView style={styles.container}>
      <View style={styles.header}>
        <View style={styles.avatar}>
          <Text style={styles.initials}>{user.name?.[0] || 'U'}</Text>
        </View>
        <Text style={styles.name}>{user.name || 'Set Name'}</Text>
        <Text style={styles.phone}>{user.phone}</Text>

        <View style={styles.stats}>
          <View style={styles.statItem}>
            <Text style={styles.statVal}>{user.reputationScore.toFixed(1)}</Text>
            <Text style={styles.statLabel}>Rating</Text>
          </View>
          <View style={styles.divider} />
          <View style={styles.statItem}>
            <Text style={styles.statVal}>{user.totalRatings}</Text>
            <Text style={styles.statLabel}>Reviews</Text>
          </View>
          <View style={styles.divider} />
          <View style={styles.statItem}>
            <Ionicons
              name="checkmark-circle"
              size={20}
              color={user.isVerified ? '#4ecca3' : '#95a5a6'}
            />
            <Text style={styles.statLabel}>Verified</Text>
          </View>
        </View>
      </View>

      <View style={styles.section}>
        <TouchableOpacity style={styles.menuItem}>
          <Ionicons name="person-outline" size={24} color="#e94560" />
          <Text style={styles.menuText}>Edit Profile</Text>
          <Ionicons name="chevron-forward" size={20} color="#0f3460" />
        </TouchableOpacity>
        <TouchableOpacity style={styles.menuItem}>
          <Ionicons name="shield-checkmark-outline" size={24} color="#e94560" />
          <Text style={styles.menuText}>Safety Contacts</Text>
          <Ionicons name="chevron-forward" size={20} color="#0f3460" />
        </TouchableOpacity>
        <TouchableOpacity style={styles.menuItem}>
          <Ionicons name="calendar-outline" size={24} color="#e94560" />
          <Text style={styles.menuText}>Labor Roster</Text>
          <Ionicons name="chevron-forward" size={20} color="#0f3460" />
        </TouchableOpacity>
        <TouchableOpacity style={styles.menuItem}>
          <Ionicons name="card-outline" size={24} color="#e94560" />
          <Text style={styles.menuText}>Bump History</Text>
          <Ionicons name="chevron-forward" size={20} color="#0f3460" />
        </TouchableOpacity>
      </View>

      <TouchableOpacity style={styles.logout} onPress={handleLogout}>
        <Ionicons name="log-out-outline" size={24} color="#e94560" />
        <Text style={styles.logoutText}>Logout</Text>
      </TouchableOpacity>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#1a1a2e' },
  header: { alignItems: 'center', padding: 40, borderBottomWidth: 1, borderBottomColor: '#0f3460' },
  avatar: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: '#e94560',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 15,
  },
  initials: { color: '#fff', fontSize: 32, fontWeight: 'bold' },
  name: { color: '#fff', fontSize: 24, fontWeight: 'bold' },
  phone: { color: '#95a5a6', fontSize: 14, marginTop: 4 },
  stats: { flexDirection: 'row', marginTop: 25, width: '100%', justifyContent: 'center' },
  statItem: { alignItems: 'center', flex: 1 },
  statVal: { color: '#fff', fontSize: 18, fontWeight: 'bold' },
  statLabel: { color: '#95a5a6', fontSize: 11, marginTop: 2 },
  divider: { width: 1, height: '100%', backgroundColor: '#0f3460' },
  section: { marginTop: 20 },
  menuItem: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 18,
    backgroundColor: '#16213e',
    marginBottom: 1,
  },
  menuText: { flex: 1, color: '#fff', fontSize: 16, marginLeft: 15 },
  logout: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 18,
    marginTop: 40,
    justifyContent: 'center',
  },
  logoutText: { color: '#e94560', fontSize: 16, fontWeight: 'bold', marginLeft: 10 },
});
