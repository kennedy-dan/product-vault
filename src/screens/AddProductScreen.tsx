// src/screens/AddProductScreen.tsx

import React, { useState, useRef } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  Image,
  ScrollView,
  Alert,
  KeyboardAvoidingView,
  Platform,
  Animated,
  StyleSheet,
  StatusBar,
  ActivityIndicator,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import * as ImagePicker from 'expo-image-picker';
import { Ionicons } from '@expo/vector-icons';
import { useAppDispatch, useAppSelector } from '../store/hooks';
import { addProduct } from '../store/slices/productSlice';
import { Product } from '../types/product';

export const AddProductScreen: React.FC = () => {
  const router = useRouter();
  const dispatch = useAppDispatch();
  const { items, maxLimit } = useAppSelector((state) => state.products);

  const [name, setName] = useState('');
  const [price, setPrice] = useState('');
  const [photoUri, setPhotoUri] = useState<string | null>(null);
  const [isPickingImage, setIsPickingImage] = useState(false);
  const [nameError, setNameError] = useState('');
  const [priceError, setPriceError] = useState('');
  const [photoError, setPhotoError] = useState('');

  const imageScaleAnim = useRef(new Animated.Value(0)).current;
  const checkAnim = useRef(new Animated.Value(0)).current;

  const pickImage = async () => {
    setIsPickingImage(true);
    try {
      const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
      if (status !== 'granted') {
        Alert.alert(
          'Permission Required',
          'Please allow access to your photo library to select a product image.'
        );
        return;
      }

      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ImagePicker.MediaTypeOptions.Images,
        allowsEditing: true,
        aspect: [1, 1],
        quality: 0.8,
      });

      if (!result.canceled && result.assets[0]) {
        setPhotoUri(result.assets[0].uri);
        setPhotoError('');
        Animated.spring(imageScaleAnim, {
          toValue: 1,
          tension: 60,
          friction: 6,
          useNativeDriver: true,
        }).start();
      }
    } finally {
      setIsPickingImage(false);
    }
  };

  const takePhoto = async () => {
    setIsPickingImage(true);
    try {
      const { status } = await ImagePicker.requestCameraPermissionsAsync();
      if (status !== 'granted') {
        Alert.alert('Permission Required', 'Please allow camera access.');
        return;
      }

      const result = await ImagePicker.launchCameraAsync({
        allowsEditing: true,
        aspect: [1, 1],
        quality: 0.8,
      });

      if (!result.canceled && result.assets[0]) {
        setPhotoUri(result.assets[0].uri);
        setPhotoError('');
        Animated.spring(imageScaleAnim, {
          toValue: 1,
          tension: 60,
          friction: 6,
          useNativeDriver: true,
        }).start();
      }
    } finally {
      setIsPickingImage(false);
    }
  };

  const showImageOptions = () => {
    Alert.alert('Add Product Photo', 'Choose a source', [
      { text: 'Camera', onPress: takePhoto },
      { text: 'Photo Library', onPress: pickImage },
      { text: 'Cancel', style: 'cancel' },
    ]);
  };

  const validate = (): boolean => {
    let valid = true;
    if (!name.trim()) {
      setNameError('Product name is required');
      valid = false;
    } else {
      setNameError('');
    }
    
    const priceNum = parseFloat(price.replace(/,/g, ''));
    if (!price.trim() || isNaN(priceNum) || priceNum <= 0) {
      setPriceError('Enter a valid price greater than 0');
      valid = false;
    } else {
      setPriceError('');
    }
    
    if (!photoUri) {
      setPhotoError('Product photo is required');
      valid = false;
    } else {
      setPhotoError('');
    }
    
    return valid;
  };

  const handleSubmit = () => {
    if (!validate()) return;
    if (items.length >= maxLimit) {
      Alert.alert('Limit Reached', `You can only add up to ${maxLimit} products.`);
      return;
    }

    const newProduct: Product = {
      id: Date.now().toString(),
      name: name.trim(),
      price: parseFloat(price.replace(/,/g, '')),
      photoUri,
      createdAt: new Date().toISOString(),
    };

    dispatch(addProduct(newProduct));
    router.back();
  };

  const formatPrice = (text: string) => {
    const cleaned = text.replace(/[^0-9.]/g, '');
    setPrice(cleaned);
  };

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="dark-content" backgroundColor="#F8F9FE" />

      {/* Navigation Header */}
      <View style={styles.navHeader}>
        <TouchableOpacity style={styles.backButton} onPress={() => router.back()}>
          <Ionicons name="arrow-back" size={22} color="#1A1A2E" />
        </TouchableOpacity>
        <Text style={styles.navTitle}>Add Product</Text>
        <View style={styles.stepBadge}>
          <Text style={styles.stepText}>{items.length + 1}/{maxLimit}</Text>
        </View>
      </View>

      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={styles.flex}
      >
        <ScrollView
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
        >
          {/* Photo Picker */}
          <View style={styles.section}>
            <Text style={styles.sectionLabel}>Product Photo *</Text>
            <TouchableOpacity 
              style={[
                styles.photoPicker, 
                photoError ? styles.photoPickerError : null
              ]} 
              onPress={showImageOptions} 
              activeOpacity={0.8}
            >
              {isPickingImage ? (
                <ActivityIndicator size="large" color="#4ECDC4" />
              ) : photoUri ? (
                <Animated.View style={{ transform: [{ scale: imageScaleAnim }] }}>
                  <Image source={{ uri: photoUri }} style={styles.selectedImage} />
                  <View style={styles.editOverlay}>
                    <Ionicons name="camera" size={20} color="#FFF" />
                  </View>
                </Animated.View>
              ) : (
                <View style={styles.photoPlaceholder}>
                  <Ionicons name="camera-outline" size={36} color="#4ECDC4" />
                  <Text style={styles.photoHint}>Tap to add photo</Text>
                </View>
              )}
            </TouchableOpacity>
            {photoError && (
              <Text style={styles.errorText}>
                <Ionicons name="alert-circle-outline" size={11} /> {photoError}
              </Text>
            )}
          </View>

          {/* Name Input */}
          <View style={styles.section}>
            <Text style={styles.sectionLabel}>Product Name *</Text>
            <View style={[styles.inputWrapper, nameError ? styles.inputError : null]}>
              <Ionicons name="pricetag-outline" size={18} color="#999" style={styles.inputIcon} />
              <TextInput
                style={styles.input}
                placeholder="e.g. Wireless Headphones"
                placeholderTextColor="#BBBBBB"
                value={name}
                onChangeText={(text) => {
                  setName(text);
                  if (text.trim()) setNameError('');
                }}
                returnKeyType="next"
                maxLength={50}
              />
              {name.length > 0 && (
                <TouchableOpacity onPress={() => setName('')}>
                  <Ionicons name="close-circle" size={18} color="#CCC" />
                </TouchableOpacity>
              )}
            </View>
            {nameError ? (
              <Text style={styles.errorText}>
                <Ionicons name="alert-circle-outline" size={11} /> {nameError}
              </Text>
            ) : (
              <Text style={styles.charCount}>{name.length}/50 characters</Text>
            )}
          </View>

          {/* Price Input */}
          <View style={styles.section}>
            <Text style={styles.sectionLabel}>Price (₦) *</Text>
            <View style={[styles.inputWrapper, priceError ? styles.inputError : null]}>
              <Text style={styles.currencySymbol}>₦</Text>
              <TextInput
                style={styles.input}
                placeholder="0.00"
                placeholderTextColor="#BBBBBB"
                value={price}
                onChangeText={formatPrice}
                keyboardType="decimal-pad"
                returnKeyType="done"
              />
            </View>
            {priceError ? (
              <Text style={styles.errorText}>
                <Ionicons name="alert-circle-outline" size={11} /> {priceError}
              </Text>
            ) : price ? (
              <Text style={styles.pricePreview}>
                = ₦{parseFloat(price || '0').toLocaleString()}
              </Text>
            ) : null}
          </View>

          {/* Submit Button */}
          <TouchableOpacity style={styles.submitButton} onPress={handleSubmit} activeOpacity={0.85}>
            <Ionicons name="cloud-upload-outline" size={20} color="#FFF" />
            <Text style={styles.submitText}>Upload Product</Text>
          </TouchableOpacity>

          {/* Info note */}
          <Text style={styles.infoNote}>
            {maxLimit - items.length - 1 > 0
              ? `After this, you'll have ${maxLimit - items.length - 1} more slot${maxLimit - items.length - 1 !== 1 ? 's' : ''} remaining`
              : items.length < maxLimit
              ? "This will be your last product slot!"
              : ''}
          </Text>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  flex: { flex: 1 },
  container: {
    flex: 1,
    backgroundColor: '#F8F9FE',
  },
  navHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 14,
  },
  backButton: {
    width: 40,
    height: 40,
    borderRadius: 12,
    backgroundColor: '#FFFFFF',
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 8,
    elevation: 3,
  },
  navTitle: {
    flex: 1,
    fontSize: 20,
    fontWeight: '800',
    color: '#1A1A2E',
    marginLeft: 14,
    letterSpacing: -0.3,
  },
  stepBadge: {
    backgroundColor: '#1A1A2E',
    paddingHorizontal: 12,
    paddingVertical: 5,
    borderRadius: 20,
  },
  stepText: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '700',
  },
  scrollContent: {
    padding: 20,
    paddingBottom: 60,
  },
  section: {
    marginBottom: 22,
  },
  sectionLabel: {
    fontSize: 13,
    fontWeight: '700',
    color: '#555',
    marginBottom: 8,
    letterSpacing: 0.5,
    textTransform: 'uppercase',
  },
  photoPicker: {
    height: 160,
    borderRadius: 20,
    backgroundColor: '#FFFFFF',
    borderWidth: 2,
    borderColor: '#E8F8F7',
    borderStyle: 'dashed',
    justifyContent: 'center',
    alignItems: 'center',
    overflow: 'hidden',
    shadowColor: '#4ECDC4',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.08,
    shadowRadius: 12,
    elevation: 3,
  },
  photoPickerError: {
    borderColor: '#FF6B6B',
    borderWidth: 2,
  },
  photoPlaceholder: {
    alignItems: 'center',
    gap: 6,
  },
  photoHint: {
    fontSize: 15,
    fontWeight: '600',
    color: '#4ECDC4',
  },
  photoSubhint: {
    fontSize: 11,
    color: '#FF6B6B',
    fontWeight: '600',
  },
  selectedImage: {
    width: 160,
    height: 160,
    borderRadius: 18,
  },
  editOverlay: {
    position: 'absolute',
    bottom: 8,
    right: 8,
    backgroundColor: 'rgba(0,0,0,0.55)',
    width: 32,
    height: 32,
    borderRadius: 16,
    justifyContent: 'center',
    alignItems: 'center',
  },
  inputWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderRadius: 14,
    borderWidth: 1.5,
    borderColor: '#EBEBEB',
    paddingHorizontal: 14,
    paddingVertical: 4,
    gap: 10,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.04,
    shadowRadius: 8,
    elevation: 2,
  },
  inputError: {
    borderColor: '#FF6B6B',
  },
  inputIcon: {
    marginRight: 2,
  },
  currencySymbol: {
    fontSize: 18,
    fontWeight: '700',
    color: '#4ECDC4',
  },
  input: {
    flex: 1,
    fontSize: 16,
    color: '#1A1A2E',
    paddingVertical: 14,
    fontWeight: '500',
  },
  errorText: {
    fontSize: 12,
    color: '#FF6B6B',
    marginTop: 5,
    marginLeft: 4,
  },
  charCount: {
    fontSize: 11,
    color: '#CCC',
    marginTop: 5,
    marginLeft: 4,
  },
  pricePreview: {
    fontSize: 12,
    color: '#4ECDC4',
    fontWeight: '600',
    marginTop: 5,
    marginLeft: 4,
  },
  submitButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
    backgroundColor: '#1A1A2E',
    paddingVertical: 18,
    borderRadius: 16,
    marginTop: 8,
    shadowColor: '#1A1A2E',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.3,
    shadowRadius: 16,
    elevation: 8,
  },
  submitText: {
    color: '#FFFFFF',
    fontSize: 17,
    fontWeight: '800',
    letterSpacing: 0.3,
  },
  infoNote: {
    textAlign: 'center',
    fontSize: 12,
    color: '#BBBBBB',
    marginTop: 14,
    lineHeight: 18,
  },
});