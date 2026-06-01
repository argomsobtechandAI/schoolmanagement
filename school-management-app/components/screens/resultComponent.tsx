import { View, Text, ScrollView, TouchableOpacity } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import HomeIcon from "@/components/icons/HomeIcon";
import { useDispatch, useSelector } from "react-redux";
import { useEffect, useMemo } from "react";
import {
    getCoursesRedux,
    getExamsRedux,
    getMyselfRedux,
} from "@/redux/getData";
import { getPercentGrade } from "../functions/getPercentageGrade";
import { getAttendancePercentage } from "../functions/getPercentageFunction";

export default function ResultComponent() {
    const { exams, myself, courses, studentClass } = useSelector(
        (state) => state.getData
    );

    const dispatch = useDispatch();

    /* ---------------- FETCH DATA ---------------- */
    useEffect(() => {
        if (!myself) dispatch(getMyselfRedux());
        if (!exams) dispatch(getExamsRedux());
        if (!courses) dispatch(getCoursesRedux());
       
    }, [dispatch, myself, exams, courses]);

    /* ---------------- STUDENT CLASS ---------------- */
  

    /* ---------------- ASSIGNMENTS ---------------- */
    const assignments = useMemo(() => {
        if (!courses || !studentClass) return [];

        return courses.filter(
            (c) =>
                c.class == studentClass.className &&
                c.section == studentClass.section &&
                c.type !== "Material"
        );
    }, [courses, studentClass]);

    /* ---------------- CALCULATIONS ---------------- */
    const attendancePercent = useMemo(() => {
        return getAttendancePercentage(myself?.attendance) || 0;
    }, [myself]);

    const overallPercent = useMemo(() => {
        return getPercentGrade(myself?.grade, exams) || 0;
    }, [myself, exams]);

    const getLetterGrade = (percent: number) => {
        if (percent >= 90) return "A+";
        if (percent >= 80) return "A";
        if (percent >= 70) return "B+";
        if (percent >= 60) return "B";
        if (percent >= 50) return "C";
        if (percent >= 40) return "D";
        return "F";
    };

    const getCGPA = (percent: number) => {
        if (percent >= 90) return 10;
        if (percent >= 80) return 9;
        if (percent >= 70) return 8;
        if (percent >= 60) return 7;
        if (percent >= 50) return 6;
        if (percent >= 40) return 5;
        return 0;
    };

  
   

    /* ---------------- UI ---------------- */
    return (
        <ScrollView className="flex-1 bg-gray-50 px-4 pt-4">
            {/* Title */}
            <View className="flex-row items-center justify-between mb-4">
                <View>
                    <Text className="text-lg font-semibold text-gray-900">
                        Academic Results
                    </Text>
                    <Text className="text-xs text-gray-500">
                        Semester 1 • 2025
                    </Text>
                </View>

                <TouchableOpacity className="flex-row items-center gap-2 bg-white px-3 py-2 rounded-lg border border-gray-200">
                    <Ionicons name="download-outline" size={16} />
                    <Text className="text-sm font-medium text-blue-500">
                        Download PDF
                    </Text>
                </TouchableOpacity>
            </View>

            {/* Overall Performance */}
            <LinearGradient
                colors={["#2562EA", "#4C43CE"]}
                style={{ borderRadius: 20, padding: 20, marginBottom: 12 }}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 0 }}
            >
                <Text className="text-white/80 text-md mb-2">
                    Overall Performance
                </Text>

                <View className="flex-row items-center justify-between">
                    <View>
                        <Text className="text-white text-2xl font-bold">
                            {overallPercent}%
                        </Text>

                        <View className="flex-row items-center gap-2 mt-2">
                            <Ionicons name="school-outline" size={14} color="white" />
                            <Text className="text-white/80 text-sm">
                                Letter Grade: {getLetterGrade(overallPercent)}
                            </Text>
                        </View>
                    </View>

                    <View className="bg-white/20 px-4 py-3 rounded-xl">
                        <Text className="text-white/80 text-xs text-center">
                            GPA (Est.)
                        </Text>
                        <Text className="text-white text-xl font-bold text-center">
                            {getCGPA(overallPercent).toFixed(1)}
                        </Text>
                    </View>
                </View>
            </LinearGradient>

            {/* Attendance */}
            <Text className="text-base font-semibold text-gray-900 mb-3">
                Attendance Overview
            </Text>

            <View className="bg-white rounded-2xl p-4 flex-row justify-between mb-6">
                {/* Present */}
                <View className="items-center flex-1">
                    <View className="bg-green-100 p-3 rounded-full mb-2">
                        <Ionicons name="checkmark" size={20} color="green" />
                    </View>
                    <Text className="font-bold text-lg">
                        {attendancePercent}%
                    </Text>
                    <Text className="text-xs text-gray-500">PRESENT</Text>
                </View>

                <View className="w-px bg-gray-200 mx-2" />

                {/* Absent */}
                <View className="items-center flex-1">
                    <View className="bg-red-100 p-3 rounded-full mb-2">
                        <Ionicons name="close" size={20} color="red" />
                    </View>
                    <Text className="font-bold text-lg">
                        {100 - attendancePercent}%
                    </Text>
                    <Text className="text-xs text-gray-500">ABSENT</Text>
                </View>

                <View className="w-px bg-gray-200 mx-2" />

                {/* Late */}
                <View className="items-center flex-1">
                    <View className="bg-yellow-100 p-3 rounded-full mb-2">
                        <Ionicons name="time-outline" size={20} color="#ca8a04" />
                    </View>
                    <Text className="font-bold text-lg">0%</Text>
                    <Text className="text-xs text-gray-500">LATE</Text>
                </View>
            </View>

            {/* Assessments */}
            <Text className="text-base font-semibold text-gray-900 mb-3">
                Graded Assessments
            </Text>

            {assignments.map((assign, ind) => (
                <AssessmentCard
                    key={ind}
                    subject={assign?.subject || "Subject"}
                    title={`${assign?.type || ""} • ${assign?.title || ""}`}
                    score={`${myself.grade?.find((grad) => grad.typeId == assign?.id)?.marks || 0}/${assign?.marks || assign?.points || 0}`}
                    percent={myself.grade?.find((grad) => grad.typeId == assign?.id)?.marks || 0}
                />
            ))}

            <View className="h-10" />
        </ScrollView>
    );
}

