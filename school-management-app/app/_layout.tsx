import { DarkTheme, DefaultTheme, ThemeProvider } from '@react-navigation/native';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { Provider } from "react-redux"
import 'react-native-reanimated';

import ToastManager, { Toast } from 'toastify-react-native'
import { useColorScheme } from '@/hooks/use-color-scheme';
import { store } from '@/redux/store';


export const unstable_settings = {
  anchor: '(tabs)',
};

export default function RootLayout() {
  const colorScheme = useColorScheme();

  return (
    

      <ThemeProvider value={colorScheme !== 'dark' ? DarkTheme : DefaultTheme}>
        <Provider store={store}>

          <Stack>
            <Stack.Screen name="index" options={{ headerShown: false }} />
            <Stack.Screen name="login" options={{ headerShown: false }} />
            <Stack.Screen name="forgotPassword" options={{ headerShown: false }} />
            <Stack.Screen name="(drawer)" options={{ headerShown: false }} />
            <Stack.Screen name="[communicationId]" options={{ headerShown: false }} />
            <Stack.Screen name='selectClasses' options={{ headerShown: false }} />
          </Stack>
        </Provider>
        <ToastManager />
        <StatusBar style="auto" />
      </ThemeProvider>
   
  );
}
