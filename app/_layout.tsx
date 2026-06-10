import { useEffect } from 'react';
import { Stack } from 'expo-router';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { SQLiteProvider, useSQLiteContext } from 'expo-sqlite';
import { StatusBar } from 'expo-status-bar';
import 'react-native-reanimated';
import { initDatabase } from '@/lib/database';
import { useGameStore } from '@/store/gameStore';

function RootInit() {
  const db = useSQLiteContext();
  const storeDb = useGameStore(s => s.db);
  const init = useGameStore(s => s.init);
  useEffect(() => {
    if (!storeDb) init(db);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  return null;
}

export default function RootLayout() {
  return (
    <GestureHandlerRootView style={{ flex: 1, backgroundColor: '#0D0D1A' }}>
      <SafeAreaProvider>
      <StatusBar style="light" translucent />
      <SQLiteProvider databaseName="snapfill.db" onInit={initDatabase}>
        <RootInit />
        <Stack
          screenOptions={{
            headerShown: false,
            contentStyle: { backgroundColor: '#0D0D1A' },
            animation: 'none',
          }}
        >
          <Stack.Screen name="index" options={{ animation: 'none' }} />
          <Stack.Screen name="game" options={{ animation: 'none' }} />
          <Stack.Screen
            name="game-over"
            options={{ presentation: 'transparentModal', animation: 'fade' }}
          />
        </Stack>
      </SQLiteProvider>
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
}
