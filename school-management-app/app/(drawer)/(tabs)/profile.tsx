import { View, Text, ScrollView, Pressable, Switch, Linking, Modal, TouchableWithoutFeedback, Keyboard, KeyboardAvoidingView, Platform } from "react-native";
import { Ionicons, FontAwesome, Entypo, Feather } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import { useEffect, useMemo, useState } from "react";
import { useRouter } from "expo-router";
import { useDispatch, useSelector } from "react-redux";
import HomeIcon from "@/components/icons/HomeIcon";
import { getClassesRedux, getExamsRedux, getMyselfRedux } from "@/redux/getData";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { TextInput } from "react-native";
import { Toast } from "toastify-react-native";
import { apiFunction } from "@/api/apiFunction";
import { updateUserApi } from "@/api/apis";
import { getAttendancePercentage } from "@/components/functions/getPercentageFunction";
import { getPercentGrade } from "@/components/functions/getPercentageGrade";

export default function Profile() {

    const { classes, myself, teacherClass, studentClass, users, exams } = useSelector(
        (state) => state.getData
    );
    const [openPasswordChangeModal, setOpenPasswordChangeModal] = useState(false)
    const [oldPassword, setOldPassword] = useState("")
    const [newPassword, setNewPassword] = useState("")
    const [showOld, setShowOld] = useState(false)
    const [showNew, setShowNew] = useState(false)
    const [confirmPassword, setConfirmPassword] = useState("")
    const [showConfirm, setShowConfirm] = useState(false)


    const [userType, setUserType] = useState("")

    useEffect(() => {
        const fetchUserType = async () => {
            const storedType = await AsyncStorage.getItem("userType");
            if (storedType) {
                setUserType(storedType)
            }
        }
        fetchUserType()
    })

    const dispatch = useDispatch();



    useEffect(() => {
        if (!myself) {
            dispatch(getMyselfRedux());
        }
        if(!exams){
            dispatch(getExamsRedux())
        }

        if (!classes || classes.length === 0) {
            dispatch(getClassesRedux());
        }
    }, [dispatch]);

    const router = useRouter();

    const myClasses = useMemo(() => {
        if (!classes || !myself) return [];

        return classes?.map((item) => {
            const matchedTeacher = Array.isArray(item?.teachersSubject)
                ? item.teachersSubject.filter(
                    (teacher) => teacher?.teacher == myself?.id
                )
                : null;



            if (!matchedTeacher) return null;

            console.log("Matched Teacher for class", item?.className, ":", matchedTeacher);

            return {
                ...item,
                teacherSubject: matchedTeacher,
            };
        })
            .filter(Boolean);
    }, [classes, myself]);

    const [notifications, setNotifications] = useState(false)

    const signOutHandler = async () => {
        await AsyncStorage.removeItem("token");
        await AsyncStorage.removeItem("userType");

        dispatch({ type: "RESET_APP" }); 

        router.replace("/"); 
    };

    const handleSubmit = async () => {
        if (newPassword !== confirmPassword) {
            Toast.error("New password and confirm password do not match.");
            return;
        }
        
        const response = await apiFunction(updateUserApi, [], { ...myself, password: newPassword }, "put", true)

        if (response.success) {
            Toast.success("Password changed successfully.")
            setOpenPasswordChangeModal(false)
        } else {
            Toast.error(response.message || "Failed to change password. Please try again.")
        }
    }


    return (
        <ScrollView className="flex-1 bg-gray-100">
            {/* Top Gradient Section */}

            <LinearGradient style={{ height: 100, display: "flex", justifyContent: "flex-end", alignItems: "center" }} colors={["#2563EB", "#4238CA"]} start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }}>

            </LinearGradient>

            <View className="flex justify-center items-center">
                <View className="h-24 w-24 rounded-full bg-blue-300 -mt-[10%] items-center justify-center border-4 border-white">
                    <Text className="text-3xl font-bold text-black">{myself?.name?.split(" ")?.map((n) => n[0]?.toUpperCase() || "").join("")}</Text>
                </View>

            </View>



            {/* Name Section */}
            <View className="items-center mt-4">
                <Text className="text-xl font-bold text-gray-900">{myself?.name || "Alice Johnson"}</Text>

                <View className="flex-row items-center gap-2 mt-1">
                    <View className="px-3 py-1 rounded-full bg-indigo-100">
                        <Text className="text-xs font-semibold text-indigo-600">
                            {userType}
                        </Text>
                    </View>
                    <Text className="text-xs text-gray-500">ID : {myself?.id || "101"}</Text>
                </View>
            </View>

            {/* Contact Details */}
            <View className="bg-white mx-4 mt-6 rounded-2xl p-4 shadow-sm">
                <Text className="text-sm font-semibold text-gray-800 mb-4">
                    CONTACT DETAILS
                </Text>

                {/* Email */}
                <View className="flex-row items-center mb-4">
                    <View className="h-10 w-10 rounded-full bg-blue-100 items-center justify-center mr-3">
                        <Ionicons name="mail" size={18} color="#2563eb" />
                    </View>
                    <View>
                        <Text className="text-xs text-gray-400">EMAIL</Text>
                        <Text className="text-sm font-medium text-gray-800">
                            {myself?.email || "alice.johnson@school.edu"}
                        </Text>
                    </View>
                </View>

                {/* Phone */}
                <View className="flex-row items-center mb-4">
                    <View className="h-10 w-10 rounded-full bg-green-100 items-center justify-center mr-3">
                        <Ionicons name="call" size={18} color="#16a34a" />
                    </View>
                    <View>
                        <Text className="text-xs text-gray-400">PHONE</Text>
                        <Text className="text-sm font-medium text-gray-800">
                            {myself?.phone || "+1 (555) 123-4567"}
                        </Text>
                    </View>
                </View>

                {/* Address */}
                <View className="flex-row items-center">
                    <View className="h-10 w-10 rounded-full bg-orange-100 items-center justify-center mr-3">
                        <Entypo name="location-pin" size={18} color="#ea580c" />
                    </View>
                    <View>
                        <Text className="text-xs text-gray-400">ADDRESS</Text>
                        <Text className="text-sm font-medium text-gray-800">
                            {myself?.address || "123 Main St, Springfield"}
                        </Text>
                    </View>
                </View>
            </View>

            {/* Connect Section */}
            <View className="bg-white mx-4 mt-6 rounded-2xl p-4 shadow-sm mb-6">
                <Text className="text-sm font-semibold text-gray-800 mb-4">
                    CONNECT
                </Text>

                <View className="flex-row gap-2 justify-between">
                    <Pressable
                        className="flex-1 items-center"
                        onPress={() => {
                            const url = myself?.links?.fb || "https://www.facebook.com";
                            Linking.openURL(url);
                        }}
                    >
                        <SocialButton
                            icon={<FontAwesome name="facebook" size={22} color="#1877F2" />}
                            label="Facebook"
                        />
                    </Pressable>

                    <Pressable
                        className="flex-1 items-center"
                        onPress={() => {
                            const url = myself?.links?.twitter || "https://www.twitter.com";
                            Linking.openURL(url);
                        }}
                    >
                        <SocialButton
                            icon={<FontAwesome name="twitter" size={22} color="#1DA1F2" />}
                            label="Twitter"
                        />
                    </Pressable>

                    <Pressable
                        className="flex-1 items-center"
                        onPress={() => {
                            const url = myself?.links?.insta || "https://www.instagram.com";
                            Linking.openURL(url);
                        }}
                    >
                        <SocialButton
                            icon={<FontAwesome name="instagram" size={22} color="#E1306C" />}
                            label="Instagram"
                        />
                    </Pressable>

                    <Pressable
                        className="flex-1 items-center"
                        onPress={() => {
                            const url = myself?.links?.linkedin || "https://www.linkedin.com";
                            Linking.openURL(url);
                        }}
                    >
                        <SocialButton
                            icon={<FontAwesome name="linkedin" size={22} color="#0A66C2" />}
                            label="LinkedIn"
                        />
                    </Pressable>
                </View>
            </View>

            {/* STUDENT INFO */}
            {userType === "student" && <View className="bg-white rounded-2xl p-4 mb-6 shadow-sm">
                <Text className="text-sm font-semibold text-gray-800 mb-4">
                    STUDENT INFO
                </Text>

                {/* GPA & Attendance */}
                <View className="flex-row justify-between mb-4">
                    <InfoBox
                        label="GPA"
                        value={`${getPercentGrade(myself?.grade, exams) || 0}`}
                        bg="bg-blue-50"
                        text="text-blue-700"
                    />
                    <InfoBox
                        label="ATTENDANCE"
                        value={`${getAttendancePercentage(myself?.attendance) || 0}`}
                        bg="bg-green-50"
                        text="text-green-700"
                    />
                </View>

                {/* Current Class */}
                <InfoRow
                    icon={<Ionicons name="school" size={18} color="#4f46e5" />}
                    title="CURRENT CLASS"
                    subtitle={`Class-${studentClass?.className}-${studentClass?.section?.toUpperCase()}`}
                    bg="bg-indigo-100"
                />

                {/* Parent */}
                <InfoRow
                    icon={<Ionicons name="person" size={18} color="#db2777" />}
                    title="PARENT / GUARDIAN"
                    subtitle={users?.find((u)=> u.id == myself?.connections[0])?.name}
                    extra=""
                    bg="bg-pink-100"
                />
            </View>}

            {userType === "teacher" &&
                <View className="bg-white rounded-2xl p-4 shadow-sm">

                    {/* Section Title */}
                    <Text className="text-xs font-semibold text-gray-500 mb-4">
                        ACADEMIC DETAILS
                    </Text>

                    {/* Department */}
                    <View className="flex-row items-center gap-3 mb-5">
                        <View className="bg-purple-100 p-3 rounded-xl">
                            <HomeIcon size={18} color="#7C3AED" />
                        </View>
                        <View>
                            <Text className="text-xs text-gray-500">DEPARTMENT</Text>
                            <Text className="text-sm font-semibold text-gray-800">
                                {teacherClass?.subject || "Mathematics"}
                            </Text>
                        </View>
                    </View>

                    {/* Assigned Classes */}
                    <Text className="text-xs font-semibold text-gray-500 mb-3">
                        ASSIGNED CLASSES
                    </Text>

                    {myClasses && myClasses.length > 0 ? (
                        myClasses.map((item) => (
                            item.teacherSubject?.length > 0 && (
                                <ClassItem
                                    key={item.id}
                                    color="bg-blue-500"
                                    className={`${item?.className}-${item?.section?.toUpperCase()}`}
                                    subject={item?.teacherSubject.find(t => t.teacher == myself?.id)?.subject || "Unknown Subject"}
                                    students={`${item?.student?.length || 0} Students`}
                                />
                            )))

                    ) : (
                        <Text className="text-sm text-gray-500">No classes assigned yet.</Text>
                    )}

                </View>
            }

            {/* APP SETTINGS */}
            <View className="bg-white rounded-2xl p-4 my-6 shadow-sm">
                <Text className="text-sm font-semibold text-gray-800 mb-4">
                    APP SETTINGS
                </Text>

                {/* Notifications */}
                <View className="flex-row items-center justify-between py-3">
                    <View className="flex-row items-center gap-3">
                        <Feather name="bell" size={18} color="#6b7280" />
                        <Text className="text-gray-800 font-medium">
                            Notifications
                        </Text>
                    </View>
                    <Switch
                        value={notifications}
                        onValueChange={setNotifications}
                        trackColor={{ false: "#e5e7eb", true: "#2563eb" }}
                        thumbColor="#ffffff"

                    />
                </View>

                <Divider />

                <SettingRow
                    onPress={() => setOpenPasswordChangeModal(true)}
                    icon="lock"
                    label="Change Password"
                />

                <Divider />

                <SettingRow
                    icon="shield"
                    label="Privacy Policy"
                />
            </View>

            {/* SIGN OUT */}
            <Pressable onPress={signOutHandler} className="bg-red-50 py-4 rounded-xl flex-row justify-center items-center mb-4">
                <Ionicons name="log-out-outline" size={18} color="#dc2626" />
                <Text className="text-red-600 font-semibold ml-2">
                    Sign Out
                </Text>
            </Pressable>

            {/* FOOTER */}
            <Text className="text-center text-xs text-gray-400 mb-6">
                School Management App v1.2.0
            </Text>

            <Modal transparent animationType="fade" visible={openPasswordChangeModal}>
                <TouchableWithoutFeedback onPress={Keyboard.dismiss}>
                    <View className="flex-1 bg-black/50 justify-center px-6">
                        <KeyboardAvoidingView behavior={ "padding" } className="bg-white rounded-2xl p-5">

                            <Text className="text-lg font-semibold mb-4">
                                Change Password
                            </Text>

                            {/* Old Password */}
                            <View className="mb-3">
                                <Text className="text-sm text-gray-600 mb-1">
                                    Old Password
                                </Text>
                                <View className="flex-row items-center border rounded-xl px-3">
                                    <TextInput
                                        secureTextEntry={!showOld}
                                        value={oldPassword}
                                        onChangeText={setOldPassword}
                                        className="flex-1 py-3"
                                        placeholder="Enter old password"
                                    />
                                    <Pressable onPress={() => setShowOld(!showOld)}>
                                        <Ionicons
                                            name={showOld ? "eye-off" : "eye"}
                                            size={20}
                                            color="gray"
                                        />
                                    </Pressable>
                                </View>
                            </View>

                            {/* New Password */}
                            <View className="mb-3">
                                <Text className="text-sm text-gray-600 mb-1">
                                    New Password
                                </Text>
                                <View className="flex-row items-center border rounded-xl px-3">
                                    <TextInput
                                        secureTextEntry={!showNew}
                                        value={newPassword}
                                        onChangeText={setNewPassword}
                                        className="flex-1 py-3"
                                        placeholder="Enter new password"
                                    />
                                    <Pressable onPress={() => setShowNew(!showNew)}>
                                        <Ionicons
                                            name={showNew ? "eye-off" : "eye"}
                                            size={20}
                                            color="gray"
                                        />
                                    </Pressable>
                                </View>
                            </View>

                            {/* Confirm Password */}
                            <View className="mb-4">
                                <Text className="text-sm text-gray-600 mb-1">
                                    Confirm Password
                                </Text>
                                <View className="flex-row items-center border rounded-xl px-3">
                                    <TextInput
                                        secureTextEntry={!showConfirm}
                                        value={confirmPassword}
                                        onChangeText={setConfirmPassword}
                                        className="flex-1 py-3"
                                        placeholder="Confirm new password"
                                    />
                                    <Pressable onPress={() => setShowConfirm(!showConfirm)}>
                                        <Ionicons
                                            name={showConfirm ? "eye-off" : "eye"}
                                            size={20}
                                            color="gray"
                                        />
                                    </Pressable>
                                </View>
                            </View>

                            {/* Buttons */}
                            <View className="flex-row justify-end gap-3">
                                <Pressable
                                    className="px-4 py-2 rounded-xl bg-gray-200"
                                    onPress={() => setOpenPasswordChangeModal(false)}
                                >
                                    <Text className="text-gray-700">Cancel</Text>
                                </Pressable>

                                <Pressable
                                    className="px-4 py-2 rounded-xl bg-blue-600"
                                    onPress={handleSubmit}
                                >
                                    <Text className="text-white font-medium">
                                        Update
                                    </Text>
                                </Pressable>
                            </View>

                        </KeyboardAvoidingView>
                    </View>
                </TouchableWithoutFeedback>
            </Modal>
        </ScrollView>
    );
}

