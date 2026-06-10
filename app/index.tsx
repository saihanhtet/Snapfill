import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { useGameStore } from '@/store/gameStore';
import { COLORS } from '@/lib/constants';
import { BannerAdFooter } from '@/components/BannerAdFooter';

export default function HomeScreen() {
  const router = useRouter();
  const highScore = useGameStore(s => s.highScore);
  const newGame = useGameStore(s => s.newGame);

  const handlePlay = () => {
    newGame();
    router.push('/game');
  };

  return (
    <View style={styles.root}>
      <SafeAreaView style={styles.safeArea}>
        <View style={styles.content}>
          <Text style={styles.title}>SNAPFILL</Text>
          <Text style={styles.subtitle}>BLOCK PUZZLE</Text>
          {highScore > 0 && (
            <View style={styles.hsRow}>
              <Text style={styles.hsCrown}>♛</Text>
              <Text style={styles.hs}>{highScore}</Text>
            </View>
          )}
        </View>
        <TouchableOpacity style={styles.playBtn} onPress={handlePlay} activeOpacity={0.8}>
          <Text style={styles.playText}>PLAY</Text>
        </TouchableOpacity>
      </SafeAreaView>
      <BannerAdFooter />
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: COLORS.bg,
  },
  safeArea: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  content: {
    alignItems: 'center',
    marginBottom: 64,
  },
  title: {
    color: COLORS.text,
    fontSize: 44,
    fontWeight: '900',
    letterSpacing: 7,
    marginBottom: 8,
  },
  subtitle: {
    color: COLORS.subText,
    fontSize: 13,
    fontWeight: '700',
    letterSpacing: 4,
    marginBottom: 28,
  },
  hsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  hsCrown: {
    color: COLORS.gold,
    fontSize: 20,
  },
  hs: {
    color: COLORS.gold,
    fontSize: 24,
    fontWeight: '800',
    letterSpacing: 1,
  },
  playBtn: {
    backgroundColor: '#4A4AFF',
    borderRadius: 20,
    paddingVertical: 18,
    paddingHorizontal: 88,
  },
  playText: {
    color: '#FFF',
    fontWeight: '900',
    fontSize: 20,
    letterSpacing: 5,
  },
});
