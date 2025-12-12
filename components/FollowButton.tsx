import React from 'react';
import { StyleSheet, Text, TouchableOpacity } from 'react-native';
import { useGridStore } from '../state/gridStore';
import { usePriceStore } from '../state/priceStore';

export const FollowButton: React.FC = () => {
  const followLive = useGridStore((state) => state.followLive);
  const setFollowLive = useGridStore((state) => state.setFollowLive);
  const centerToLive = useGridStore((state) => state.centerToLive);
  const getCurrentTimeIndex = usePriceStore((state) => state.getCurrentTimeIndex);
  const getCurrentPriceIndex = usePriceStore((state) => state.getCurrentPriceIndex);

  const handlePress = () => {
    if (!followLive) {
      centerToLive(getCurrentTimeIndex(), getCurrentPriceIndex());
    } else {
      setFollowLive(false);
    }
  };

  return (
    <TouchableOpacity
      style={[styles.button, followLive && styles.buttonActive]}
      onPress={handlePress}
    >
      <Text style={styles.text}>
        {followLive ? '📍 Following' : '🎯 Center Live'}
      </Text>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  button: {
    position: 'absolute',
    bottom: 40,
    right: 20,
    backgroundColor: 'rgba(0, 0, 0, 0.7)',
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderRadius: 25,
    borderWidth: 2,
    borderColor: '#666',
    zIndex: 10,
  },
  buttonActive: {
    borderColor: '#00ff88',
  },
  text: {
    color: '#fff',
    fontSize: 14,
    fontWeight: '600',
  },
});