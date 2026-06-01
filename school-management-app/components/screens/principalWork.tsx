import { View, Text, TouchableOpacity, ScrollView, TextInput } from "react-native";
import { FontAwesome5, Ionicons } from "@expo/vector-icons";
import { useEffect, useMemo, useState } from "react";
import { LinearGradient } from "expo-linear-gradient";
import { FeeManagementScreen } from "./feeManagement";
import { DirectoryDetail } from "./directoryDetail";
import { useDispatch, useSelector } from "react-redux";
import { useRouter } from "expo-router";
import { getClassesRedux, getExamsRedux, getFeesRedux, getUserRedux } from "@/redux/getData";
import ClassManagement from "./classManagement";
import { getPercentGrade } from "../functions/getPercentageGrade";
import { getAttendancePercentage } from "../functions/getPercentageFunction";



export default function PrincipalWork({ page }) {

    const [selectedClass, setSelectedClass] = useState(null)
    const [selectedSection, setSelectedSection] = useState(null)
    const [selectedStudent, setSelectedStudent] = useState(null)
    const { classes, users, fees, exams } = useSelector((state) => state.getData)
    const dispatch = useDispatch();

    const { teacherClass } = useSelector((state) => state.getData)

    useEffect(() => {
        if (!classes) {
            dispatch(getClassesRedux())
        }
        if (!users) {
            dispatch(getUserRedux())
        }
        if (!fees) {
            dispatch(getFeesRedux())
        }
        if(!exams){
            dispatch(getExamsRedux())
        }
    })

    useEffect(() => {
        if (!teacherClass) return;
        if (page === "Direct" && teacherClass?.className) {

            setSelectedClass(teacherClass.className);

            setSelectedSection(teacherClass.section);
        }
    }, [page, teacherClass]);

    const allClasses = useMemo(() => {
        if (!classes?.length) return [];

        const uniqueMap = new Map();

        classes.forEach((item) => {
            if (!uniqueMap.has(item.className)) {
                uniqueMap.set(item.className, item);
            }
        });

        return Array.from(uniqueMap.values());
    }, [classes]);

    const sections = useMemo(() => {
        if (!selectedClass) return []
        return classes?.filter(c => c.className === selectedClass) || []
    }, [selectedClass, classes])

    const students = useMemo(() => {
        if (!selectedSection) return []
        return classes?.filter(c => c.className === selectedClass && c.section === selectedSection) || []
    }, [selectedSection, selectedClass, classes])

    console.log("page",page)
    const router = useRouter()

    const getClassFee = (cls) => {
        let totalFees = 0;
        let paidFees = 0;
        let mainFee

        if (!cls?.student?.length) {
            return { totalFees: 0, paidFees: 0 };
        }

        cls.student.forEach((stuId) => {
            const stud = users?.find((usr) => usr.id == stuId);

            if (!stud?.fees?.length) return;

            stud.fees.forEach((fee) => {
                mainFee = fees?.find((fe) => fe.id == fee.feeId);

                if (mainFee) {
                    totalFees += Number(mainFee.totalAmount) || 0;
                    paidFees += Number(fee.paidAmount) || 0;
                }
            });
        });

        return { totalFees, paidFees, fees: mainFee };
    };

    const getStudentFeeSummary = (student) => {
        if (!student?.fees?.length) {
            return {
                totalFees: 0,
                totalPaid: 0,
                pendingFees: 0,
            };
        }

        let totalFees = 0;
        let totalPaid = 0;

        student.fees.forEach((fee) => {
            const mainFee = fees?.find((f) => f.id == fee.feeId);

            if (mainFee) {
                totalFees += Number(mainFee.totalAmount) || 0;
                totalPaid += Number(fee.paidAmount) || 0;
            }
        });

        return {
            totalFees,
            totalPaid,
            pendingFees: totalFees - totalPaid,
        };
    };




    return (
        <ScrollView className="flex-1 bg-gray-100">
            {!selectedSection &&
                (selectedClass ?
                    <View className="flex-1 bg-gray-100">
                        {/* Top content (custom header area) */}
                        <View className="px-5 pt-6 pb-4 flex-row items-center gap-3">
                            <TouchableOpacity onPress={() => setSelectedClass(null)}>
                                <Ionicons name="arrow-back" size={22} color="#111827" />
                            </TouchableOpacity>

                            <View>
                                <Text className="text-lg font-bold text-gray-900">
                                    Class: {selectedClass}
                                </Text>
                                <Text className="text-gray-500 text-sm">
                                    Select Section
                                </Text>
                            </View>
                        </View>

                        {/* Sections list */}
                        <View className="px-5 mt-2">
                            {sections?.map((section, ind) => (
                                <TouchableOpacity
                                    key={ind}
                                    activeOpacity={0.8}
                                    onPress={() => setSelectedSection(section?.section)}
                                    className={`
              flex-row items-center justify-between
              bg-white rounded-xl p-4 mb-4
              border border-blue-400
            `}
                                >
                                    {/* Left */}
                                    <View className="flex-row items-center gap-4">
                                        <View className="w-10 h-10 rounded-lg bg-indigo-100 items-center justify-center">
                                            <Text className="text-indigo-600 font-bold text-base">
                                                {section.id}
                                            </Text>
                                        </View>

                                        <View>
                                            <Text className="text-gray-900 font-semibold">
                                                Section {section.section?.toUpperCase()}
                                            </Text>
                                            <View className="flex flex-row gap-2 justify-center items-center">

                                                <Text className="text-gray-500 text-sm">
                                                    {section.student?.length} Students
                                                </Text>


                                            </View>
                                        </View>
                                    </View>

                                    {/* Right arrow */}
                                    <Ionicons
                                        name="chevron-forward"
                                        size={22}
                                        color={section.active ? "#2563eb" : "#cbd5e1"}
                                    />
                                </TouchableOpacity>
                            ))}
                        </View>
                    </View>
                    :
                    <View>

                        {/* Title Section */}
                        <View className="px-5 pt-6 pb-4">
                            <Text className="text-xl font-bold text-gray-900">
                                {page === "Fees" ? "Fee Management" : "Student Directory"}
                            </Text>
                            <Text className="text-gray-500 mt-1">
                                Select a Class to view students
                            </Text>
                        </View>

                        {/* Grid */}
                        <View className="px-5 flex-row flex-wrap mt-10 justify-between">
                            {allClasses.map((item) => {
                                const feesStruc = getClassFee(item)
                                return (
                                    <TouchableOpacity
                                        key={item.id}
                                        activeOpacity={0.8}
                                        onPress={() => setSelectedClass(item.className)}
                                        className="w-[48%] bg-white rounded-2xl mb-4 p-6 items-center shadow-sm"
                                    >
                                        <View
                                            className={`w-full ${page === "Fees"
                                                ? "flex-row justify-between items-start"
                                                : "flex-col items-center"
                                                }`}
                                        >
                                            {/* Left Section */}
                                            <View
                                                className={`${page === "Fees" ? "items-start" : "items-center"
                                                    }`}
                                            >
                                                <View className="w-14 h-14 rounded-full bg-blue-50 items-center justify-center mb-3">
                                                    <Ionicons name="grid-outline" size={24} color="#2563eb" />
                                                </View>

                                                <Text className="text-gray-900 font-semibold text-base">
                                                    Class: {item.className}
                                                </Text>

                                                {page === "Fees" && (
                                                    <Text className="text-gray-500 font-light text-sm">
                                                        Pending {feesStruc?.totalFees - feesStruc?.paidFees}
                                                    </Text>
                                                )}
                                            </View>

                                            {/* Right Section */}
                                            {page === "Fees" ? (
                                                <View className="rounded-full bg-green-100 px-3 py-1 mt-2">
                                                    <Text className="text-md font-semibold text-green-700">
                                                        {feesStruc?.totalFees > 0
                                                            ? ((feesStruc.paidFees / feesStruc.totalFees) * 100).toFixed(0)
                                                            : 0}
                                                        %
                                                    </Text>
                                                </View>
                                            ) : (
                                                <View className="flex-row justify-between w-full mt-4 px-4">
                                                    <Text className="text-sm font-semibold text-blue-500">
                                                        <FontAwesome5 name="users" size={14} />{" "}
                                                        {item?.student?.length}
                                                    </Text>

                                                    <Text className="text-sm font-semibold text-blue-500">
                                                        <FontAwesome5 name="user" size={14} />{" "}
                                                        {item?.teacher}
                                                    </Text>
                                                </View>
                                            )}
                                        </View>
                                    </TouchableOpacity>
                                )
                            })}
                        </View>
                    </View>)
            }

            {selectedStudent ?
                (page === "Fees" ?
                    <FeeManagementScreen selectedStudent={selectedStudent} selectedClass={teacherClass ? teacherClass?.className : selectedClass} selectedSection={teacherClass ? teacherClass?.section?.toUpperCase() : selectedSection?.toUpperCase()} setSelectedStudent={setSelectedStudent} />
                    : 
                        <DirectoryDetail selectedStudent={selectedStudent} selectedClass={teacherClass ? teacherClass?.className : selectedClass} selectedSection={teacherClass ? teacherClass?.section?.toUpperCase() : selectedSection?.toUpperCase()} setSelectedStudent={setSelectedStudent} />)
                :
                selectedSection &&
                (page === "Management" ? <ClassManagement selectedClass={teacherClass ? teacherClass?.className : selectedClass} selectedSection={teacherClass ? teacherClass?.section?.toUpperCase() : selectedSection?.toUpperCase()} setSelectedSection={setSelectedSection} /> 
                :
                <View className="flex-1 bg-gray-100">
                    {/* Top section */}
                    <View className="px-5 pt-6 pb-3">
                        <View className="flex-row items-center gap-3">
                            <TouchableOpacity onPress={() => { page === "Direct" ? router.navigate("/(drawer)/(tabs)/home") : setSelectedSection(null) }}>
                                <Ionicons name="arrow-back" size={22} color="#111827" />
                            </TouchableOpacity>

                            <View>
                                <Text className="text-lg font-bold text-gray-900">
                                    Class {teacherClass ? teacherClass?.className : selectedClass} Students
                                </Text>
                                <Text className="text-sm text-gray-500">
                                    Viewing Section {teacherClass ? teacherClass?.section?.toUpperCase() : selectedSection?.toUpperCase()}
                                </Text>
                            </View>
                        </View>
                    </View>

                    {/* Search */}
                    <View className="px-5 my-4">
                        <View className="flex-row items-center bg-gray-200 rounded-xl px-4 py-3">
                            <Ionicons name="search" size={18} color="#6b7280" />
                            <TextInput
                                placeholder="Search by name or roll no..."
                                placeholderTextColor="#6b7280"
                                className="ml-3 flex-1 text-gray-800"
                            />
                        </View>
                    </View>

                    {/* Students list */}
                    <View className="px-5">
                        {students[0]?.student?.map((studentId, index) => {
                            const studentData = users?.find(u => u.id == studentId)

                            if (!studentData) return null

                            const remainingFee = getStudentFeeSummary(studentData)
                            console.log("remianib", remainingFee)

                            const initials = studentData?.name
                                ?.split(" ")
                                ?.map(n => n[0])
                                ?.join("") || ""

                            return (
                                <TouchableOpacity
                                    key={index}
                                    activeOpacity={0.8}
                                    onPress={() => setSelectedStudent(studentData)}
                                    className="bg-white rounded-xl p-4 mb-4"
                                >

                                    {/* Top Row */}
                                    <View className="flex-row items-center justify-between">

                                        {/* Left Section */}
                                        <View className="flex-row items-center">

                                            {/* Avatar */}
                                            <View className="w-11 h-11 rounded-full bg-blue-500 items-center justify-center mr-3">
                                                <Text className="text-white font-bold">
                                                    {initials}
                                                </Text>
                                            </View>

                                            {/* Name + ID */}
                                            <View>
                                                <Text className="font-semibold text-gray-900">
                                                    {studentData?.name}
                                                </Text>
                                                <Text className="text-sm text-gray-500">
                                                    ID: {studentData?.id}
                                                </Text>
                                            </View>
                                        </View>

                                        {/* Right Section */}
                                        <View className="flex-row items-center">
                                            <Text className="text-xs font-semibold mr-2">
                                                {page === "Fees"
                                                    ? studentData?.status
                                                    : `${getPercentGrade(studentData?.grade, exams)}%`}
                                            </Text>

                                            <Text className="text-xs font-semibold mr-2">
                                                {page === "Fees"
                                                    ? ""
                                                    : `${getAttendancePercentage(studentData?.attendance)}%`}
                                            </Text>

                                            <Ionicons
                                                name="chevron-forward"
                                                size={20}
                                                color="#cbd5e1"
                                            />
                                        </View>
                                    </View>

                                    {/* Fees Section */}
                                    {page === "Fees" && (
                                        <View className="flex-row justify-between items-center mt-3">

                                            <View>
                                                <Text className="text-gray-500 text-sm">
                                                    Paid: ₹ {remainingFee?.totalFees}
                                                </Text>
                                                <Text className="text-green-500 font-semibold text-sm">
                                                    Due: ₹ {remainingFee?.totalFees - remainingFee?.totalPaid}
                                                </Text>
                                            </View>

                                            <Text className="text-gray-400 text-sm">
                                                Last: {remainingFee?.fees?.lastDate}
                                            </Text>

                                        </View>
                                    )}

                                </TouchableOpacity>
                            )
                        })}
                    </View>
                </View>)
            }




        </ScrollView>
    );
}




