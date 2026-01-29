import React, { useEffect } from 'react';
import { View, Text, StyleSheet, Modal, TouchableOpacity } from 'react-native';
import Animated, { 
    useSharedValue, 
    useAnimatedStyle, 
    withSpring, 
    withSequence,
    withTiming
} from 'react-native-reanimated';
import { EmojiRain } from './EmojiRain';

interface WinPopupProps {
  visible: boolean;
  amount: number;
  onClose: () => void;
}

export const WinPopup: React.FC<WinPopupProps> = ({ visible, amount, onClose }) => {
  const scale = useSharedValue(0);

  useEffect(() => {
    if (visible) {
      scale.value = withSequence(
        withTiming(0, { duration: 0 }), // Reset
        // ✅ ปรับแก้ตรงนี้:
        // stiffness: 300 = ดีดขึ้นมาเร็วมาก
        // damping: 15   = หยุดเร็ว (ไม่เด้งดึ๋งไปมาเยอะ)
        withSpring(1, { stiffness: 300, damping: 15 }) 
      );
    }
  }, [visible]);

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));

  return (
    <Modal transparent visible={visible} animationType="fade">
      <View style={styles.overlay}>
        
        <EmojiRain emoji="💰" />

        <Animated.View style={[styles.popupCard, animatedStyle]}>
          <Text style={styles.title}>🎉 BIG WIN! 🎉</Text>
          <Text style={styles.amount}>+{amount} 💰</Text>
          
          <TouchableOpacity style={styles.collectBtn} onPress={onClose}>
            <Text style={styles.btnText}>COLLECT</Text>
          </TouchableOpacity>
        </Animated.View>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.7)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  popupCard: {
    width: 300,
    padding: 30,
    backgroundColor: '#fff',
    borderRadius: 20,
    alignItems: 'center',
    borderWidth: 5,
    borderColor: '#f1c40f',
    elevation: 10,
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#e67e22',
    marginBottom: 10,
  },
  amount: {
    fontSize: 40,
    fontWeight: 'bold',
    color: '#27ae60',
    marginBottom: 20,
  },
  collectBtn: {
    backgroundColor: '#3498db',
    paddingVertical: 12,
    paddingHorizontal: 40,
    borderRadius: 25,
  },
  btnText: {
    color: 'white',
    fontSize: 18,
    fontWeight: 'bold',
  }
});