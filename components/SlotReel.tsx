import React, { useEffect } from 'react';
import { View, Text, StyleSheet } from 'react-native';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withTiming,
  withSequence,
  withSpring,
  Easing,
  runOnJS,
} from 'react-native-reanimated';

const SYMBOL_HEIGHT = 100;
const SYMBOL_WIDTH = 80;

interface SlotReelProps {
  symbols: string[];
  finalIndex: number;
  isSpinning: boolean;
  delay?: number;
  onSpinFinished?: () => void;
}

export const SlotReel: React.FC<SlotReelProps> = ({
  symbols,
  finalIndex,
  isSpinning,
  delay = 0,
  onSpinFinished,
}) => {
  const repeatedSymbols = Array(30).fill(symbols).flat();
  const translateY = useSharedValue(0);

  const animatedStyle = useAnimatedStyle(() => {
    return {
      transform: [{ translateY: translateY.value }],
    };
  });

  useEffect(() => {
    if (isSpinning) {
      translateY.value = withSequence(
        withTiming(SYMBOL_HEIGHT * 0.5, { duration: 150, easing: Easing.cubic }),
        withTiming(-(SYMBOL_HEIGHT * symbols.length * 10), { 
            duration: 1000 + delay * 2, 
            easing: Easing.linear 
        }, () => {
          const finalOffset = - (finalIndex * SYMBOL_HEIGHT) - (symbols.length * 5 * SYMBOL_HEIGHT);
          translateY.value = finalOffset + SYMBOL_HEIGHT; 
          translateY.value = withSpring(
            finalOffset, 
            { damping: 15, stiffness: 150, mass: 0.5 }, 
            (finished) => {
              if (finished && onSpinFinished) {
                runOnJS(onSpinFinished)();
              }
            }
          );
        })
      );
    }
  }, [isSpinning, finalIndex]);

  return (
    <View style={styles.reelContainer}>
      <View style={styles.window}>
        <Animated.View style={[styles.strip, animatedStyle]}>
          {repeatedSymbols.map((symbol, index) => (
            <View key={index} style={styles.symbolContainer}>
              <Text style={styles.symbolText}>{symbol}</Text>
            </View>
          ))}
        </Animated.View>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  reelContainer: {
    width: SYMBOL_WIDTH + 10,
    height: SYMBOL_HEIGHT + 20,
    backgroundColor: '#ecf0f1',
    marginHorizontal: 5,
    justifyContent: 'center',
    alignItems: 'center',
    borderRadius: 8,
    borderWidth: 3,
    borderColor: '#bdc3c7',
    overflow: 'hidden',
  },
  window: { width: SYMBOL_WIDTH, height: SYMBOL_HEIGHT, overflow: 'hidden', alignItems: 'center' },
  strip: { alignItems: 'center' },
  symbolContainer: { height: SYMBOL_HEIGHT, width: SYMBOL_WIDTH, justifyContent: 'center', alignItems: 'center' },
  symbolText: { fontSize: 50, textShadowColor: 'rgba(0,0,0,0.2)', textShadowOffset: { width: 0, height: 2 }, textShadowRadius: 3 },
});