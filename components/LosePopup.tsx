// components/LosePopup.tsx
import React, { useEffect } from 'react';
import { View, StyleSheet, Modal, Image } from 'react-native'; // เพิ่ม Image
import Animated, { 
    useSharedValue, 
    useAnimatedStyle, 
    withTiming,
    runOnJS
} from 'react-native-reanimated';
import { EmojiRain } from './EmojiRain';

// 1. เรียกไฟล์รูปภาพเข้ามา (ต้องมีไฟล์นี้ใน assets นะครับ)
const loseMemeImage = require('../assets/lose-meme.jpg');

interface LosePopupProps {
  visible: boolean;
  onClose: () => void;
}

export const LosePopup: React.FC<LosePopupProps> = ({ visible, onClose }) => {
  // เปลี่ยนจาก Scale/Rotate เป็น Opacity (ความโปร่งใส) เพื่อทำ Effect จางหาย
  const opacity = useSharedValue(1);

  useEffect(() => {
    if (visible) {
      // เริ่มต้นที่ชัดสุด (1)
      opacity.value = 1;

      // ค่อยๆ จางลงจนเหลือ 0 ในเวลา 3 วินาที (3000ms)
      opacity.value = withTiming(0, { duration: 2000 }, (finished) => {
        if (finished) {
          // เมื่อจบ Animation ให้สั่งปิด Popup อัตโนมัติ
          runOnJS(onClose)();
        }
      });
    }
  }, [visible]);

  const animatedStyle = useAnimatedStyle(() => ({
    opacity: opacity.value,
  }));

  return (
    <Modal transparent visible={visible} animationType="none">
      <View style={styles.overlay}>
        
        {/* 2. ยังคงฝนน้ำตาไว้ เพื่อความเศร้า x2 */}
        {visible && <EmojiRain emoji="😭" />}

        {/* 3. แสดงรูปภาพ Meme แทนการ์ดข้อความเดิม */}
        <Animated.Image 
          source={loseMemeImage}
          style={[styles.memeImage, animatedStyle]}
          resizeMode="contain"
        />

      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.8)', // พื้นหลังมืดลงหน่อยเพื่อให้เห็นภาพชัด
    justifyContent: 'center',
    alignItems: 'center',
  },
  memeImage: {
    width: '90%',  // กว้างเกือบเต็มจอ
    height: '60%', // สูงพอประมาณ
  },
  // ลบ style ของการ์ดข้อความเดิมออก (popupCard, title, btn ฯลฯ) เพราะไม่ได้ใช้แล้ว
});