/* ---------- Small Reusable Button ---------- */
function SocialButton({
    icon,
    label,
}: {
    icon: React.ReactNode;
    label: string;
}) {
    return (
        <Pressable className="items-center w-full py-3 rounded-xl bg-gray-50">
            {icon}
            <Text className="text-xs mt-1 font-medium text-gray-700">
                {label}
            </Text>
        </Pressable>
    );
}

function InfoBox({
    label,
    value,
    bg,
    text,
}: any) {
    return (
        <View className={`w-[48%] flex justify-center items-center rounded-xl p-4 ${bg}`}>
            <Text className="text-xs font-semibold text-gray-500 mb-1">
                {label}
            </Text>
            <Text className={`text-xl font-bold ${text}`}>
                {value}
            </Text>
        </View>
    );
}

function InfoRow({
    icon,
    title,
    subtitle,
    extra,
    bg,
}: any) {
    return (
        <View className="flex-row items-center mt-4">
            <View className={`h-10 w-10 rounded-full ${bg} items-center justify-center mr-3`}>
                {icon}
            </View>
            <View>
                <Text className="text-xs text-gray-400">{title}</Text>
                <Text className="text-sm font-medium text-gray-800">
                    {subtitle}
                </Text>
                {extra && (
                    <Text className="text-xs text-gray-500">{extra}</Text>
                )}
            </View>
        </View>
    );
}

