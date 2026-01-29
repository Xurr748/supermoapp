// app/_layout.tsx
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { View } from 'react-native';

export default function RootLayout() {
  return (
    <View style={{ flex: 1 }}>
      {/* ซ่อน Status Bar เพื่อความสวยงามในแนวนอน */}
      <StatusBar hidden />
      
      <Stack
        screenOptions={{
          headerShown: false, // ปิด Header Default
          animation: 'fade',
        }}
      >
        <Stack.Screen name="index" />
        <Stack.Screen 
          name="history" 
          options={{ 
            presentation: 'modal', // เปิดแบบ Modal
            animation: 'slide_from_bottom'
          }} 
        />
      </Stack>
    </View>
  );
}