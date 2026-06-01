import { Stack } from 'expo-router';
import 'react-native-reanimated';



export default function RootLayout() {


  return (

    <Stack
      screenOptions={{
        contentStyle: { backgroundColor: "#F3F4F6" } // same as bg-gray-100
      }}
    >
      <Stack.Screen
        name="workDetail"
        options={{ headerShown: false }}
      />
    </Stack>


  );
}