function SettingRow({ icon, label, onPress }: any) {
    return (
        <Pressable onPress={onPress} className="flex-row items-center justify-between py-4">
            <View className="flex-row items-center gap-3">
                <Feather name={icon} size={18} color="#6b7280" />
                <Text className="text-gray-800 font-medium">
                    {label}
                </Text>
            </View>
            <Ionicons name="chevron-forward" size={18} color="#9ca3af" />
        </Pressable>
    );
}

function Divider() {
    return <View className="h-[1px] bg-gray-200" />;
}

function ClassItem({
    color,
    className,
    subject,
    students,
}: {
    color: string;
    className: string;
    subject: string;
    students: string;
}) {
    return (
        <View className="flex-row items-center justify-between bg-gray-50 rounded-xl p-3 mb-3">

            <View className="flex-row items-center gap-3">
                <View className={`w-1.5 h-10 rounded-full ${color}`} />

                <View>
                    <Text className="text-sm font-semibold text-gray-800">
                        {className}
                    </Text>
                    <Text className="text-xs text-gray-500">
                        {subject}
                    </Text>
                </View>
            </View>

            <View className="bg-white px-3 py-1 rounded-lg border border-gray-200">
                <Text className="text-xs text-gray-600">
                    {students}
                </Text>
            </View>

        </View>
    );
}