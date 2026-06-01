import React, { useEffect } from "react";
import { View, Text, Pressable } from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import "../global.css";
import { useRouter } from "expo-router";
import { RenderIcon } from "@/components/icons/iconFunction";
import AsyncStorage from "@react-native-async-storage/async-storage";
import 'react-native-url-polyfill/auto'
import 'react-native-get-random-values'

const Index = () => {
  const router = useRouter();


  const options = [
    { label: "Teacher", type: "teacher", icon: "chalkboard-teacher", lib: "FontAwesome5" },
    { label: "Student", type: "student", icon: "school", lib: "Ionicons" },
    { label: "Principal", type: "principal", icon: "admin-panel-settings", lib: "MaterialIcons" },
    { label: "Parent", type: "parent", icon: "people", lib: "Ionicons" },
    { label: "Public / Admissions", type: "public", icon: "public", lib: "MaterialIcons" },
  ];






  return (



    <View className="flex-1 bg-white justify-center items-center">
      <LinearGradient
        colors={["#e34622", "#f88134"]}
        start={{ x: 1, y: 1 }}
        end={{ x: 0, y: 0 }}
        style={{
          flex: 1,
          justifyContent: "center",
          alignItems: "center",
          gap: 30,
          width: "100%",
        }}
      >
        {/* HEADER */}
        <View className="items-center gap-4">
          <View className="bg-white p-6 rounded-3xl shadow-lg">
            <RenderIcon item={{ icon: "school", lib: "FontAwesome5" }} size={32} color="#e34622" />
          </View>

          <Text className="text-white text-2xl font-bold tracking-wide">
            The Arch School
          </Text>

          <Text className="text-white/90 text-sm font-semibold tracking-widest">
            SELECT USER TYPE
          </Text>
        </View>

        {/* OPTIONS */}
        <View className="flex-row flex-wrap justify-center gap-4 px-4">
          {options.map((item, index) => (
            <Pressable
              key={index}
              onPress={async () => {

                await AsyncStorage.setItem("userType", item.type);
                router.replace("/login");
              }}
              className="bg-white rounded-2xl px-6 py-5 w-[140px] items-center justify-center shadow-md active:scale-95"
            >
              {<RenderIcon item={item} size={36} />}
              <Text className="mt-3 text-slate-700 text-xs font-semibold text-center">
                {item.label}
              </Text>
            </Pressable>
          ))}
        </View>

        {/* FOOTER */}
        <Text className="text-white/80 text-sm absolute bottom-6">
          v1.0.0 • School Management System
        </Text>
      </LinearGradient>
    </View>


  );
};

export default Index;