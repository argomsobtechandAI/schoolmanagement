import { View, Text, TouchableOpacity, ScrollView } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useEffect, useMemo, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { getUserRedux } from "@/redux/getData";
import { apiFunction } from "@/api/apiFunction";
import { updateAttendanceApi } from "@/api/apis";
import { Toast } from "toastify-react-native";

export default function AttendanceScreen() {

    const [takeAttendance, setTakeAttendance] = useState(false);
    const [studentData, setStudentData] = useState([]);

    const { teacherClass, users } = useSelector(state => state.getData);
    const [newAttendance, setNewAttendance] = useState({ date: "", status: "" })
    const dispatch = useDispatch();

    useEffect(() => {
        if (!users) {
            dispatch(getUserRedux());
        }
    }, [dispatch]);


    // ================= PREPARE STUDENTS =================
    useEffect(() => {
        if (!users || !teacherClass?.student) {
            setStudentData([]);
            return;
        }

        const students = users.filter(u =>
            teacherClass.student.includes(String(u.id))
        );


        const formatted = students.map(s => ({
            ...s,
            status: "Absent", // consistent casing
        }));

        setStudentData(formatted);

    }, [users, teacherClass]);


    // ================= STATUS STYLES =================
    const statusStyles = {
        Present: "bg-green-100 text-green-700",
        Absent: "bg-red-100 text-red-600",
        Late: "bg-yellow-100 text-yellow-700",
    };




    // ================= SET ALL PRESENT =================
    const setAllPresent = () => {
        studentData?.forEach(student => {
            const todayAttendance = student.attendance?.find(a => a.date === new Date().toISOString().split('T')[0]);
            if (!todayAttendance) {
                markAttendance(student.id, "Present");
            }
        });

    };



    const markAttendance = async (id, status) => {
        console.log("Marking attendance for student ID:", id, "with status:", status);
        const response = await apiFunction(updateAttendanceApi, [id], { ...newAttendance, status, date: new Date().toISOString().split('T')[0] }, "put", true)

        if (response.success) {
            Toast.success("Attendance updated successfully")
            dispatch(getUserRedux())
            setNewAttendance({ date: "", status: "" })
        } else {
            Toast.error(response.message)
        }
    }

    const today = new Date().toISOString().split("T")[0];

    return (
        !takeAttendance ?
            <View className="flex-1 bg-gray-100 items-center px-5 pt-16">

                {/* QR Icon */}
                <View className="bg-blue-600 w-20 h-20 rounded-2xl items-center justify-center shadow-md">
                    <Ionicons name="qr-code-outline" size={36} color="white" />
                </View>

                {/* Title */}
                <Text className="text-xl font-semibold mt-6 text-gray-900">
                    Attendance for {teacherClass?.subject?.toUpperCase() || "Unknown Subject"}
                </Text>

                {/* Subtitle */}
                <Text className="text-gray-500 mt-1">
                    Class {teacherClass?.className || "Unknown class"} - {teacherClass?.section?.toUpperCase() || "Unknown section"}
                </Text>

                {/* Button */}
                <TouchableOpacity
                    onPress={() => setTakeAttendance(true)}
                    activeOpacity={0.85}
                    className="mt-8 bg-blue-600 w-full py-4 rounded-xl flex-row items-center justify-center shadow-lg"
                >
                    <Text className="text-white font-semibold text-base mr-2">
                        Take Attendance
                    </Text>
                    <Ionicons name="arrow-forward" size={18} color="white" />
                </TouchableOpacity>

                {/* Stats Card */}
                <View className="mt-6 bg-white w-full rounded-xl px-5 py-4 shadow-sm">
                    <Text className="text-xs text-gray-400 mb-2">
                        CLASS STATS
                    </Text>

                    <View className="flex-row justify-between items-center">
                        <Text className="text-gray-700 text-sm">
                            Total Students
                        </Text>
                        <Text className="text-gray-900 font-semibold text-base">
                            {studentData.length}
                        </Text>
                    </View>
                </View>

            </View>
            :
            <View className="flex-1 bg-gray-100 px-4 pt-6">
                {/* Header Info */}
                <View className="mb-4 flex-row items-center justify-between">

                    <View className="flex flex-row gap-1">
                        <TouchableOpacity
                            onPress={() => setTakeAttendance(false)}
                            className="mr-3 p-2 rounded-full  shadow-sm"
                        >
                            <Ionicons name="chevron-back" size={22} color="#111827" />
                        </TouchableOpacity>
                        <View>

                        <Text className="text-lg font-semibold text-gray-900">
                            Class {teacherClass?.className || "Unknown class"} - {teacherClass?.section?.toUpperCase() || "Unknown section"}
                        </Text>
                        <Text className="text-sm text-gray-500">
                            {teacherClass?.subject?.toUpperCase() || "Unknown Subject"}
                        </Text>
                        </View>
                    </View>

                    <TouchableOpacity onPress={() => setAllPresent()} className="rounded-lg bg-blue-100 px-3 py-2">
                        <Text className="text-sm font-medium text-blue-600">
                            Mark All Present
                        </Text>
                    </TouchableOpacity>
                </View>

                {/* Students List */}
                <ScrollView showsVerticalScrollIndicator={false}>
                    {studentData?.map((item, index) => {

                        const todayAttendance = item.attendance?.find(a => a.date === today);
                        const currentStatus = todayAttendance?.status || "Absent";

                        const nextStatus = currentStatus === "Present" ? "Absent" : "Present";
                        return (
                            <View
                                key={item.id}
                                className="mb-3 flex-row items-center justify-between rounded-xl bg-white p-4 shadow-sm"
                            >
                                {/* Avatar + Info */}
                                <View className="flex-row items-center">
                                    <View className="mr-3 h-10 w-10 items-center justify-center rounded-full bg-gray-100">
                                        <Text className="font-semibold text-gray-600">
                                            {String.fromCharCode(65 + index)}
                                        </Text>
                                    </View>

                                    <View>
                                        <Text className="font-medium text-gray-900">
                                            {item.name}
                                        </Text>
                                        <Text className="text-xs text-gray-500">
                                            ID: {item.id}
                                        </Text>
                                    </View>
                                </View>

                                {/* Status */}
                                <TouchableOpacity
                                    onPress={() => markAttendance(item.id, nextStatus)}
                                    className={`rounded-lg px-4 py-1.5 ${statusStyles[currentStatus] || "bg-gray-100 text-gray-600"}`}
                                >
                                    <Text className="text-sm font-semibold">
                                        {currentStatus}
                                    </Text>
                                </TouchableOpacity>
                            </View>
                        )
                    })}
                </ScrollView>


            </View>


    );
}
