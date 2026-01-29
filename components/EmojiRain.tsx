// components/EmojiRain.tsx (ชื่อไฟล์ใหม่)
import React, { useEffect } from 'react';
import { View, StyleSheet, Dimensions, Text } from 'react-native';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withTiming,
  withDelay,
  withRepeat,
  Easing,
  cancelAnimation
} from 'react-native-reanimated';

const { height: SCREEN_HEIGHT, width: SCREEN_WIDTH } = Dimensions.get('window');

// รับค่า emojiChar เข้ามา
const SingleEmoji = ({ delay, startX, emojiChar }: { delay: number; startX: number; emojiChar: string }) => {
  const translateY = useSharedValue(-100);
  const rotate = useSharedValue(0);

  useEffect(() => {
    translateY.value = withDelay(
      delay,
      withRepeat(
        withTiming(SCREEN_HEIGHT + 100, {
          duration: 1500 + Math.random() * 1000,
          easing: Easing.linear,
        }),
        -1
      )
    );

    // ให้หมุนๆ นิดหน่อย
    rotate.value = withRepeat(
        withTiming(360, { duration: 2000 + Math.random() * 1000, easing: Easing.linear }), 
        -1
    );
    
    return () => {
        cancelAnimation(translateY);
        cancelAnimation(rotate);
    };
  }, []);

  const style = useAnimatedStyle(() => ({
    transform: [
      { translateY: translateY.value },
      { translateX: startX },
      { rotateZ: `${rotate.value}deg` } // เปลี่ยนเป็นหมุนแนว Z (หมุนติ้วๆ) จะเหมาะกับ emoji ทั่วไปมากกว่า
    ],
  }));

  return (
    <Animated.View style={[styles.emojiContainer, style]}>
      {/* แสดงผล Emoji ที่รับมา */}
      <Text style={styles.emojiText}>{emojiChar}</Text>
    </Animated.View>
  );
};

// Component หลัก รับ prop ชื่อ emoji
export const EmojiRain = ({ emoji }: { emoji: string }) => {
  // สร้างสัก 40 อันกำลังดี
  const items = Array(40).fill(0).map((_, i) => ({
    id: i,
    startX: Math.random() * SCREEN_WIDTH,
    delay: Math.random() * 2000,
  }));

  return (
    <View style={StyleSheet.absoluteFill} pointerEvents="none">
      {items.map((item) => (
        <SingleEmoji key={item.id} delay={item.delay} startX={item.startX} emojiChar={emoji} />
      ))}
    </View>
  );
};

const styles = StyleSheet.create({
  emojiContainer: {
    position: 'absolute',
    top: 0,
    left: 0,
  },
  emojiText: {
    fontSize: 35, 
  },
});