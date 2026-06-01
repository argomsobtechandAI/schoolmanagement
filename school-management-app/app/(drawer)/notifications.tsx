import { View, Text, FlatList, Pressable, ActivityIndicator } from "react-native";
import React, { useEffect, useMemo, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { getMyselfRedux } from "@/redux/getData";
import { Ionicons } from "@expo/vector-icons";
import { apiFunction } from "@/api/apiFunction";
import { updateNotificationApi } from "@/api/apis";
import { Toast } from "toastify-react-native";
import { useRouter } from "expo-router";
import AsyncStorage from "@react-native-async-storage/async-storage";

export default function Notifications() {
  const { myself, parentStudent } = useSelector((state) => state.getData);
  const dispatch = useDispatch();
  const router = useRouter();
  const [userType, setUserType] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchUserType = async () => {
      try {
        const storedType = await AsyncStorage.getItem("userType");

        if (storedType) {
          setUserType(storedType.toLowerCase()); 
        }
      } catch (error) {
        console.log("Error fetching userType:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchUserType();
  }, []); 


 
  useEffect(() => {
    if (!myself) {
      dispatch(getMyselfRedux());
    }
  }, []);

  const notifications = useMemo(()=>{
    if(userType !== "parent"){
      return  myself?.notification || []
    }
    else{
      return [...myself?.notification, ...parentStudent?.notification]
    }

  }, [myself, parentStudent, userType]);

  // ✅ Update all notifications as read
  const updateNotification = async () => {
    if (!myself?.id) return;

    const response = await apiFunction(
      updateNotificationApi,
      [myself?.id],
      {},
      "put",
      true
    );

    if (response?.success) {
      dispatch(getMyselfRedux());
    } else {
      Toast.error("Could not update notification");
    }
  };

  // ✅ Only call update if unread exists
  useEffect(() => {
    if (notifications.some((n) => !n.read)) {
      updateNotification();
    }
  }, []);

  // ✅ Sort Latest First
  const sortedNotifications = useMemo(() => {
    return [...notifications].sort(
      (a, b) => new Date(b.date) - new Date(a.date)
    );
  }, [notifications]);

  const renderItem = ({ item }) => {
    const isUnread = !item.read;

    return (
      <View
        className={`flex-row items-start p-4 mb-4 rounded-2xl shadow-md border-l-4 ${
          isUnread
            ? "bg-indigo-50 border-indigo-600"
            : "bg-gray-100 border-gray-400"
        }`}
      >
        <View className="mr-3 mt-1">
          <Ionicons
            name={isUnread ? "notifications" : "notifications-outline"}
            size={22}
            color={isUnread ? "#4F46E5" : "#6B7280"}
          />
        </View>

        <View className="flex-1">
          <Text
            className={`text-base font-semibold ${
              isUnread ? "text-gray-900" : "text-gray-500"
            }`}
          >
            {item.title}
          </Text>

          <Text className="text-sm text-gray-600 mt-1">
            {item.message}
          </Text>

          <Text className="text-xs text-gray-400 mt-2">
            {new Date(item.date).toLocaleString()}
          </Text>
        </View>
      </View>
    );
  };

   if (loading) {
    return (
      <View className="flex-1 justify-center items-center">
        <ActivityIndicator size="large" color="#2563eb" />
      </View>
    );
  }


  return (
    <View className="flex-1 bg-white">
      
      {/* 🔙 Header with Back Button */}
      <View className="flex-row items-center px-4 pt-4 pb-4 bg-white shadow-sm">
        <Pressable onPress={() => router.back()} className="mr-3">
          <Ionicons name="chevron-back" size={24} color="#111827" />
        </Pressable>
        <Text className="text-xl font-bold text-gray-900">
          Notifications
        </Text>
      </View>

      <View className="flex-1 px-4 pt-4">
        {sortedNotifications.length === 0 ? (
          <View className="flex-1 items-center justify-center">
            <Ionicons
              name="notifications-off-outline"
              size={50}
              color="#D1D5DB"
            />
            <Text className="text-gray-400 mt-4 text-base">
              No notifications yet
            </Text>
          </View>
        ) : (
          <FlatList
            data={sortedNotifications}
            keyExtractor={(_, index) => index.toString()}
            renderItem={renderItem}
            showsVerticalScrollIndicator={false}
            contentContainerStyle={{ paddingBottom: 40 }}
          />
        )}
      </View>
    </View>
  );
}