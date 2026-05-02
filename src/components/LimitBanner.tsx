// src/components/LimitBanner.tsx

import React, { useEffect, useRef } from 'react';
import { View, Text, Animated, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

interface LimitBannerProps {
  visible: boolean;
  current: number;
  max: number;
}

export const LimitBanner: React.FC<LimitBannerProps> = ({ visible, current, max }) => {
  const slideAnim = useRef(new Animated.Value(-100)).current;
  const opacityAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (visible) {
      Animated.parallel([
        Animated.spring(slideAnim, {
          toValue: 0,
          tension: 60,
          friction: 8,
          useNativeDriver: true,
        }),
        Animated.timing(opacityAnim, {
          toValue: 1,
          duration: 300,
          useNativeDriver: true,
        }),
      ]).start();
    } else {
      Animated.parallel([
        Animated.timing(slideAnim, {
          toValue: -100,
          duration: 250,
          useNativeDriver: true,
        }),
        Animated.timing(opacityAnim, {
          toValue: 0,
          duration: 250,
          useNativeDriver: true,
        }),
      ]).start();
    }
  }, [visible]);

  const isAtLimit = current >= max;
  const isWarning = current === max - 1;

  if (!visible && current < max - 1) return null;

  return (
    <Animated.View
      style={[
        styles.banner,
        isAtLimit ? styles.limitBanner : styles.warningBanner,
        { transform: [{ translateY: slideAnim }], opacity: opacityAnim },
      ]}
    >
      <Ionicons
        name={isAtLimit ? 'alert-circle' : 'warning'}
        size={20}
        color={isAtLimit ? '#FF6B6B' : '#F39C12'}
      />
      <View style={styles.textContainer}>
        <Text style={[styles.title, isAtLimit ? styles.limitText : styles.warningText]}>
          {isAtLimit ? '🚫 Product Limit Reached!' : '⚠️ Almost Full'}
        </Text>
        <Text style={styles.subtitle}>
          {isAtLimit
            ? `You've added all ${max} products. Remove one to add more.`
            : `${max - current} slot remaining.`}
        </Text>
      </View>
      <View style={styles.countBadge}>
        <Text style={[styles.countText, isAtLimit ? styles.limitText : styles.warningText]}>
          {current}/{max}
        </Text>
      </View>
    </Animated.View>
  );
};

const styles = StyleSheet.create({
  banner: {
    flexDirection: 'row',
    alignItems: 'center',
    marginHorizontal: 20,
    marginTop: 8,
    marginBottom: 4,
    padding: 14,
    borderRadius: 14,
    borderWidth: 1,
    gap: 10,
  },
  warningBanner: {
    backgroundColor: '#FFFBF0',
    borderColor: '#F39C12',
  },
  limitBanner: {
    backgroundColor: '#FFF5F5',
    borderColor: '#FF6B6B',
  },
  textContainer: {
    flex: 1,
  },
  title: {
    fontSize: 13,
    fontWeight: '700',
    marginBottom: 2,
  },
  subtitle: {
    fontSize: 11,
    color: '#666',
    lineHeight: 15,
  },
  warningText: {
    color: '#F39C12',
  },
  limitText: {
    color: '#FF6B6B',
  },
  countBadge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
  },
  countText: {
    fontSize: 14,
    fontWeight: '800',
  },
});
