import React, { useEffect } from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withSpring,
  withTiming,
} from 'react-native-reanimated';
import { useRouter } from 'expo-router';
import { useGameStore } from '@/store/gameStore';
import { COLORS } from '@/lib/constants';

export default function GameOverScreen() {
  const router = useRouter();
  const score = useGameStore(s => s.score);
  const highScore = useGameStore(s => s.highScore);
  const newGame = useGameStore(s => s.newGame);

  const cardScale = useSharedValue(0.7);
  const bgOpacity = useSharedValue(0);

  useEffect(() => {
    bgOpacity.value = withTiming(1, { duration: 250 });
    cardScale.value = withSpring(1, { damping: 12, stiffness: 180 });
  }, [bgOpacity, cardScale]);

  const handleRestart = () => {
    newGame();
    router.replace('/game');
  };

  const handleHome = () => {
    router.replace('/');
  };

  const isNewHighScore = score > 0 && score === highScore;

  const cardStyle = useAnimatedStyle(() => ({
    transform: [{ scale: cardScale.value }],
  }));
  const bgStyle = useAnimatedStyle(() => ({
    opacity: bgOpacity.value,
  }));

  return (
    <Animated.View style={[styles.overlay, bgStyle]}>
      <Animated.View style={[styles.card, cardStyle]}>
        <Text style={styles.title}>GAME OVER</Text>

        {isNewHighScore && (
          <View style={styles.newHsBadge}>
            <Text style={styles.newHsText}>✦ NEW HIGH SCORE ✦</Text>
          </View>
        )}

        <View style={styles.scoreRow}>
          <View style={styles.scoreBlock}>
            <Text style={styles.scoreLabel}>SCORE</Text>
            <Text style={styles.scoreNumber}>{score}</Text>
          </View>
          <View style={styles.divider} />
          <View style={styles.scoreBlock}>
            <Text style={styles.scoreLabel}>BEST</Text>
            <Text style={styles.scoreNumber}>{highScore}</Text>
          </View>
        </View>

        <TouchableOpacity style={styles.button} onPress={handleRestart} activeOpacity={0.8}>
          <Text style={styles.buttonText}>PLAY AGAIN</Text>
        </TouchableOpacity>

        <TouchableOpacity style={styles.homeBtn} onPress={handleHome} activeOpacity={0.8}>
          <Text style={styles.homeBtnText}>⌂  HOME</Text>
        </TouchableOpacity>
      </Animated.View>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: COLORS.gameover,
    alignItems: 'center',
    justifyContent: 'center',
  },
  card: {
    backgroundColor: '#1A1A35',
    borderRadius: 24,
    padding: 32,
    width: 300,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#333360',
  },
  title: {
    color: COLORS.text,
    fontSize: 28,
    fontWeight: '900',
    letterSpacing: 4,
    marginBottom: 20,
  },
  newHsBadge: {
    backgroundColor: COLORS.gold,
    borderRadius: 20,
    paddingHorizontal: 16,
    paddingVertical: 6,
    marginBottom: 20,
  },
  newHsText: {
    color: '#000',
    fontWeight: '800',
    fontSize: 12,
    letterSpacing: 1,
  },
  scoreRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 28,
  },
  scoreBlock: {
    alignItems: 'center',
    flex: 1,
  },
  scoreLabel: {
    color: COLORS.subText,
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 2,
    marginBottom: 4,
  },
  scoreNumber: {
    color: COLORS.text,
    fontSize: 36,
    fontWeight: '800',
  },
  divider: {
    width: 1,
    height: 48,
    backgroundColor: '#333360',
    marginHorizontal: 16,
  },
  button: {
    backgroundColor: '#4A4AFF',
    borderRadius: 14,
    paddingVertical: 14,
    paddingHorizontal: 40,
    marginBottom: 12,
    width: '100%',
    alignItems: 'center',
  },
  buttonText: {
    color: '#FFF',
    fontWeight: '800',
    fontSize: 16,
    letterSpacing: 2,
  },
  homeBtn: {
    paddingVertical: 10,
  },
  homeBtnText: {
    color: COLORS.subText,
    fontWeight: '700',
    fontSize: 14,
    letterSpacing: 1,
  },
});
