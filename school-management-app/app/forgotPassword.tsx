
import React, { useRef, useState } from "react";
import {
  View,
  Text,
  TextInput,
  Pressable,
  KeyboardAvoidingView,
  ScrollView,
  Platform
} from "react-native";
import { Continuebuttons } from "@/components/ui/buttons";
import HomeIcon from "@/components/icons/HomeIcon";
import { useNavigation, useRouter } from "expo-router";
import { Toast } from "toastify-react-native";
import { Ionicons } from "@expo/vector-icons";
import { apiFunction } from "@/api/apiFunction";
import { forgotPasswordApi } from "@/api/apis";

const ForgetPassword = () => {

  const router = useRouter()

  const [email, setEmail] = useState("")
  const [phone, setPhone] = useState("")
  const [password, setPassword] = useState("")
  const [confirmPassword, setConfirmPassword] = useState("")

  const [showPassword, setShowPassword] = useState(false)
  const [showConfirmPassword, setShowConfirmPassword] = useState(false)

  const passwordRef = useRef(null)
  const confirmPasswordRef = useRef(null)

  const [loading, setLoading] = useState(false)

  const resetPasswordHandler = async () => {

    if (!email || !phone || !password || !confirmPassword) {
      Toast.error("Please fill all fields")
      return
    }

    if (password !== confirmPassword) {
      Toast.error("Passwords do not match")
      return
    }

    const body = {
      email: email,
      phone: phone,
      password: password
    }

    console.log("Send to backend:", body)

    const response = await apiFunction(forgotPasswordApi, [], body, "put", true)
    if(response.success){
        Toast.success(response.message)
        router.replace("/login")
    }else{
        Toast.error(response.message)
    }

  }

  return (
    <View className="flex-1 items-center justify-center bg-slate-100 px-4">

       <KeyboardAvoidingView behavior={"padding"} className="w-full max-w-md bg-blue-600 rounded-2xl shadow-2xl overflow-hidden">
      

        {/* BACK BUTTON */}
        <Pressable
          onPress={() => router.back()}
          className="p-4"
        >
          <Text className="text-white text-xl">←</Text>
        </Pressable>

        {/* HEADER */}
        <View className="items-center gap-3 px-6 pb-6">

          <View className="bg-white p-3 rounded-full shadow-md">
            <HomeIcon size={28} color={"blue"} />
          </View>

          <Text className="text-white text-2xl font-bold">
            Reset Password
          </Text>

          <Text className="text-white/90 text-sm font-semibold tracking-wider">
            Enter details to reset your password
          </Text>

        </View>

        {/* FORM */}
        <ScrollView
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
          className="bg-white px-6 py-6 gap-5"
        >

          {/* EMAIL */}
          <View className="gap-2">
            <Text className="text-slate-700 font-semibold">Email</Text>
            <TextInput
              placeholder="principal@school.edu"
              placeholderTextColor="#94a3b8"
              value={email}
              onChangeText={(text) => setEmail(text)}
              className="bg-slate-800 text-white rounded-lg px-4 py-3"
            />
          </View>

          {/* PHONE */}
          <View className="gap-2">
            <Text className="text-slate-700 font-semibold">Mobile Number</Text>
            <TextInput
              placeholder="9876543210"
              placeholderTextColor="#94a3b8"
              keyboardType="phone-pad"
              value={phone}
              onChangeText={(text) => setPhone(text)}
              className="bg-slate-800 text-white rounded-lg px-4 py-3"
            />
          </View>

          {/* NEW PASSWORD */}
          <View className="gap-2">
            <Text className="text-slate-700 font-semibold">New Password</Text>

            <Pressable
              onPress={() => passwordRef.current?.focus()}
              className="flex-row items-center justify-between bg-slate-800 rounded-lg px-4 py-3"
            >
              <TextInput
                ref={passwordRef}
                secureTextEntry={!showPassword}
                placeholder="••••••••"
                value={password}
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

          {/* CONFIRM PASSWORD */}
          <View className="gap-2">
            <Text className="text-slate-700 font-semibold">Confirm Password</Text>

            <Pressable
              onPress={() => confirmPasswordRef.current?.focus()}
              className="flex-row items-center justify-between bg-slate-800 rounded-lg px-4 py-3"
            >
              <TextInput
                ref={confirmPasswordRef}
                secureTextEntry={!showConfirmPassword}
                placeholder="••••••••"
                value={confirmPassword}
                onChangeText={(text) => setConfirmPassword(text)}
                placeholderTextColor="#94a3b8"
                className="text-white flex-1"
              />

              <Pressable onPress={() => setShowConfirmPassword(!showConfirmPassword)}>
                <Ionicons
                  name={showConfirmPassword ? "eye-off" : "eye"}
                  size={20}
                  color="gray"
                />
              </Pressable>
            </Pressable>
          </View>

          <Continuebuttons
            text="Reset Password"
            background="#2563eb"
            color="white"
            onPress={resetPasswordHandler}
            loading={loading}
          />

        </ScrollView>
      </KeyboardAvoidingView>
    </View>
  )
}

export default ForgetPassword
