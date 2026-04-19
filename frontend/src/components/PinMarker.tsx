import React from 'react';
import { View, StyleSheet } from 'react-native';
import { Marker, Callout, Circle } from 'react-native-maps';
import { Pin, PinType } from '../types';
import { Text } from 'react-native';

interface Props {
  pin: Pin;
  onPress: () => void;
}

export const PinMarker = ({ pin, onPress }: Props) => {
  const isNeed = pin.type === PinType.I_NEED;
  const color = isNeed ? '#e94560' : '#4ecca3';

  return (
    <>
      <Marker
        coordinate={{ latitude: pin.latitude, longitude: pin.longitude }}
        onPress={onPress}
        tracksViewChanges={false}
      >
        <View style={[styles.marker, { borderColor: color }]}>
          <View style={[styles.dot, { backgroundColor: color }]} />
          {pin.isUrgent && <View style={[styles.glow, { backgroundColor: color }]} />}
        </View>
        <Callout tooltip>
          <View style={styles.callout}>
            <Text style={styles.calloutTitle}>{pin.title}</Text>
            <Text style={styles.calloutSub}>
              {pin.category} • {pin.distance_km?.toFixed(1)}km
            </Text>
          </View>
        </Callout>
      </Marker>
      <Circle
        center={{ latitude: pin.latitude, longitude: pin.longitude }}
        radius={pin.radiusKm * 1000}
        fillColor={`${color}15`}
        strokeColor={`${color}30`}
        strokeWidth={1}
      />
    </>
  );
};

const styles = StyleSheet.create({
  marker: {
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: '#1a1a2e',
    borderWidth: 2,
    justifyContent: 'center',
    alignItems: 'center',
  },
  dot: {
    width: 10,
    height: 10,
    borderRadius: 5,
  },
  glow: {
    position: 'absolute',
    width: 30,
    height: 30,
    borderRadius: 15,
    opacity: 0.3,
    zIndex: -1,
  },
  callout: {
    backgroundColor: '#16213e',
    padding: 10,
    borderRadius: 8,
    width: 150,
    borderWidth: 1,
    borderColor: '#0f3460',
  },
  calloutTitle: {
    color: '#fff',
    fontWeight: 'bold',
    fontSize: 12,
  },
  calloutSub: {
    color: '#95a5a6',
    fontSize: 10,
    marginTop: 2,
  },
});
