// src/screens/HomeScreen.tsx

import React from 'react';
import {
  View,
  Text,
  FlatList,
  TouchableOpacity,
  StatusBar,
  StyleSheet,
} from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useAppSelector } from '../store/hooks';
import { ProductCard } from '../components/ProductCard';
import { EmptyState } from '../components/EmptyState';
import { SafeAreaView } from 'react-native-safe-area-context';
import { LimitBanner } from '../components/LimitBanner';

export const HomeScreen: React.FC = () => {
  const router = useRouter();
  const { items, maxLimit, limitReached } = useAppSelector((state) => state.products);
  const canAdd = items.length < maxLimit;

  const handleAddProduct = () => {
    if (!canAdd) return;
    router.push('/add-product');
  };

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="dark-content" backgroundColor="#F8F9FE" />

      {/* Header */}
      <View style={styles.header}>
        <View>
          <Text style={styles.headerTitle}>Product Vault</Text>
          <Text style={styles.headerSubtitle}>
            {items.length} of {maxLimit} products
          </Text>
        </View>
        <View style={styles.slotIndicatorRow}>
          {Array.from({ length: maxLimit }).map((_, i) => (
            <View
              key={i}
              style={[
                styles.slotDot,
                i < items.length ? styles.slotDotFilled : styles.slotDotEmpty,
              ]}
            />
          ))}
        </View>
      </View>

      {/* Limit Banner */}
      <LimitBanner
        visible={items.length >= maxLimit - 1}
        current={items.length}
        max={maxLimit}
      />

      {/* Product List */}
      {items.length === 0 ? (
        <EmptyState />
      ) : (
        <FlatList
          data={items}
          keyExtractor={(item) => item.id}
          renderItem={({ item, index }) => (
            <ProductCard product={item} index={index} />
          )}
          contentContainerStyle={styles.listContent}
          showsVerticalScrollIndicator={false}
        />
      )}

      {/* FAB */}
      <TouchableOpacity
        style={[styles.fab, !canAdd && styles.fabDisabled]}
        onPress={handleAddProduct}
        disabled={!canAdd}
        activeOpacity={0.85}
      >
        <Ionicons
          name={canAdd ? 'add' : 'lock-closed'}
          size={28}
          color="#FFFFFF"
        />
        <Text style={styles.fabText}>
          {canAdd ? 'Add Product' : 'Limit Reached'}
        </Text>
      </TouchableOpacity>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F8F9FE',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingTop: 16,
    paddingBottom: 12,
  },
  headerTitle: {
    fontSize: 28,
    fontWeight: '800',
    color: '#1A1A2E',
    letterSpacing: -0.5,
  },
  headerSubtitle: {
    fontSize: 13,
    color: '#999',
    marginTop: 2,
  },
  slotIndicatorRow: {
    flexDirection: 'row',
    gap: 5,
    alignItems: 'center',
  },
  slotDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
  },
  slotDotFilled: {
    backgroundColor: '#4ECDC4',
  },
  slotDotEmpty: {
    backgroundColor: '#E0E0E0',
  },
  listContent: {
    paddingTop: 8,
    paddingBottom: 120,
  },
  fab: {
    position: 'absolute',
    bottom: 32,
    alignSelf: 'center',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: '#1A1A2E',
    paddingHorizontal: 28,
    paddingVertical: 16,
    borderRadius: 50,
    shadowColor: '#1A1A2E',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.35,
    shadowRadius: 16,
    elevation: 10,
  },
  fabDisabled: {
    backgroundColor: '#999',
    shadowOpacity: 0.1,
  },
  fabText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '700',
    letterSpacing: 0.3,
  },
});
