import React, { useCallback, useEffect, useRef, useState } from "react";
import { View, Text, TextInput, Pressable, KeyboardAvoidingView, ScrollView, Platform } from "react-native";
import { Continuebuttons } from "@/components/ui/buttons";
import HomeIcon from "@/components/icons/HomeIcon";
import { useFocusEffect, useRouter } from "expo-router";
import { useSelector } from "react-redux";
import { apiFunction } from "@/api/apiFunction";
import { loginUserApi } from "@/api/apis";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { Toast } from 'toastify-react-native'
import { Ionicons } from "@expo/vector-icons";

const Login = () => {

  const router = useRouter()
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [userType, setUserType] = useState("")
  const [showPassword, setShowPassword] = useState(false)
  const passwordRef = useRef(null);
  const [loading, setLoading] = useState(false)



  useEffect(() => {
    const fetchUserType = async () => {
      const storedType = await AsyncStorage.getItem("userType");
      if (storedType) {
        setUserType(storedType.toLowerCase())
      }
    }
    fetchUserType()
  })

  const loginHandler = async () => {
    setLoading(true)
    const response = await apiFunction(loginUserApi, [], { email, password }, "post", false)
    if (response?.success) {

      if (response?.user?.type?.toLowerCase() !== userType?.toLowerCase()) {
        Toast.error(`User type mismatch. Expected ${userType} but got ${response.user.type}. Please check your credentials.`)
        return;
      }
      if (response.token) {
        await AsyncStorage.setItem("token", response.token)
        setLoading(false)
      }
      if (userType === "teacher") {
        router.replace("/selectClasses")
      } else {
        router.replace("/home")
      }
    } else {
      Toast.error("Login failed. Please check your credentials.")
      setLoading(false)
    }
  }

  return (
    <View className="flex-1 items-center justify-center bg-slate-100 px-4">

      <KeyboardAvoidingView behavior={"padding"} className="w-full max-w-md bg-blue-600 rounded-2xl shadow-2xl overflow-hidden">

        {/* BACK BUTTON */}
        <Pressable onPress={async () => {
          await AsyncStorage.removeItem("userType");
          router.navigate("/")
        }} className="p-4">
          <Text className="text-white text-xl">←</Text>
        </Pressable>

        {/* HEADER */}
        <View className="items-center gap-3 px-6 pb-6">
          <View className="bg-white p-3 rounded-full shadow-md">
            <HomeIcon size={28} color={"blue"} />
          </View>

          <Text className="text-white text-2xl font-bold">
            The Arch School
          </Text>

          <Text className="text-white/90 text-sm font-semibold tracking-wider">
            {userType} Portal
          </Text>
        </View>

        {/* FORM */}
        <ScrollView keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false} className="bg-white px-6 py-6 gap-5">
          <View className="gap-2">
            <Text className="text-slate-700 font-semibold">Email</Text>
            <TextInput
              placeholder="principal@school.edu"
              placeholderTextColor="#94a3b8"
              onChangeText={(text) => setEmail(text)}
              className="bg-slate-800 text-white rounded-lg px-4 py-3"
            />
          </View>

          <View className="gap-2">
            <Text className="text-slate-700 font-semibold">Password</Text>

            <Pressable
              onPress={() => passwordRef.current?.focus()}
              className="flex-row items-center w-full justify-between mb-4 bg-slate-800 rounded-lg px-4 py-3"
            >
              <TextInput
                ref={passwordRef}
                secureTextEntry={!showPassword}
                placeholder="••••••••"
                onChangeText={(text) => setPassword(text)}
                placeholderTextColor="#94a3b8"
                className="text-white flex-1"
              />

              <Pressable onPress={() => setShowPassword(!showPassword)}>
                <Ionicons
                  name={showPassword ? "eye-off" : "eye"}
                  size={20}
                  color="gray"
                />
              </Pressable>
            </Pressable>
          </View>

          <Continuebuttons
            text="Secure Login"
            background="#2563eb"
            color="white"
            onPress={() => {
              loginHandler()

            }}
            loading={loading}
          />

          <Pressable onPress={() => router.push("/forgotPassword")} className="items-center">
            <Text className="text-slate-600 font-semibold">
              Forgot Password?
            </Text>
          </Pressable>
        </ScrollView>
      </KeyboardAvoidingView>
    </View>
  );
};

export default Login;
