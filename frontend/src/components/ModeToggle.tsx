import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { useAppStore } from '../store/appStore';
import { UserMode } from '../types';

export const ModeToggle = () => {
  const { mode, setMode } = useAppStore();

  return (
    <View style={styles.container}>
      <TouchableOpacity
        style={[styles.button, mode === UserMode.C2C && styles.activeButton]}
        onPress={() => setMode(UserMode.C2C)}
      >
        <Text style={[styles.text, mode === UserMode.C2C && styles.activeText]}>🏠 Everyday</Text>
      </TouchableOpacity>
      <TouchableOpacity
        style={[styles.button, mode === UserMode.B2B && styles.activeButton]}
        onPress={() => setMode(UserMode.B2B)}
      >
        <Text style={[styles.text, mode === UserMode.B2B && styles.activeText]}>🏗️ Contractor</Text>
      </TouchableOpacity>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    backgroundColor: '#16213e',
    borderRadius: 25,
    padding: 4,
    margin: 10,
    alignSelf: 'center',
    borderWidth: 1,
    borderColor: '#0f3460',
  },
  button: {
    paddingVertical: 8,
    paddingHorizontal: 16,
    borderRadius: 20,
  },
  activeButton: {
    backgroundColor: '#e94560',
  },
  text: {
    color: '#95a5a6',
    fontWeight: '600',
    fontSize: 14,
  },
  activeText: {
    color: '#ffffff',
  },
});
