import { Ionicons } from "@expo/vector-icons";
import { Text, TextInput, TouchableOpacity, View } from "react-native";
import { getAttendancePercentage } from "../functions/getPercentageFunction"
import { useDispatch, useSelector } from "react-redux";
import { useEffect, useMemo, useState } from "react";
import { getCommunicationRedux, getCoursesRedux, getMyselfRedux, getUserRedux } from "@/redux/getData";
import { getPercentGrade } from "../functions/getPercentageGrade"
import { apiFunction } from "@/api/apiFunction";
import { createCommunicationApi } from "@/api/apis";
import { Toast } from "toastify-react-native";

export function DirectoryDetail({ selectedStudent, setSelectedStudent, selectedClass, selectedSection }) {

    const { courses, users, myself } = useSelector((state) => state.getData)
    const dispatch = useDispatch()
    const [newChat, setNewChat] = useState({ firstPerson: null, secondPerson: [], title: "", type: "dm" })

    useEffect(() => {
        if (!courses) {
            dispatch(getCoursesRedux())
        }
        if (!users) {
            dispatch(getUserRedux())
        }
        if (!myself) {
            dispatch(getMyselfRedux())
        }
    }, [dispatch])

    useEffect(() => {
        setNewChat({ firstPerson: myself?.id, secondPerson: [], title: "", type: "inbox" })
    }, [myself])

    const material = courses?.filter((c) => c.type == "Assignment")

    const parent = useMemo(() => {
        return users?.find((userr) => userr.id == selectedStudent.connections[0])
    }, [users])

    const handleSend = async () => {
       
        const response = await apiFunction(
            createCommunicationApi,
            [],
            newChat,
            "post",
            true
        );

        if (response.success) {
            setNewChat({ firstPerson: null, secondPerson: [], title: "", type: "inbox" });
            Toast.success("Message sent successfully!");
            dispatch(getCommunicationRedux("inbox"));
        }
    };



    return (
        <View className="flex-1 bg-gray-100">
            {/* Back */}
            <View className="px-5 pt-6">
                <TouchableOpacity onPress={() => setSelectedStudent(null)} className="flex-row items-center gap-2">
                    <Ionicons name="arrow-back" size={20} color="#374151" />
                    <Text className="text-gray-600">Back to List</Text>
                </TouchableOpacity>
            </View>

            {/* Profile */}
            <View className="px-5 mt-4 flex-row items-center gap-4">
                <View className="w-14 h-14 rounded-full bg-blue-500 p-2 items-center justify-center">
                    <Text className="text-white font-bold text-lg">AJ</Text>
                </View>

                <View>
                    <Text className="text-lg font-bold text-gray-900">
                        {selectedStudent?.name}
                    </Text>
                    <View className="flex-row items-center gap-2 mt-1">
                        <Text className="text-xs bg-gray-200 px-2 py-0.5 rounded-md">
                            ID: {selectedStudent?.id}
                        </Text>
                        <Text className="text-xs text-gray-500">
                            • Class {selectedClass} Section {selectedSection?.toUpperCase()}
                        </Text>
                    </View>
                </View>
            </View>

            {/* Stats */}
            <View className="flex-row px-5 mt-6 gap-4">
                <View className="flex-1 bg-white rounded-xl p-4">
                    <View className="flex-row items-center gap-2">
                        <Ionicons name="checkmark-circle" size={18} color="#22c55e" />
                        <Text className="text-xs text-gray-500">ATTENDANCE</Text>
                    </View>
                    <Text className="text-2xl font-bold mt-2">{getAttendancePercentage(selectedStudent?.attendance)}%</Text>
                    <Text className="text-xs text-gray-400">Last {selectedStudent?.attendance?.length} days</Text>
                </View>

                <View className="flex-1 bg-white rounded-xl p-4">
                    <View className="flex-row items-center gap-2">
                        <Ionicons name="trending-up" size={16} color="#2563eb" />
                        <Text className="text-xs text-gray-500">AVG GRADE</Text>
                    </View>
                    <Text className="text-2xl font-bold mt-2">{getPercentGrade(selectedStudent?.grade, material)}%</Text>
                    <Text className="text-xs text-gray-400">
                        Class Average: 78%
                    </Text>
                </View>
            </View>

            {/* Recent Activity */}
            <View className="px-5 mt-6">
                <View className="bg-white rounded-xl p-4">
                    <View className="flex-row items-center gap-2 mb-4">
                        <Ionicons name="time-outline" size={18} color="#374151" />
                        <Text className="font-semibold text-gray-900">
                            Recent Activity
                        </Text>
                    </View>

                    {[
                        { title: "Mid-term Exam", time: "2 days ago", value: "88/100", color: "text-green-600" },
                        { title: "Physics Lab", time: "Yesterday", value: "Present", color: "text-blue-600" },
                        { title: "Homework #4", time: "1 week ago", value: "95/100", color: "text-green-600" },
                    ].map((item, index) => (
                        <View
                            key={index}
                            className="flex-row items-center justify-between py-3"
                        >
                            <View className="flex-row gap-3">
                                <View className="w-2 h-2 bg-blue-300 rounded-full mt-2" />
                                <View>
                                    <Text className="font-medium">{item.title}</Text>
                                    <Text className="text-xs text-gray-400">
                                        {item.time}
                                    </Text>
                                </View>
                            </View>
                            <Text className={`text-sm font-semibold ${item.color}`}>
                                {item.value}
                            </Text>
                        </View>
                    ))}
                </View>
            </View>

            {/* Message Parents */}
            <View className="p-5 mt-6 mb-10 bg-white rounded-xl">
                <View className="bg-blue-50 border border-blue-100 rounded-xl p-4">
                    <View className="flex-row items-center gap-2 mb-2">
                        <Ionicons name="chatbubble-outline" size={18} color="#2563eb" />
                        <Text className="font-semibold text-blue-700">
                            Message Parents
                        </Text>
                    </View>

                    <View className="flex flex-row justify-start items-center gap-3">

                        <View className="flex-row items-center gap-2">
                            <Ionicons name="person-outline" size={16} color="#2563eb" />
                            <Text className="text-sm text-blue-700">
                                {parent?.name}
                            </Text>
                        </View>

                        <View className="flex-row items-center gap-2 mt-1">
                            <Ionicons name="call-outline" size={16} color="#2563eb" />
                            <Text className="text-sm text-blue-700">
                                {parent?.phone}
                            </Text>
                        </View>
                    </View>

                </View>

                <View className="pt-2">
                    <View className="bg-white rounded-xl border border-gray-200 p-4">
                        {/* Input */}
                        <View className="relative">
                            <TextInput
                                multiline
                                value={newChat?.title}
                                onChangeText={(text) =>
                                    setNewChat((prev) => ({
                                        ...prev,
                                        secondPerson: [parent?.id],
                                        title: text,
                                    }))
                                }
                                placeholder="Write a message to Robert Johnson..."
                                placeholderTextColor="#9ca3af"
                                className="border border-gray-300 rounded-lg p-3 pr-16 text-sm text-gray-700 min-h-[90px]"
                            />

                            {/* Right Icons */}
                            {/* <View className="absolute right-3 bottom-3 flex-row gap-2">
                                        <TouchableOpacity className="w-8 h-8 rounded-full border border-green-500 items-center justify-center">
                                            <Ionicons name="logo-whatsapp" size={18} color="#22c55e" />
                                        </TouchableOpacity>

                                        <TouchableOpacity className="w-8 h-8 rounded-full border border-green-600 items-center justify-center">
                                            <Ionicons name="chatbubble-ellipses-outline" size={16} color="#16a34a" />
                                        </TouchableOpacity>
                                    </View> */}
                        </View>

                        {/* Bottom Actions */}
                        <View className="flex-row items-center justify-between mt-4">
                            <View className="flex-row gap-4">
                                <TouchableOpacity>
                                    <Ionicons name="call-outline" size={20} color="#6b7280" />
                                </TouchableOpacity>

                                <TouchableOpacity>
                                    <Ionicons name="mail-outline" size={20} color="#6b7280" />
                                </TouchableOpacity>
                            </View>

                            <TouchableOpacity onPress={handleSend} className="flex-row items-center gap-2 bg-blue-500 px-4 py-2 rounded-lg">
                                <Text className="text-white font-medium text-sm">
                                    Send Message
                                </Text>
                                <Ionicons name="send" size={16} color="white" />
                            </TouchableOpacity>
                        </View>
                    </View>
                </View>
            </View>
        </View>
    )
}
