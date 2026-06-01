import { View, Text, TouchableOpacity, ScrollView } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useEffect, useMemo, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { getClassesRedux, getUserRedux } from "@/redux/getData";
import { useRouter } from "expo-router";

export default function ClassComponent() {
    const { myself, classes, studentClass, users } = useSelector(
        (state) => state.getData
    );

    const dispatch = useDispatch();
    const router = useRouter();

    const [selectWeekDays, setWeekDays] = useState(0);

    const weekDays = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday"];

    /* -------------------- FETCH DATA -------------------- */
    useEffect(() => {
        if (!myself) dispatch(getUserRedux());
        if (!classes) dispatch(getClassesRedux());
        if (!users) dispatch(getUserRedux());
    }, [dispatch, myself, classes, users]);

    /* -------------------- TEACHER CLASS TIME -------------------- */
    const classTime = useMemo(() => {
        return myself?.classTime || [];
    }, [myself]);

    const selectedDay = weekDays[selectWeekDays]?.toLowerCase();



    return (
        <View className="flex-1 bg-slate-50 px-4 pt-4">
            {/* Header */}
            <View className="flex-row items-center gap-2">
                <TouchableOpacity onPress={() => router.back()}>
                    <Ionicons name="chevron-back" size={20} color="#6B7280" />
                </TouchableOpacity>

                <View>
                    <Text className="text-xl font-bold text-slate-900">
                        Weekly Timetable
                    </Text>
                    <Text className="text-xs text-slate-500 mt-1 mb-4">
                        Academic Year {new Date().getFullYear()}–
                        {new Date().getFullYear() + 1}
                    </Text>
                </View>
            </View>

            {/* Day Selector */}
            <View className="flex-row items-center justify-between bg-white rounded-xl px-4 py-4 mb-4 shadow-sm">
                <TouchableOpacity
                    disabled={selectWeekDays === 0}
                    onPress={() => setWeekDays((prev) => prev - 1)}
                >
                    <Ionicons
                        name="chevron-back"
                        size={20}
                        color={selectWeekDays === 0 ? "#D1D5DB" : "#6B7280"}
                    />
                </TouchableOpacity>

                <Text className="text-base font-semibold text-slate-900">
                    {weekDays[selectWeekDays]}
                </Text>

                <TouchableOpacity
                    disabled={selectWeekDays === weekDays.length - 1}
                    onPress={() => setWeekDays((prev) => prev + 1)}
                >
                    <Ionicons
                        name="chevron-forward"
                        size={20}
                        color={
                            selectWeekDays === weekDays.length - 1
                                ? "#D1D5DB"
                                : "#6B7280"
                        }
                    />
                </TouchableOpacity>
            </View>

            <ScrollView showsVerticalScrollIndicator={false}>
                {/* STUDENT VIEW */}
                {(myself?.type === "student" || myself?.type === "parent") ? (
                    studentClass?.teachersSubject
                        
                        ?.map((timeT, ind) => {
                            const selectedTeacher = users?.find(
                                (u) => u.id == timeT.teacher
                            );

                            const teacherTime = selectedTeacher?.classTime?.find(
                                (t) =>
                                    t.classId == studentClass?.id &&
                                    t.day?.toLowerCase() === selectedDay.toLowerCase()
                            );

                            return (
                                teacherTime &&
                                <View
                                    key={ind}
                                    className={`${timeT?.status === "active"
                                            ? "bg-blue-50 border-blue-500 border-l-4"
                                            : "bg-white border-slate-200"
                                        } rounded-2xl border p-4 mb-3`}
                                >
                                    <View className="flex-row items-center justify-between mb-2">
                                        <Text className="text-slate-600 bg-slate-200 text-[11px] uppercase font-semibold px-2 py-1 rounded-md">
                                            {timeT?.subject || "N/A"}
                                        </Text>

                                        <Text className="text-slate-600 bg-slate-200 text-[11px] uppercase font-semibold px-2 py-1 rounded-md">
                                            {selectedTeacher?.name || "No Teacher"}
                                        </Text>

                                        <View className="flex-row items-center">
                                            <Ionicons
                                                name="time-outline"
                                                size={14}
                                                color="#64748B"
                                            />
                                            <Text className="text-xs text-slate-500 ml-1">
                                                {teacherTime?.time || "Not Set"}
                                            </Text>
                                        </View>
                                    </View>

                                    <Text className="text-base font-semibold text-slate-900">
                                        Class: ({studentClass?.className || ""}-
                                        {studentClass?.section?.toUpperCase() || ""})
                                    </Text>
                                </View>
                            );
                        })
                ) : (
                    /* TEACHER VIEW */
                    classTime
                        ?.filter(
                            (item) => item?.day?.toLowerCase() === selectedDay.toLowerCase()
                        )
                        ?.map((item, index) => {
                            const selectedClass = classes?.find(
                                (cls) => cls?.id === item?.classId
                            );

                            return (
                                <View
                                    key={index}
                                    className={`${item?.status === "active"
                                            ? "bg-blue-50 border-blue-500 border-l-4"
                                            : "bg-white border-slate-200"
                                        } rounded-2xl border p-4 mb-3`}
                                >
                                    <View className="flex-row items-center justify-between mb-2">
                                        <Text className="text-slate-600 bg-slate-200 text-[11px] uppercase font-semibold px-2 py-1 rounded-md">
                                            {selectedClass?.subject || "N/A"}
                                        </Text>

                                        <View className="flex-row items-center">
                                            <Ionicons
                                                name="time-outline"
                                                size={14}
                                                color="#64748B"
                                            />
                                            <Text className="text-xs text-slate-500 ml-1">
                                                {item?.time || "Not Set"}
                                            </Text>
                                        </View>
                                    </View>

                                    <Text className="text-base font-semibold text-slate-900">
                                        Class: ({selectedClass?.className || ""}-
                                        {selectedClass?.section?.toUpperCase() || ""})
                                    </Text>
                                </View>
                            );
                        })
                )}

                {/* Empty State */}
                {!(
                    myself?.type === "student"
                        ? studentClass?.teachersSubject?.some(
                            (item) =>
                                item?.day?.toLowerCase() === selectedDay.toLowerCase()
                        )
                        : classTime?.some(
                            (item) =>
                                item?.day?.toLowerCase() === selectedDay.toLowerCase()
                        )
                ) && (
                        <View className="items-center mt-10">
                            <Text className="text-slate-400 text-sm">
                                No classes scheduled for this day
                            </Text>
                        </View>
                    )}
            </ScrollView>
        </View>
    );
}