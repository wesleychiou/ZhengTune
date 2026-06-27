import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useTunerStore } from '@/store/useTunerStore';

export default function RootLayout() {
  const darkMode = useTunerStore((s) => s.darkMode);

  return (
    <>
      <StatusBar style={darkMode ? 'light' : 'dark'} />
      <Stack screenOptions={{ headerShown: false }}>
        <Stack.Screen name="(tabs)" />
      </Stack>
    </>
  );
}
