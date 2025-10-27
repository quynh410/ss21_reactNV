import * as Notifications from "expo-notifications";
import { Alert, Button, Platform, StyleSheet, Text, View } from "react-native";

Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldPlaySound: true,
    shouldSetBadge: true,
    shouldShowBanner: true,
    shouldShowList: true,
  }),
});

async function setupChannels() {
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
}

const sendNavigationNotification = async () => {
  await Notifications.scheduleNotificationAsync({
    content: {
      title: 'Thông báo điều hướng',
      body: 'Tap để xem chi tiết Item 123',
      data: { screen: 'Details', itemId: 123 },
      ...(Platform.OS === 'android' && { channelId: 'reminders' })
    },
    trigger: { seconds: 10 },
  } as any);
  
  Alert.alert('Thành công', 'Thông báo đã được lên lịch. Sau 10 giây, tap vào thông báo để điều hướng.');
};

export default function HomeScreen() {
  return (
    <View style={styles.container}>
      <Text style={styles.title}>Home Screen</Text>
      <Text style={styles.description}>
        Nhấn nút bên dưới để gửi thông báo local với data điều hướng.
        Sau 10 giây, tap vào thông báo để đi đến màn hình chi tiết.
      </Text>
      
      <Button
        title="Gửi thông báo điều hướng"
        onPress={sendNavigationNotification}
      />
    </View>
  );
}

// Setup channels khi module được load
setupChannels();

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    marginBottom: 20,
  },
  description: {
    fontSize: 16,
    textAlign: 'center',
    marginBottom: 30,
    paddingHorizontal: 20,
  },
});