import { Tabs } from "expo-router";
import React, { useEffect, useMemo, useState } from "react";
import AsyncStorage from "@react-native-async-storage/async-storage";

import { HapticTab } from "@/components/haptic-tab";
import { Ionicons } from "@expo/vector-icons";

export function IconSymbol({ name, size, color }) {
  return <Ionicons name={name as any} size={size} color={color} />;
}

type TabConfig = {
  name: string;
  title: string;
  iconName: string;
};

type RoleTabs = Record<string, TabConfig[]>;

export default function TabLayout() {
  const [userType, setUserType] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  // ✅ Fetch userType once
  useEffect(() => {
    const getType = async () => {
      const storedType = await AsyncStorage.getItem("userType");

      if (storedType) {
        setUserType(storedType.toLowerCase()); // normalize
      }

      setLoading(false);
    };

    getType();
  }, []);

  const tabs: RoleTabs = useMemo(() => ({
    student: [
      { name: "home", title: "Home", iconName: "home" },
      { name: "[workTab]", title: "Work", iconName: "document-text" },
      { name: "class", title: "Class", iconName: "people" },
      { name: "result", title: "Result", iconName: "bar-chart" },
      { name: "profile", title: "Profile", iconName: "person-circle" },
    ],

    teacher: [
      { name: "home", title: "Home", iconName: "home" },
      { name: "class", title: "Attendance", iconName: "checkmark-circle" },
      { name: "[workTab]", title: "Work", iconName: "document-text" },
      { name: "result", title: "Complaint", iconName: "chatbubble-ellipses" },
      { name: "profile", title: "Profile", iconName: "person-circle" },
    ],

    principal: [
      { name: "home", title: "Dashboard", iconName: "speedometer" },
      { name: "[workTab]", title: "Directory", iconName: "people" },
      { name: "class", title: "Fees", iconName: "cash" },
      { name: "result", title: "Connect", iconName: "chatbubbles" },
      { name: "profile", title: "Profile", iconName: "person-circle" },
    ],
    parent: [
      { name: "home", title: "Home", iconName: "home" },
      { name: "class", title: "Fees", iconName: "cash" },
      { name: "result", title: "Report", iconName: "document-text" },
      { name: "[workTab]", title: "Notice", iconName: "notifications" },
      { name: "profile", title: "Profile", iconName: "person-circle" },
    ],

    public: [
      { name: "home", title: "Leads", iconName: "people" },
      { name: "[workTab]", title: "Create", iconName: "add-circle" },
      { name: "class", title: "Applications", iconName: "search" },
      { name: "result", title: "Logs", iconName: "time" },
      { name: "profile", title: "Profile", iconName: "person-circle" },
    ],
  }), []);

  if (loading || !userType) {
    return null;
  }

  if (!tabs[userType]) {
    return null;
  }

  return (
    <Tabs
      screenOptions={{
        headerShown: false,

        tabBarActiveTintColor: "#2563EB",
        tabBarInactiveTintColor: "#94A3B8",

        tabBarStyle: {
          backgroundColor: "#ffffff",
          height: 65,
          paddingBottom: 8,
          paddingTop: 6,
          borderTopWidth: 0,
          elevation: 10,
          shadowColor: "#000",
          shadowOpacity: 0.08,
          shadowRadius: 8,
          
        },

        tabBarLabelStyle: {
          fontSize: 12,
          fontWeight: "600",
        },

        tabBarButton: HapticTab,
      }}
    >
      {tabs[userType].map((tab) => (
        <Tabs.Screen
          key={tab.name}
          name={tab.name}
          options={{
            title: tab.title,
            tabBarIcon: ({ color }) => (
              <IconSymbol size={26} name={tab.iconName} color={color} />
            ),
          }}
        />
      ))}
    </Tabs>
  );
}