import { View, Text, FlatList, TouchableOpacity, Modal, TextInput, Pressable, Linking, KeyboardAvoidingView, Platform } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { Continuebuttons } from "../ui/buttons";
import { useEffect, useMemo, useState } from "react";
import DateTimePicker from '@react-native-community/datetimepicker';
import * as DocumentPicker from "expo-document-picker";
import { apiFunction } from "@/api/apiFunction";
import { createCourseApi, createExamApi, deleteCourseApi, deleteExamsApi, getCourseApi, updateCourseApi, updateExamApi } from "@/api/apis";
import { useDispatch, useSelector } from "react-redux";
import { getClassesRedux, getCoursesRedux, getExamsRedux, getUserRedux } from "@/redux/getData";
import { Toast } from "toastify-react-native";
import { supabase } from "@/lib/supabase";
import * as WebBrowser from 'expo-web-browser'
import DatePickerComponent from "../functions/getDateTimePicker";


export default function TeacherWork({ activeTab }) {
    const { classes, exams, users, courses, teacherClass } = useSelector((state) => state.getData)
    const [editingExam, setEditingExam] = useState(null);
    const [newExam, setNewExam] = useState({ title: '', date: '', class: '', time: "", duration: "", marks: "", section: "", subject: "" });
    const [newCourse, setNewCourse] = useState({ title: '', dueDate: '', class: '', type: "", chapter: "", status: "Pending", content: "", points: "", section: "", subject: "" });
    const [showCreateModal, setShowCreateModal] = useState(false);
    const [showDate, setShowDate] = useState(false)
    const [date, setDate] = useState(new Date(Date.now()))
    const [type, setType] = useState(null)
    const [file, setFile] = useState<any>(null);
    const dispatch = useDispatch();

    const pickFile = async () => {
        const result = await DocumentPicker.getDocumentAsync({
            type: [
                "application/pdf",
                "application/msword",
                "application/vnd.openxmlformats-officedocument.wordprocessingml.document"
            ],
            copyToCacheDirectory: true,
        });

        if (!result.canceled) {
            setFile(result.assets[0]);
        }
    };

    useEffect(() => {
        if (!classes) {
            dispatch(getClassesRedux())
        }
        if (!exams) {
            dispatch(getExamsRedux())
        }
        if (!users) {
            dispatch(getUserRedux())
        }
        if (!courses) {
            dispatch(getCoursesRedux())
        }
    }, [dispatch])

    const workItems = useMemo(() => {
        let contentt
        if (activeTab === "Exams")
            contentt = exams


        if (activeTab === "Materials")
            contentt = courses?.filter(c => c.type === "Material") || []

        if (activeTab === "Assignments")
            contentt = courses?.filter(c => c.type === "Assignment") || []

        return contentt?.filter((cont) => cont.subject === teacherClass?.subject && cont.class === teacherClass?.className && cont.section === teacherClass?.section) || []
    }, [activeTab, exams, courses])




    const handleSubmit = async () => {
        let response;
        if (activeTab === "Exams") {

            const payload = {
                ...newExam,
                class: teacherClass?.className || null,
                subject: teacherClass?.subject || null,
                section: teacherClass?.section || null,
                time: newExam.time ? newExam.time : new Date().toLocaleTimeString(),
            }

            if (editingExam) {
                response = await apiFunction(updateExamApi, [editingExam.id], payload, "put", true)
            } else {
                console.log("payload", payload)
                response = await apiFunction(createExamApi, [], payload, "post", true)
            }

        } else {

            const payload = {
                ...newCourse,
                type: activeTab === "Materials" ? "Material" : "Assignment",
                class: teacherClass?.className || null,
                subject: teacherClass?.subject || null,
                section: teacherClass?.section || null,
                dueDate: newCourse.dueDate ? newCourse.dueDate : new Date().toISOString(),
                points: newCourse.points ? newCourse.points : 0,
            }

            if (editingExam) {
                response = await apiFunction(updateCourseApi, [editingExam.id], payload, "put", true)
            } else {
                console.log("payload", payload)
                response = await apiFunction(createCourseApi, [], payload, "post", true)
            }
        }

        if (response?.success) {
            Toast.success(response.message)
            dispatch(getExamsRedux())
            dispatch(getCoursesRedux())

            setShowCreateModal(false)
            setEditingExam(null)
            setFile(null)

        } else {
            Toast.error(response?.message || "Something went wrong")
        }
    }


    const handleEdit = (item) => {
        setEditingExam(item)

        if (activeTab === "Exams") {
            setNewExam(item)
        } else {
            setNewCourse(item)
        }

        setFile(null) // prevent overriding old file accidentally
        setShowCreateModal(true)
    }

    const handleDeleteExam = async (id) => {
        let response
        if (activeTab === "Exams") {

            response = await apiFunction(deleteExamsApi, [id], {}, "delete", true);
        } else {
            response = await apiFunction(deleteCourseApi, [id], {}, "delete", true)
        }
        if (response.success) {

            setNewExam({ title: '', date: '', class: '', time: "", duration: "", marks: "", section: "", subject: "" });
            setNewCourse({ title: '', dueDate: '', class: '', type: "", chapter: "", status: "Pending", content: "", points: "", section: "", subject: "" })
            setShowCreateModal(false);
            dispatch(getExamsRedux())
            dispatch(getCoursesRedux())
            Toast.success(response.message)
        } else {
            Toast.error(response.message || "Failed to delete")
        }
    };



    const uploadFile = async (fileAsset) => {
        try {
            const response = await fetch(fileAsset.uri)
            const blob = await response.blob()

            const fileExt = fileAsset.name.split('.').pop()
            const filePath = `uploads/${Date.now()}.${fileExt}`

            const { error } = await supabase.storage
                .from('school')
                .upload(filePath, blob)

            console.log(error)

            if (error) throw error


            const { data } = supabase.storage
                .from('school')
                .getPublicUrl(filePath)

            return data.publicUrl
        } catch (err) {
            console.log("Upload error:", err)
            return null
        }
    }

    const handleMaterialUpload = async () => {
        if (!file) {
            Toast.error("Please select a file first")
            return
        }

        const fileUrl = await uploadFile(file)

        if (!fileUrl) {
            Toast.error("Upload failed")
            return
        }

        // Ensure content is array
        setNewCourse(prev => ({
            ...prev,
            content: [...(prev.content || []), fileUrl]
        }))

        Toast.success("File uploaded successfully")
        setFile(null)
    }

    const renderAssignmentsItem = ({ item }) => (
        <TouchableOpacity onPress={() => handleEdit(item)} className="bg-white rounded-2xl border-l-4 border-blue-500 p-4 mb-4 shadow-sm flex-row">
            {/* Left Blue Indicator */}


            {/* Content */}
            <View className="flex-1">
                {/* Title + Points */}
                <View className="flex-row justify-between items-center mb-1">
                    <View className="flex-row items-center gap-2">
                        <Ionicons name="book-outline" size={18} color="#2563EB" />
                        <Text className="font-semibold text-gray-900">
                            {item.title}
                        </Text>
                    </View>

                    <View className="bg-gray-100 px-2 py-1 rounded-full">
                        <Text className="text-xs font-medium text-gray-700">
                            {item.points} pts
                        </Text>
                    </View>
                </View>

                {/* Due Date */}
                <View className="flex-row items-center gap-1 mb-3">
                    <Ionicons name="calendar-outline" size={14} color="#6B7280" />
                    <Text className="text-xs text-gray-500">
                        Due: {item.dueDate}
                    </Text>
                </View>

                {/* File */}
                <View className="flex-row items-center gap-2 bg-gray-50 p-3 rounded-xl mb-3">
                    <Ionicons
                        name={item.fileType === "pdf" ? "document-text-outline" : "document-outline"}
                        size={18}
                        color="#EF4444"
                    />
                    <Text className="text-sm text-gray-700">
                        {item.content[0] ? item.content[0].split('/').pop() : "No file uploaded"}
                    </Text>
                </View>

                {/* Footer */}
                <View className="flex-row justify-between items-center">
                    <Text className="text-xs text-gray-500">
                        {item.submissions} submissions received
                    </Text>

                    <TouchableOpacity>
                        <Text className="text-xs font-semibold text-blue-600">
                            Edit
                        </Text>
                    </TouchableOpacity>
                </View>
            </View>
        </TouchableOpacity>
    );

    const renderMaterialsItem = ({ item }) => (
        <TouchableOpacity onPress={() => WebBrowser.openBrowserAsync(item.content[0])} className="bg-white rounded-2xl p-4 mb-4 flex-row items-center shadow-sm">
            {/* File Icon */}
            <View className="bg-red-50 p-3 rounded-xl mr-4">
                <Ionicons name="document-text-outline" size={22} color="#EF4444" />
            </View>

            {/* File Info */}
            <View className="flex-1">
                <Text className="font-semibold text-gray-900">
                    {item.title}
                </Text>

                <Text className="text-xs text-gray-500 mt-1">
                    {item.type} • {item.chapter} • {item.size}
                </Text>
            </View>

            {/* Delete Icon */}
            <TouchableOpacity onPress={() => handleDeleteExam(item)}>
                <Ionicons name="trash-outline" size={18} color="#9CA3AF" />
            </TouchableOpacity>
        </TouchableOpacity>
    );

    const renderExamsItem = ({ item }) => (
        <TouchableOpacity onPress={() => handleEdit(item)} className="bg-white rounded-2xl p-4 mb-4 shadow-sm flex-row">
            {/* Left Accent Bar */}
            <View className="w-1 bg-purple-500 rounded-full mr-4" />

            <View className="flex-1">
                {/* Exam Header */}
                <View className="flex-row justify-between items-center">
                    <View className="flex-row items-center gap-2">
                        <View className="bg-purple-100 p-2 rounded-xl">
                            <Ionicons name="school-outline" size={20} color="#7C3AED" />
                        </View>

                        <View>
                            <Text className="font-semibold text-gray-900">
                                {item.title}
                            </Text>

                            <View className="flex-row items-center mt-1">
                                <Ionicons name="calendar-outline" size={12} color="#6B7280" />
                                <Text className="text-xs text-gray-500 ml-1">
                                    Date: {item.date}
                                </Text>

                                <Ionicons
                                    name="scale-outline"
                                    size={12}
                                    color="#6B7280"
                                    className="ml-3"
                                />
                                <Text className="text-xs text-gray-500 ml-1">
                                    {item.duration}
                                </Text>
                            </View>
                        </View>
                    </View>

                    {/* Marks */}
                    <View className="bg-gray-100 px-3 py-1 rounded-full">
                        <Text className="text-xs font-semibold text-gray-700">
                            {item.marks}
                        </Text>
                    </View>
                </View>


            </View>
        </TouchableOpacity>
    );

    return (
        <>
            <View className="my-6">
                <Continuebuttons onPress={() => setShowCreateModal(true)} color={"white"} background={"blue"} text={`+ Create New ${activeTab === "Materials" ? "Material" : (activeTab === "Assignments" ? "Assignments" : "Exams")}`} />
            </View>

            {showCreateModal && (
                <Modal visible={showCreateModal} transparent animationType="fade">
                    <Pressable
                        onPress={() => setShowCreateModal(false)}
                        className="flex-1 bg-black/40 justify-center px-4"
                    >
                        <KeyboardAvoidingView behavior={"padding"} className="bg-white rounded-2xl p-5">

                            {/* ================= HEADER ================= */}
                            <Text className="text-lg font-semibold text-gray-900 mb-4">
                                {activeTab === "Materials" && "Upload Material"}
                                {activeTab === "Assignments" && "Create Assignment"}
                                {activeTab === "Exams" && "Create Exam"}
                            </Text>

                            {/* ================= MATERIALS / ASSIGNMENTS ================= */}
                            {(activeTab === "Materials" || activeTab === "Assignments") && (
                                <>
                                    {/* Title */}
                                    <Text className="text-xs text-gray-500 mb-1">RESOURCE TITLE</Text>
                                    <TextInput
                                        value={newCourse.title}
                                        onChangeText={(text) =>
                                            setNewCourse((prev) => ({ ...prev, title: text }))
                                        }
                                        className="border border-gray-300 rounded-xl px-3 py-2 mb-3"
                                    />

                                    {/* Chapter */}
                                    <Text className="text-xs text-gray-500 mb-1">CHAPTER NAME</Text>
                                    <TextInput
                                        placeholder="e.g. Chapter 4: Algebra"
                                        value={newCourse.chapter}
                                        onChangeText={(text) =>
                                            setNewCourse((prev) => ({ ...prev, chapter: text }))
                                        }
                                        className="border border-gray-300 rounded-xl px-3 py-2 mb-3"
                                    />

                                    {/* Assignment Extra Fields */}
                                    {activeTab === "Assignments" && (
                                        <View className="flex-row gap-3 mb-3">
                                            <View className="flex-1">
                                                <Text className="text-xs text-gray-500 mb-1">DUE DATE</Text>
                                                {Platform.OS === "ios" ?

                                                    <DateTimePicker
                                                        value={
                                                            newCourse.dueDate
                                                                ? new Date(newCourse.dueDate)
                                                                : new Date()
                                                        }
                                                        mode="date"
                                                        themeVariant="light"
                                                        onChange={(event, selectedDate) => {
                                                            if (!selectedDate) return;
                                                            setNewCourse((prev) => ({
                                                                ...prev,
                                                                dueDate: selectedDate.toISOString(),
                                                            }));
                                                        }}
                                                    />
                                                    :
                                                    <DatePickerComponent formData={newCourse} setFormData={setNewCourse} name="dueDate" mode="date" />
                                                }
                                            </View>

                                            <View className="flex-1">
                                                <Text className="text-xs text-gray-500 mb-1">POINTS</Text>
                                                <TextInput
                                                    placeholder="100"
                                                    keyboardType="numeric"
                                                    value={
                                                        newCourse.points
                                                            ? newCourse.points.toString()
                                                            : ""
                                                    }
                                                    onChangeText={(text) =>
                                                        setNewCourse((prev) => ({
                                                            ...prev,
                                                            points: parseInt(text) || 0,
                                                        }))
                                                    }
                                                    className="border border-gray-300 rounded-xl px-3 py-2"
                                                />
                                            </View>
                                        </View>
                                    )}

                                    {/* Uploaded Files List */}
                                    {Array.isArray(newCourse.content) &&
                                        newCourse.content.length > 0 && (
                                            <View className="mb-3">
                                                {newCourse.content.map((_, index) => (
                                                    <Text
                                                        key={index}
                                                        className="text-xs text-green-600 mb-1"
                                                    >
                                                        Uploaded File {index + 1}
                                                    </Text>
                                                ))}
                                            </View>
                                        )}

                                    {/* File Picker */}
                                    <TouchableOpacity
                                        onPress={pickFile}
                                        className="border border-dashed border-blue-400 rounded-xl py-4 items-center mb-4"
                                    >
                                        <Text className="text-blue-600 text-sm">
                                            {file ? file.name : "Upload Document"}
                                        </Text>
                                    </TouchableOpacity>

                                    {/* Upload File Button */}
                                    <TouchableOpacity
                                        onPress={handleMaterialUpload}
                                        className="bg-blue-600 py-3 rounded-xl items-center mb-3"
                                    >
                                        <Text className="text-white font-medium">
                                            Upload File
                                        </Text>
                                    </TouchableOpacity>
                                </>
                            )}

                            {/* ================= EXAMS ================= */}
                            {activeTab === "Exams" && (
                                <>
                                    <Text className="text-xs text-gray-500 mb-1">TITLE</Text>
                                    <TextInput
                                        placeholder="e.g. Midterm Exam"
                                        value={newExam.title}
                                        onChangeText={(text) =>
                                            setNewExam((prev) => ({ ...prev, title: text }))
                                        }
                                        className="border border-gray-300 rounded-xl px-3 py-2 mb-3"
                                    />

                                    <View className="flex-row gap-3 mb-3">
                                        <View className="flex-1">
                                            <Text className="text-xs text-gray-500 mb-1">
                                                EXAM DATE
                                            </Text>
                                            {Platform.OS === "ios" ?

                                                <DateTimePicker
                                                    value={
                                                        newExam.date
                                                            ? new Date(newExam.date)
                                                            : new Date()
                                                    }
                                                    mode="date"
                                                    themeVariant="light"
                                                    onChange={(event, selectedDate) => {
                                                        if (!selectedDate) return;
                                                        setNewExam((prev) => ({
                                                            ...prev,
                                                            date: selectedDate.toISOString(),
                                                        }));
                                                    }}
                                                /> :
                                                <DatePickerComponent formData={newExam} setFormData={setNewExam} name="date" mode="date" />
                                            }
                                        </View>

                                        <View className="flex-1">
                                            <Text className="text-xs text-gray-500 mb-1">MARKS</Text>
                                            <TextInput
                                                placeholder="100"
                                                keyboardType="numeric"
                                                value={newExam.marks ? newExam.marks.toString() : ""}
                                                onChangeText={(text) =>
                                                    setNewExam((prev) => ({
                                                        ...prev,
                                                        marks: parseInt(text) || 0,
                                                    }))
                                                }
                                                className="border border-gray-300 rounded-xl px-3 py-2"
                                            />
                                        </View>
                                    </View>

                                    <Text className="text-xs text-gray-500 mb-1">
                                        DURATION (MINUTES)
                                    </Text>
                                    <TextInput
                                        placeholder="90"
                                        keyboardType="numeric"
                                        value={
                                            newExam.duration ? newExam.duration.toString() : ""
                                        }
                                        onChangeText={(text) =>
                                            setNewExam((prev) => ({
                                                ...prev,
                                                duration: parseInt(text) || 0,
                                            }))
                                        }
                                        className="border border-gray-300 rounded-xl px-3 py-2 mb-3"
                                    />
                                </>
                            )}

                            {/* ================= ACTION BUTTONS ================= */}
                            <View className="flex-row gap-3 mt-2">
                                <TouchableOpacity
                                    onPress={() => {
                                        setNewCourse({
                                            title: "",
                                            dueDate: "",
                                            class: "",
                                            type: "",
                                            chapter: "",
                                            status: "Pending",
                                            content: [],
                                            points: 0,
                                            section: "",
                                            subject: "",
                                        });

                                        setNewExam({
                                            title: "",
                                            date: "",
                                            class: "",
                                            time: "",
                                            duration: 0,
                                            marks: 0,
                                            section: "",
                                            subject: "",
                                        });

                                        setShowCreateModal(false);
                                    }}
                                    className="flex-1 bg-gray-100 py-3 rounded-xl items-center"
                                >
                                    <Text className="text-gray-700 font-medium">
                                        Cancel
                                    </Text>
                                </TouchableOpacity>

                                <TouchableOpacity
                                    onPress={handleSubmit}
                                    className="flex-1 bg-blue-600 py-3 rounded-xl items-center"
                                >
                                    <Text className="text-white font-medium">
                                        {activeTab === "Exams" ? "Create" : "Submit"}
                                    </Text>
                                </TouchableOpacity>
                            </View>

                        </KeyboardAvoidingView>
                    </Pressable>
                </Modal>
            )}


            <FlatList
                data={workItems}
                keyExtractor={(item) => item.id}
                renderItem={activeTab === "Materials" ? renderMaterialsItem : (activeTab === "Assignments" ? renderAssignmentsItem : renderExamsItem)}
                contentContainerStyle={{ padding: 0 }}
                showsVerticalScrollIndicator={false}
            />
        </>
    );
}