/* ---------------- Assessment Card ---------------- */

function AssessmentCard({
    subject,
    title,
    score,
    percent,
}: {
    subject: string;
    title: string;
    score: string;
    percent: number;
}) {

     const getProgressColor = (percent: number) => {
        if (percent >= 75) return "#16a34a";
        if (percent >= 50) return "#ca8a04";
        return "#dc2626";
    };
    return (
        <View className="bg-white rounded-2xl p-4 mb-4">
            <View className="flex-row items-center justify-between mb-2">
                <View className="flex-row items-center gap-3">
                    <View className="bg-gray-100 w-10 h-10 rounded-full items-center justify-center">
                        <Text className="font-semibold">
                            {subject?.charAt(0)?.toUpperCase()}
                        </Text>
                    </View>

                    <View>
                        <Text className="font-semibold text-gray-900">
                            {subject}
                        </Text>
                        <Text className="text-xs text-gray-500">
                            {title}
                        </Text>
                    </View>
                </View>

                <Text className="font-semibold text-green-600">
                    {score}
                </Text>
            </View>

            <Text className="text-right text-xs text-gray-500 mb-1">
                {percent}%
            </Text>

            <View
                className="bg-gray-100 rounded-full overflow-hidden"
                style={{ height: 8, width: "100%" }}
            >
                <View
                    style={{
                        width: `${percent}%`,
                        height: 8,
                        backgroundColor: getProgressColor(percent),
                    }}
                />
            </View>
        </View>
    );
}