import { apiFunction } from "@/api/apiFunction";
import { createNewUSerApi, updateNewUserApi } from "@/api/apis";
import PrincipalWork from "@/components/screens/principalWork";
import ReportsComponent from "@/components/screens/reportsComponent";
import StudentWork from "@/components/screens/studentWork";
import TeacherWork from "@/components/screens/teacherWork";
import { supabase } from "@/lib/supabase";
import { getNewUserRedux } from "@/redux/getData";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { useLocalSearchParams } from "expo-router";
import { useEffect, useState } from "react";
import { Text, TouchableOpacity, View, TextInput, Platform } from "react-native";
import { ScrollView } from "react-native-gesture-handler";
import { useDispatch, useSelector } from "react-redux";
import { Toast } from "toastify-react-native";
import * as DocumentPicker from "expo-document-picker";
import DateTimePicker from '@react-native-community/datetimepicker';
import DatePickerComponent from "@/components/functions/getDateTimePicker";

export default function Work() {
    const [activeTab, setActiveTab] = useState("Assignments");
    const [formData, setFormData] = useState({
        name: "",
        email: "",
        parent: "",
        parentEmail: "",
        phone: "",
        status: "Pending",
        dob: "",
        gender: "",
        documents: []
    });

    const [selectedFiles, setSelectedFiles] = useState({
        aadhar: null,
        pan: null,
        birthCertificate: null
    });
    const { workTab } = useLocalSearchParams();
    const [buttonLoading, setLoading] = useState(false)
    const dispatch = useDispatch()

    const [userType, setUserType] = useState("")

    useEffect(() => {
        const fetchUserType = async () => {
            const storedType = await AsyncStorage.getItem("userType");
            if (storedType) {
                setUserType(storedType.toLowerCase())
            }
        }
        fetchUserType()
    })

    useEffect(() => {
        if (workTab) {
            if (workTab !== "AssignmentsParent") {

                setActiveTab(workTab)
            } else {
                setActiveTab("Assignments")
            }
        }
    }, [workTab])

    const handleFileUpload = async (fileUpload) => {
        if (!fileUpload) return null;

        try {
            const response = await fetch(fileUpload.uri);
            const blob = await response.blob();

            const fileExt = fileUpload.name.split(".").pop();
            const fileName = `${Date.now()}.${fileExt}`;

            const { error } = await supabase.storage
                .from("school")
                .upload(fileName, blob, {
                    contentType: fileUpload.mimeType || "application/octet-stream",
                });

            if (error) {
                console.log("Upload error:", error);
                return null;
            }

            const { data } = supabase.storage
                .from("school")
                .getPublicUrl(fileName);

            return data.publicUrl;
        } catch (err) {
            console.log("Upload catch error:", err);
            return null;
        }
    };


    const handleSubmit = async () => {
        try {
            setLoading(true);

            let documentsArray = [];

            for (const key in selectedFiles) {
                const file = selectedFiles[key];

                if (file) {
                    const url = await handleFileUpload(file);

                    if (url) {
                        documentsArray.push({
                            type: key,
                            name: file.name,
                            url,
                        });
                    }
                }
            }

            const payload = {
                ...formData,
                documents: documentsArray,
            };

            const response = await apiFunction(
                createNewUSerApi,
                [],
                payload,
                "post",
                true
            );

            if (response?.success) {
                dispatch(getNewUserRedux());
                Toast.success(response?.message || "Admission Submitted");

                // ✅ Reset form
                setFormData({
                    name: "",
                    email: "",
                    parent: "",
                    parentEmail: "",
                    phone: "",
                    status: "Pending",
                    dob: "",
                    gender: "",
                    documents: [],
                });

                setSelectedFiles({
                    aadhar: null,
                    pan: null,
                    birthCertificate: null,
                });
            }
        } catch (err) {
            Toast.error(`Something went wrong ${err}`);
        } finally {
            setLoading(false);
        }
    };

    const pickFile = async (filetype) => {
        const result = await DocumentPicker.getDocumentAsync({
            type: [
                "application/pdf",
                "application/msword",
                "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
                "image/*",
            ],
            copyToCacheDirectory: true,
        });

        if (result.canceled) return;

        setSelectedFiles((prev) => ({ ...prev, [filetype]: result.assets[0] }));
    };

    if (userType === "principal") {
        if (workTab === "Management") {
            return (
                <PrincipalWork page="Management" />
            )
        } else {

            return (
                <PrincipalWork page="Directory" />
            )
        }
    }
    else if (userType === "parent" && workTab !== "AssignmentsParent") {
        return (
            <ReportsComponent />
        )
    }
    else if (userType === "public") {
        return (

            <ScrollView
                showsVerticalScrollIndicator={false}
                className="flex-1 bg-slate-100"
            >
                <View className="px-5 pt-10 pb-16">

                    {/* Header Section */}
                    <View className="items-center mb-8">
                        <View className="w-16 h-16 rounded-2xl bg-blue-600 items-center justify-center shadow-lg">
                            <Text className="text-white text-2xl">🎓</Text>
                        </View>

                        <Text className="text-2xl font-bold text-slate-800 mt-4">
                            School Admission
                        </Text>
                        <Text className="text-sm text-slate-500 mt-1 text-center px-6">
                            Fill in the student details to submit your enquiry
                        </Text>
                    </View>

                    {/* ================= Student Information Card ================= */}
                    <View className="bg-white p-5 rounded-3xl shadow-sm mb-6">

                        <Text className="text-base font-semibold text-slate-800 mb-4">
                            Student Information
                        </Text>

                        {/* Name */}
                        <View className="mb-4">
                            <Text className="text-xs font-medium text-slate-500 mb-2">
                                Student Name
                            </Text>
                            <TextInput
                                value={formData.name}
                                onChangeText={(text) =>
                                    setFormData({ ...formData, name: text })
                                }
                                placeholder="John Doe"
                                className="border border-slate-200 rounded-2xl px-4 py-4 text-sm bg-slate-50"
                            />
                        </View>

                        {/* Email */}
                        <View className="mb-4">
                            <Text className="text-xs font-medium text-slate-500 mb-2">
                                Student Email
                            </Text>
                            <TextInput
                                value={formData.email}
                                onChangeText={(text) =>
                                    setFormData({ ...formData, email: text })
                                }
                                placeholder="student@example.com"
                                className="border border-slate-200 rounded-2xl px-4 py-4 text-sm bg-slate-50"
                            />
                        </View>

                        {/* Phone */}
                        <View className="mb-4">
                            <Text className="text-xs font-medium text-slate-500 mb-2">
                                Phone Number
                            </Text>
                            <TextInput
                                value={formData.phone}
                                onChangeText={(text) =>
                                    text.length <= 10 && setFormData({ ...formData, phone: text })

                                }
                                placeholder="+91 9876543210"
                                keyboardType="phone-pad"
                                className="border border-slate-200 rounded-2xl px-4 py-4 text-sm bg-slate-50"
                            />
                        </View>

                        {/* DOB */}

                        <View className="mb-4">
                            <Text className="text-xs font-medium text-slate-500 mb-2">
                                Date Of Birth
                            </Text>
                            {Platform.OS === "ios" ?
                                <DateTimePicker
                                    value={
                                        formData.dob
                                            ? new Date(formData.dob)
                                            : new Date()
                                    }
                                    mode="date"
                                    themeVariant="light"
                                    onChange={(event, selectedDate) => {
                                        if (!selectedDate) return;
                                        setFormData((prev) => ({
                                            ...prev,
                                            dob: selectedDate.toISOString(),
                                        }));
                                    }}
                                /> :
                                <DatePickerComponent formData={formData} setFormData={setFormData} name="dob" mode="date" />
                            }
                        </View>

                    </View>



                    {/* ================= Parent Information Card ================= */}
                    <View className="bg-white p-5 rounded-3xl shadow-sm mb-6">

                        <Text className="text-base font-semibold text-slate-800 mb-4">
                            Parent Information
                        </Text>

                        <View className="mb-4">
                            <Text className="text-xs font-medium text-slate-500 mb-2">
                                Parent Name
                            </Text>
                            <TextInput
                                value={formData.parent}
                                onChangeText={(text) =>
                                    setFormData({ ...formData, parent: text })
                                }
                                placeholder="Parent Name"
                                className="border border-slate-200 rounded-2xl px-4 py-4 text-sm bg-slate-50"
                            />
                        </View>

                        <View>
                            <Text className="text-xs font-medium text-slate-500 mb-2">
                                Parent Email
                            </Text>
                            <TextInput
                                value={formData.parentEmail}
                                onChangeText={(text) =>
                                    setFormData({ ...formData, parentEmail: text })
                                }
                                placeholder="parent@example.com"
                                className="border border-slate-200 rounded-2xl px-4 py-4 text-sm bg-slate-50"
                            />
                        </View>
                    </View>

                    {/* ================= Upload Section ================= */}
                    <View className="bg-white p-5 rounded-3xl shadow-sm mb-6">

                        <Text className="text-base font-semibold text-slate-800 mb-4">
                            Upload Documents
                        </Text>

                        {["aadhar", "pan", "birthCertificate"].map((type) => (
                            <View key={type} className="mb-4">

                                <TouchableOpacity
                                    onPress={() => pickFile(type)}
                                    className="border-2 border-dashed border-slate-300 rounded-2xl p-6 bg-slate-50 items-center"
                                >
                                    <Text className="text-2xl mb-2">📄</Text>
                                    <Text className="text-sm text-slate-600 capitalize">
                                        Upload {type}
                                    </Text>
                                    <Text className="text-xs text-slate-400 mt-1">
                                        PDF, JPG, PNG
                                    </Text>
                                </TouchableOpacity>

                                {selectedFiles[type] && (
                                    <View className="mt-2 bg-green-50 border border-green-200 rounded-xl px-3 py-2">
                                        <Text className="text-xs text-green-700">
                                            ✓ {selectedFiles[type].name}
                                        </Text>
                                    </View>
                                )}
                            </View>
                        ))}
                    </View>

                    {/* ================= Submit Button ================= */}
                    <TouchableOpacity
                        disabled={buttonLoading}
                        onPress={handleSubmit}
                        activeOpacity={0.8}
                        className={`py-4 rounded-2xl items-center shadow-lg ${buttonLoading ? "bg-blue-400" : "bg-blue-600"
                            }`}
                    >
                        <Text className="text-white text-base font-semibold">
                            {buttonLoading ? "Submitting..." : "Submit Admission"}
                        </Text>
                    </TouchableOpacity>

                </View>


            </ScrollView>
        )
    }
    else {

        return (
            <View className="flex-1 bg-gray-100 px-4 pt-4">
                {/* Title */}
                <Text className="text-xl font-semibold text-gray-900">
                    My Course Work
                </Text>
                <Text className="text-sm text-gray-500 ">
                    Access materials, assignments, and exams
                </Text>

                {/* Top Tabs */}
                <View className="flex-row bg-gray-200 rounded-xl p-1 mt-4">
                    {["Materials", "Assignments", "Exams"].map((tab) => (
                        <TouchableOpacity
                            key={tab}
                            onPress={() => {
                                setActiveTab(tab)

                            }}
                            className={`flex-1 py-2 rounded-lg ${activeTab === tab ? "bg-white" : ""
                                }`}
                        >
                            <Text
                                className={`text-center text-sm font-medium ${activeTab === tab
                                    ? "text-gray-900"
                                    : "text-gray-500"
                                    }`}
                            >
                                {tab}
                            </Text>
                        </TouchableOpacity>
                    ))}
                </View>



                {userType === "teacher" && <TeacherWork activeTab={activeTab} />}
                {(userType === "student" || workTab === "AssignmentsParent") && <StudentWork activeTab={activeTab} />}






                {/* Section Title */}
            </View>
        );
    }

}
