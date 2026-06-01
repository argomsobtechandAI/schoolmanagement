import React, { useEffect, useMemo, useState } from "react";
import { View, Text, TouchableOpacity, ScrollView, Linking, KeyboardAvoidingView, Platform } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useDispatch, useSelector } from "react-redux";
import { getClassesRedux, getCoursesRedux, getExamsRedux, getUserRedux } from "@/redux/getData";

type SubmissionStatus = "SUBMITTED" | "LATE";




export default function GradingScreen() {


  const { classes, users, courses, teacherClass } = useSelector((state) => state.getData)
  const [solutionModal, setSolutionModal] = useState([])
  const dispatch = useDispatch();


  useEffect(() => {
    if (!classes) {
      dispatch(getClassesRedux())
    }

    if (!users) {
      dispatch(getUserRedux())
    }
    if (!courses) {
      dispatch(getCoursesRedux())
    }
  }, [dispatch])

  const workItems = useMemo(() => {
    let contentt = courses?.filter(c => c.type === "Assignment") || []

    return contentt?.filter((cont) => cont.subject === teacherClass?.subject && cont.class === teacherClass?.className && cont.section === teacherClass?.section) || []
  }, [courses])

  return (
    <ScrollView className="flex-1 bg-gray-100 px-4 pt-4">
      {/* Title */}
      <View className="mb-4">
        <Text className="text-xl font-bold text-gray-900">Assignment Submitted</Text>
        <Text className="text-sm text-gray-500">Class {teacherClass?.className}-{teacherClass?.section?.toUpperCase()} · {teacherClass?.subject}</Text>
      </View>


      {/* Student Cards */}
      {workItems?.map((item) => (
        <TouchableOpacity
          key={item.id}
          onPress={() => setSolutionModal(item)}
          className="bg-white rounded-xl p-4 mb-4 shadow-sm"
        >
          <View className="flex-row justify-between items-start">
            <View>
              <Text className="font-bold text-gray-900">{item.title}</Text>

              <View className="flex-row items-center gap-2 mt-1">
                <Ionicons
                  name="document-text-outline"
                  size={16}
                  color="#6B7280"
                />
                <Text className="text-sm text-gray-500">{item.content[0] ? item.content[0].split('/').pop() : "No file uploaded"}</Text>
              </View>
            </View>

            {/* Status Badge */}
            <View
              className={`px-3 py-1 rounded-full ${item.status === "SUBMITTED"
                ? "bg-green-100"
                : "bg-orange-100"
                }`}
            >
              <Text
                className={`text-xs font-bold ${item.status === "SUBMITTED"
                  ? "text-green-600"
                  : "text-orange-600"
                  }`}
              >
                {item.solution?.length} Solution Submitted
              </Text>
            </View>
          </View>


        </TouchableOpacity>
      ))}

      {solutionModal?.length > 0 && (
        <View className="absolute inset-0 bg-black/40 justify-center items-center px-6">

          {/* Modal Card */}
          <KeyboardAvoidingView behavior={ "padding"} className="w-full bg-white rounded-2xl p-5 shadow-lg">

            {/* Header */}
            <View className="flex-row justify-between items-center mb-4">
              <Text className="text-lg font-semibold text-gray-800">
                Solutions
              </Text>

              <TouchableOpacity onPress={() => setSolutionModal(null)}>
                <Text className="text-gray-500 text-lg">✕</Text>
              </TouchableOpacity>
            </View>

            {/* File List */}
            <View className="max-h-64">
              <ScrollView showsVerticalScrollIndicator={false}>
                {solutionModal?.solution?.map((sol, ind) => {
                  const fileName = sol?.split("/")?.pop();

                  return (
                    <TouchableOpacity
                      key={ind}
                      onPress={() => Linking.openURL(sol)}
                      className="flex-row items-center bg-gray-50 border border-gray-200 rounded-xl px-4 py-3 mb-3"
                    >
                      {/* File Icon */}
                      <View className="w-9 h-9 rounded-full bg-blue-100 items-center justify-center mr-3">
                        <Text className="text-blue-600 font-bold text-xs">
                          PDF
                        </Text>
                      </View>

                      {/* File Name */}
                      <Text
                        numberOfLines={1}
                        className="flex-1 text-gray-700"
                      >
                        {fileName}
                      </Text>
                    </TouchableOpacity>
                  );
                })}
              </ScrollView>
            </View>
          </KeyboardAvoidingView>
        </View>
      )}
    </ScrollView>
  );
}