import { View, Text, TextInput, ScrollView, TouchableOpacity, Modal, Pressable, Platform, KeyboardAvoidingView } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useEffect, useMemo, useState } from "react";
import { apiFunction } from "@/api/apiFunction";
import { createComplaintApi } from "@/api/apis";
import { Toast } from "toastify-react-native";
import { useDispatch, useSelector } from "react-redux";
import { getClassesRedux, getComplaintRedux, getUserRedux } from "@/redux/getData";


export default function ComplaintComponent() {

    const { complaint, teacherClass, users } = useSelector((state: any) => state.getData);
    const [newComplaint, setNewComplaint] = useState({ className: "", section: "", student: [], date: "", type: "", level: "", status: "", content: "" });
    const dispatch = useDispatch();
    const [showModal, setShowModal] = useState(false);
    const [showOptionModal, setShowOptionModal] = useState(null);


    useEffect(() => {
        if (!complaint) {
            dispatch(getComplaintRedux())
        }

        if (!users) {
            dispatch(getUserRedux())
        }
    }, [dispatch])

    const students = useMemo(() => {
        if (!users || !teacherClass?.student) {
            return [];
        }
        return users.filter(u => teacherClass.student.includes(String(u.id)))
    }, [users, teacherClass])



    const createComplaint = () => {
        if (!newComplaint.type || !newComplaint.level || !newComplaint.content) {
            Toast.show("Please fill all the fields", { type: "error" });
            return;
        }

        const payload = {
            ...newComplaint,
            className: teacherClass?.className,
            section: teacherClass?.section,
            date: new Date().toISOString().split("T")[0],
            status: "Sent to Parent"
        }

        const response = apiFunction(createComplaintApi, [], payload, "post", true);
        if (response?.success) {
            Toast.show("Complaint created successfully", { type: "success" });
            setNewComplaint({ className: "", section: "", student: [], date: "", type: "", level: "", status: "", content: "" })
            setShowModal(false);
            dispatch(getComplaintRedux());
        } else {
            Toast.show("Failed to create complaint", { type: "error" });
        }
    }

    const complaintsData = useMemo(() => {
        if (!complaint || !teacherClass) {
            return [];
        }
        return complaint?.filter(c => c.className === teacherClass.className && c.section === teacherClass.section)
    }, [complaint, teacherClass])

    console.log("complaint", complaint)


    const getUserName = (id) => {
        const user = users?.find(u => u.id == id);
        return user ? user.name : "Unknown";
    }

    return (
        <ScrollView className="flex-1 bg-gray-100 px-4 pt-4">
            {/* Title */}
            <Text className="text-xl font-bold text-gray-900">
                Student Complaints
            </Text>
            <Text className="text-sm text-gray-500 mb-4">
                Class {teacherClass?.className}- {teacherClass?.section?.toUpperCase()} · Report issues to parents
            </Text>

            {/* Search + Add */}
            <View className="flex-row items-center mb-4 gap-3">
                <View className="flex-1 flex-row items-center bg-white rounded-xl px-3 py-2 border border-gray-200">
                    <Ionicons name="search" size={18} color="#9CA3AF" />
                    <TextInput
                        placeholder="Search complaints..."
                        className="ml-2 flex-1 text-gray-700"
                    />
                </View>

                <TouchableOpacity onPress={() => setShowModal(true)} className="bg-red-500 p-3 rounded-xl">
                    <Ionicons name="add" size={22} color="white" />
                </TouchableOpacity>
            </View>

            {complaintsData?.map((complain, index) => (
                <View key={index} className="bg-white rounded-xl mb-4 flex-row overflow-hidden">
                    <View className={`w-1 ${complain?.rank === "MEDIUM" ? "bg-orange-500" : "bg-yellow-400"} `} />

                    <View className="flex-1 p-4">
                        <View className="flex-row justify-between items-center mb-1">
                            <Text className="text-gray-900 font-medium text-base">
                                {complain?.student?.map(getUserName).join(", ")}
                            </Text>
                            <Text className={`text-xs font-semibold ${complain?.rank === "MEDIUM" ? "text-orange-600 bg-orange-100" : "text-yellow-700 bg-yellow-100"}  px-2 py-1 rounded-md`}>
                                {complain?.level}
                            </Text>
                        </View>

                        <Text className="text-xs text-gray-500 mb-2">
                            {complain?.date} · {complain?.type}
                        </Text>

                        <View className="bg-gray-100 rounded-lg p-3 mb-3">
                            <Text className="text-sm text-gray-700 italic">
                                {complain?.content}
                            </Text>
                        </View>

                        <View className="flex-row justify-end">
                            <View className={`flex-row items-center rounded-xl ${complain?.status !== "Sent to Parent" && "bg-green-100 px-3 py-1"}`}>
                                <Ionicons name={complain?.status === "Sent to Parent" ? "paper-plane-outline" : "checkmark-circle"} size={14} color={complain?.status !== "Sent to Parent" ? "green" : "#6B7280"} />
                                <Text className={`text-xs ${complain?.status === "Sent to Parent" ? "text-gray-500" : "text-green-700"}  ml-1`}>
                                    {complain?.status}
                                </Text>
                            </View>
                        </View>
                    </View>
                </View>

            ))}


            {showModal &&
                <Modal transparent visible={showModal} animationType="fade">
                    {/* Overlay */}
                    <View className="flex-1 bg-black/40 justify-center items-center">

                        {/* Card */}
                        <KeyboardAvoidingView behavior={"padding"} className="w-[90%] bg-white rounded-2xl p-4">

                            {/* Header */}
                            <View className="flex-row justify-between items-center mb-2">
                                <Text className="text-red-600 font-semibold text-base">
                                    ⚠️ Raise New Complaint
                                </Text>
                                <TouchableOpacity onPress={() => setShowModal(false)}>
                                    <Text className="text-xl text-gray-400">✕</Text>
                                </TouchableOpacity>
                            </View>

                            {/* Select Student */}
                            <Text className="text-xs text-gray-500 mt-2 mb-1">
                                SELECT STUDENT
                            </Text>
                            <View className="border border-gray-300 rounded-xl overflow-hidden">

                                <View className="border border-gray-300 rounded-xl p-2">

                                    {/* Selected Students */}
                                    {newComplaint?.student?.length > 0 && (
                                        <View className="flex-row flex-wrap gap-2 mb-2">
                                            {newComplaint.student.map((id) => (
                                                <View
                                                    key={id}
                                                    className="flex-row items-center bg-gray-200 px-3 py-1 rounded-full"
                                                >
                                                    <Text className="text-sm mr-2">
                                                        {getUserName(id)}
                                                    </Text>

                                                    {/* ❌ Remove Button */}
                                                    <TouchableOpacity
                                                        onPress={() =>
                                                            setNewComplaint(prev => ({
                                                                ...prev,
                                                                student: prev.student.filter(sid => sid !== id)
                                                            }))
                                                        }
                                                    >
                                                        <Ionicons name="close-circle" size={16} color="red" />
                                                    </TouchableOpacity>
                                                </View>
                                            ))}
                                        </View>
                                    )}

                                    {/* Dropdown Button */}
                                    <TouchableOpacity
                                        onPress={() => setShowOptionModal("student")}
                                        className="flex flex-row justify-between w-full p-2 items-center"
                                    >
                                        <Text className="text-gray-700">
                                            {newComplaint?.student?.length === 0
                                                ? "Select Students"
                                                : "Add More"}
                                        </Text>

                                        <Ionicons name="chevron-down" color={"black"} size={20} />
                                    </TouchableOpacity>

                                </View>

                                {showOptionModal === "student" && <Pressable className="bg-white w-11/12 rounded-2xl p-4 gap-2">
                                    {students?.map((opt, index) => (
                                        <TouchableOpacity
                                            key={index}
                                            className="py-3 px-4 rounded-xl bg-gray-100"
                                            onPress={() => {
                                                setNewComplaint(prev => ({
                                                    ...prev,
                                                    student: [...prev.student, opt.id],
                                                }));
                                                setShowOptionModal(null);
                                            }}
                                        >
                                            <Text className="text-gray-900 text-base font-medium">
                                                {opt.name}
                                            </Text>
                                        </TouchableOpacity>
                                    ))}
                                </Pressable>}
                            </View>

                            {/* Category & Severity */}
                            <View className="flex-row gap-3 mt-3">
                                <View className="flex-1">
                                    <Text className="text-xs text-gray-500 mb-1">
                                        CATEGORY
                                    </Text>
                                    <View className="border border-gray-300 rounded-xl overflow-hidden">
                                        <TouchableOpacity onPress={() => setShowOptionModal("category")} className="flex flex-row justify-between w-full p-2 items-center">
                                            <Text>{newComplaint?.type}</Text>
                                            <Ionicons name="chevron-down" color={"black"} size={20} />
                                        </TouchableOpacity>

                                        {showOptionModal === "category" && <Pressable className="bg-white w-11/12 rounded-2xl p-4 gap-2">
                                            {["Behaviour", "Uniform"]?.map((opt, index) => (
                                                <TouchableOpacity
                                                    key={index}
                                                    className="py-3 px-4 rounded-xl bg-gray-100"
                                                    onPress={() => {
                                                        setNewComplaint(prev => ({
                                                            ...prev,
                                                            type: opt,
                                                        }));
                                                        setShowOptionModal(null);
                                                    }}
                                                >
                                                    <Text className="text-gray-900 text-base font-medium">
                                                        {opt}
                                                    </Text>
                                                </TouchableOpacity>
                                            ))}
                                        </Pressable>}
                                    </View>
                                </View>

                                <View className="flex-1">
                                    <Text className="text-xs text-gray-500 mb-1">
                                        SEVERITY
                                    </Text>
                                    <View className="border border-gray-300 rounded-xl overflow-hidden">
                                        <TouchableOpacity onPress={() => setShowOptionModal("severity")} className="flex flex-row justify-between w-full p-2 items-center">
                                            <Text>{newComplaint?.level}</Text>
                                            <Ionicons name="chevron-down" color={"black"} size={20} />
                                        </TouchableOpacity>

                                        {showOptionModal === "severity" && <Pressable className="bg-white w-11/12 rounded-2xl p-4 gap-2">
                                            {["Low", "Medium", "High"]?.map((opt, index) => (
                                                <TouchableOpacity
                                                    key={index}
                                                    className="py-3 px-4 rounded-xl bg-gray-100"
                                                    onPress={() => {
                                                        setNewComplaint(prev => ({
                                                            ...prev,
                                                            level: opt,
                                                        }));
                                                        setShowOptionModal(null);
                                                    }}
                                                >
                                                    <Text className="text-gray-900 text-base font-medium">
                                                        {opt}
                                                    </Text>
                                                </TouchableOpacity>
                                            ))}
                                        </Pressable>}
                                    </View>
                                </View>
                            </View>

                            {/* Description */}
                            <Text className="text-xs text-gray-500 mt-3 mb-1">
                                DESCRIPTION
                            </Text>
                            <TextInput
                                multiline
                                numberOfLines={4}
                                placeholder="Describe the incident in detail..."
                                className="border border-gray-300 rounded-xl p-3 h-24 text-sm text-gray-700"
                                textAlignVertical="top"
                                value={newComplaint.content}
                                onChangeText={(text) => setNewComplaint(prev => ({ ...prev, content: text }))}
                            />

                            {/* Submit Button */}
                            <TouchableOpacity onPress={() => createComplaint()} className="bg-red-600 py-4 flex flex-row gap-4 justify-center items-center rounded-xl mt-4 items-center">
                                <Ionicons name="paper-plane-outline" color="white" size={20} />
                                <Text className="text-white font-semibold text-sm">
                                    Send to Parent
                                </Text>
                            </TouchableOpacity>

                        </KeyboardAvoidingView>
                    </View>
                </Modal>
            }

            {showOptionModal && (
                <Modal transparent animationType="fade" visible={showOptionModal}>
                    {/* Backdrop */}
                    <Pressable
                        className="flex-1 w-full h-full bg-black/40 justify-center items-center"
                        onPress={() => setShowOptionModal(null)}
                    >
                        {/* Stop propagation */}

                    </Pressable>
                </Modal>
            )}

        </ScrollView>
    );
}



