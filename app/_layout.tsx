import { useColorScheme } from '@/hooks/use-color-scheme';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { DarkTheme, DefaultTheme, ThemeProvider } from '@react-navigation/native';
import Constants from 'expo-constants';
import * as Device from 'expo-device';
import * as Notifications from 'expo-notifications';
import { Stack, useRouter } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useEffect } from 'react';
import { Alert, Platform } from 'react-native';
import 'react-native-reanimated';

export const unstable_settings = {
  anchor: '(tabs)',
};

//cau hinh cach hien thi thong bao cho toan bo ung dug
Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldPlaySound: true,
    shouldSetBadge: false,
    shouldVibrate: true,
    shouldShowBanner: true,
    shouldShowList: true,
  }),
});
// xin quyen cua thiet bi
const setupPermissions = async () => {
  const { status } = await Notifications.getPermissionsAsync();
  if (status !== Notifications.PermissionStatus.GRANTED) {
    Alert.alert('Loi', 'Ban da tu choi nhan quyen thong bao.');
    return false;
  }
  return true;
}

// Hàm lấy push token với logic AsyncStorage
async function registerForPushNotificationsAsync() {
  if (Platform.OS === "android") {
    // Tạo channel 'reminders'
    await Notifications.setNotificationChannelAsync("reminders", {
      name: "Nhắc nhở",
      importance: Notifications.AndroidImportance.HIGH,
    });
    
    // Tạo channel 'news'
    await Notifications.setNotificationChannelAsync("news", {
      name: "Tin tức",
      importance: Notifications.AndroidImportance.DEFAULT,
    });
  }

  if (Device.isDevice) {
    const { status: existingStatus } = await Notifications.getPermissionsAsync();
    let finalStatus = existingStatus;
    
    if (existingStatus !== "granted") {
      const { status } = await Notifications.requestPermissionsAsync();
      finalStatus = status;
    }
    
    if (finalStatus !== "granted") {
      Alert.alert('Lỗi', 'Không có quyền gửi thông báo!');
      return;
    }
    
    // Đọc token cũ từ AsyncStorage
    const STORAGE_KEY = '@expo_push_token';
    const oldToken = await AsyncStorage.getItem(STORAGE_KEY);
    
    const projectId =
      Constants?.expoConfig?.extra?.eas?.projectId ??
      Constants?.easConfig?.projectId;
      
    if (!projectId) {
      Alert.alert('Lỗi', 'Project ID không tìm thấy');
      return;
    }
    
    try {
      // Lấy token mới
      const pushTokenString = (
        await Notifications.getExpoPushTokenAsync({
          projectId,
        })
      ).data;
      
      console.log('New token:', pushTokenString);
      
      // So sánh token
      if (oldToken && oldToken === pushTokenString) {
        console.log('Token không thay đổi, không cần cập nhật');
      } else {
        // Token mới hoặc khác -> lưu vào AsyncStorage (giả lập gọi API backend)
        await AsyncStorage.setItem(STORAGE_KEY, pushTokenString);
        console.log('Đã lưu token mới vào AsyncStorage');
        
        // Giả lập gọi API update token cho backend
        console.log('Gọi API update token:', pushTokenString);
      }
      
      return pushTokenString;
    } catch (e: unknown) {
      Alert.alert('Lỗi', `Không thể lấy push token: ${e}`);
    }
  } else {
    Alert.alert('Lỗi', 'Phải chạy trên thiết bị thật!');
  }
}

export default function RootLayout() {
  const colorScheme = useColorScheme();
  const router = useRouter();

  useEffect(() => {
    // Setup permissions và lấy push token với AsyncStorage
    registerForPushNotificationsAsync();

    // Đăng ký listener để xử lý khi tap vào thông báo
    const responseListener = Notifications.addNotificationResponseReceivedListener((response) => {
      const data = response.notification.request.content.data as any;
      
      if (data && data.screen === 'Details' && data.itemId) {
        // Navigate đến DetailsScreen với id từ data
        router.push({
          pathname: '/details',
          params: { id: String(data.itemId) }
        });
      }
    });

    return () => {
      responseListener.remove();
    };
  }, [router]);


  return (
    <ThemeProvider value={colorScheme === 'dark' ? DarkTheme : DefaultTheme}>
      <Stack>
        <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
        <Stack.Screen name="details" options={{ title: 'Chi tiết', presentation: 'card' }} />
        <Stack.Screen name="modal" options={{ presentation: 'modal', title: 'Modal' }} />
      </Stack>
      <StatusBar style="auto" />
    </ThemeProvider>
  );
}
