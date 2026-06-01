import { getInfoRedux, getMyselfRedux } from "@/redux/getData";
import { Ionicons } from "@expo/vector-icons";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { DrawerContentScrollView, DrawerItem, DrawerItemList } from "@react-navigation/drawer";
import { useRouter } from "expo-router";
import { Drawer } from "expo-router/drawer";
import { useEffect, useMemo, useState } from "react";
import { Linking, Text, TouchableOpacity, View } from "react-native";
import { useDispatch, useSelector } from "react-redux";


const CustomDrawer = ({ myself, info, ...props }) => {

    const dispatch = useDispatch()

    useEffect(() => {
        if (!myself) {
            dispatch(getMyselfRedux())
        }
    }, [dispatch])

    const socials = useMemo(() => {
        return info?.find((i) => !Array.isArray(i?.social))?.social || {};
    }, [info]);

    const router = useRouter()
    const [userType, setUserType] = useState<string | null>(null);
    const [loading, setLoading] = useState(true);



    // ✅ Fetch userType once
    useEffect(() => {
        const getType = async () => {
            const storedType = await AsyncStorage.getItem("userType");

            if (storedType) {
                setUserType(storedType.toLowerCase()); // normalize
            }

            setLoading(false);
        };

        getType();
    }, []);

    const signOutHandler = async () => {
        await AsyncStorage.removeItem("token");
        await AsyncStorage.removeItem("userType");

        dispatch({ type: "RESET_APP" }); // 🔥 reset redux

        router.replace("/"); // better than navigate
    };

    const drawer: Record<string, any[]> = {
        student: [
            { name: "/(drawer)/(tabs)/home", title: "Dashboard", iconName: "home" },
            { name: "/(drawer)/(tabs)/Assignments/work/work", title: "Course Work", iconName: "document-text" },
            { name: "/(drawer)/(tabs)/result", title: "My Grades", iconName: "people" },
            { name: "/(drawer)/(tabs)/Exams/work/work", title: "My Exams", iconName: "bar-chart" },
            { name: "/(drawer)/communication", title: "Communication", iconName: "chatbubbles" },
            { name: "/(drawer)/(tabs)/class", title: "Time Table", iconName: "calendar" },
            { name: "/(drawer)/(tabs)/profile", title: "My Profile", iconName: "person" },
            { name: "/(drawer)/gallery", title: "NewsLetter & Gallery", iconName: "image" }
        ],

        teacher: [
            { name: "/(drawer)/(tabs)/home", title: "Dashboard", iconName: "home" },
            { name: "/(drawer)/studentList", title: "Students List", iconName: "people" },
            { name: "/(drawer)/(tabs)/class", title: "Attendance Mgmt", iconName: "checkmark-circle" },
            { name: "/(drawer)/gradeingScreen", title: "Grades & Result", iconName: "bar-chart" },
            { name: "/(drawer)/(tabs)/result", title: "Student Complaints", iconName: "alert-circle" },
            { name: "/(drawer)/(tabs)/Assignments/work/work", title: "Assignments", iconName: "document-text" },
            { name: "/(drawer)/(tabs)/Exams/work/work", title: "Exams", iconName: "clipboard" },
            { name: "/(drawer)/communication", title: "Communication", iconName: "chatbubbles" },
            { name: "/(drawer)/timeTable", title: "Time Table", iconName: "calendar" },
            { name: "/(drawer)/(tabs)/profile", title: "My Profile", iconName: "person" },
            { name: "/(drawer)/gallery", title: "NewsLetter & Gallery", iconName: "image" }

        ],

        principal: [
            { name: "/(drawer)/(tabs)/home", title: "Dashboard", iconName: "speedometer" },
            { name: "/(drawer)/(tabs)/Assignment/work/work", title: "Students Performance", iconName: "checkmark-done-circle" },
            { name: "/(drawer)/(tabs)/Assignment/work/work", title: "Student Directory", iconName: "business" },
            { name: "/(drawer)/(tabs)/class", title: "Fee Management", iconName: "cash" },
            { name: "/(drawer)/parentDirectory", title: "Staff Directory", iconName: "people" },
            { name: "/(drawer)/timeTable", title: "Academic Calendar", iconName: "calendar" },
            { name: "/(drawer)/notification", title: "Notifications", iconName: "notifications" },
            { name: "/(drawer)/(tabs)/Management/work/work", title: "Classes", iconName: "school" },
            { name: "/(drawer)/(tabs)/profile", title: "My Profile", iconName: "person" },
            { name: "/(drawer)/gallery", title: "NewsLetter & Gallery", iconName: "image" }
        ],

        parent: [
            { name: "/(drawer)/(tabs)/home", title: "Dashboard", iconName: "home" },
            { name: "/(drawer)/(tabs)/AssignmentsParent/work/work", title: "Child's Work", iconName: "document-text" },
            { name: "/(drawer)/(tabs)/result", title: "Child's Result", iconName: "bar-chart" },
            { name: "/(drawer)/communication", title: "Communication", iconName: "chatbubbles" },
            { name: "/(drawer)/timeTable", title: "Time Table", iconName: "calendar" },
            { name: "/(drawer)/(tabs)/class", title: "Fees and Due", iconName: "cash" },
            { name: "/(drawer)/(tabs)/Assignments/work/work", title: "Complaints", iconName: "alert-circle" },
            { name: "/(drawer)/(tabs)/profile", title: "My Profile", iconName: "person" },
            { name: "/(drawer)/gallery", title: "NewsLetter & Gallery", iconName: "image" }
        ],

        public: [
            { name: "/(drawer)/(tabs)/home", title: "Overview", iconName: "grid" },
            { name: "/(drawer)/(tabs)/Assignment/work", title: "Users", iconName: "people" },
            { name: "/(drawer)/(tabs)/class", title: "System", iconName: "settings" },
            { name: "/(drawer)/(tabs)/result", title: "Logs", iconName: "document-text" },
            { name: "/(drawer)/(tabs)/profile", title: "Profile", iconName: "person" },
            { name: "/(drawer)/gallery", title: "NewsLetter & Gallery", iconName: "image" }
        ]
    };

    const role = drawer[userType] ? userType : "Student";

    if (loading) {
        return null
    }

    return (
        <DrawerContentScrollView {...props} style={{ backgroundColor: "#fff" }} contentContainerStyle={{ flex: 1, padding: 0 }}>

            <View className="bg-blue-600 p-4">
                <Text className="text-white text-xl font-bold">
                    The Arch School
                </Text>

                <View className="flex-row items-center mt-4 gap-3">
                    <View className="h-12 w-12 rounded-full bg-blue-500 items-center justify-center">
                        <Text className="text-white font-bold">{myself?.name?.split(" ")?.map((s) => s[0]?.toUpperCase())}</Text>
                    </View>

                    <View>
                        <Text className="text-white font-semibold text-lg">
                            {myself?.name}
                        </Text>

                    </View>
                </View>
            </View>
            <View className="mt-2">
                {drawer[role]?.map((item, index) => (
                    <DrawerItem
                        key={index}
                        label={item.title}
                        labelStyle={{ color: "black" }}
                        icon={({ size }) => (
                            <Ionicons
                                name={item.iconName}
                                size={size}
                                color="#2563EB"
                            />
                        )}
                        onPress={() =>
                            router.push(`${item.name}`)
                        }
                    />
                ))}
            </View>

            <View className="flex flex-row justify-between items-center my-2 px-4">

                <TouchableOpacity onPress={() => socials?.linkedin && Linking.openURL(socials.linkedin)}>
                    <Ionicons name="logo-linkedin" size={24} color="blue" />
                </TouchableOpacity>

                <TouchableOpacity onPress={() => socials?.whatsapp && Linking.openURL(socials.whatsapp)}>
                    <Ionicons name="logo-whatsapp" size={24} color="green" />
                </TouchableOpacity>

                <TouchableOpacity onPress={() => socials?.twitter && Linking.openURL(socials.twitter)}>
                    <Ionicons name="logo-twitter" size={24} color="skyblue" />
                </TouchableOpacity>

                <TouchableOpacity onPress={() => socials?.insta && Linking.openURL(socials.insta)}>
                    <Ionicons name="logo-instagram" size={24} color="purple" />
                </TouchableOpacity>

            </View>

            <TouchableOpacity onPress={signOutHandler} className="flex absolute bottom-4 flex-row px-6 p-2 bg-red-200 w-full rounded-lg justify-start items-center">
                <Text className="font-bold text-red-500 text-lg">Sign Out</Text>
            </TouchableOpacity>
        </DrawerContentScrollView>
    )
}

export default function Layout() {
    // ✅ assume role is stored like: state.auth.role
    const { myself, info } = useSelector((state) => state.getData)
    const dispatch = useDispatch()
    const router = useRouter()

    useEffect(() => {
        if (!myself) {
            dispatch(getMyselfRedux())
        }
        if (!info) {
            dispatch(getInfoRedux())
        }
    }, [dispatch])

    const options = {
        title: "The Arch School",
        drawerLabel: "Dashboard",
        headerStyle: { backgroundColor: "#2563EB" },
        headerTintColor: "#fff",
        headerRight: () => (
            <TouchableOpacity onPress={() => router.push("/(drawer)/notifications")} className="pr-4">
                <View className="relative">
                    <Ionicons name="notifications" size={26} color="white" />
                    <View className="absolute -right-2 -top-2 h-5 w-5 rounded-full bg-red-600 border border-white items-center justify-center">
                        <Text className="text-white text-[10px] font-bold">
                            {myself?.notification?.filter((c) => c.read === false)?.length}
                        </Text>
                    </View>
                </View>
            </TouchableOpacity>
        ),
    }


    return (
        <Drawer drawerContent={(props) => <CustomDrawer {...props} myself={myself} info={info} />}>
            <Drawer.Screen
                name="(tabs)"
                options={options}
            />
            <Drawer.Screen
                name="communication"
                options={options}
            />

            <Drawer.Screen
                name="studentList"
                options={options}
            />

            <Drawer.Screen
                name="timeTable"
                options={options}
            />

            <Drawer.Screen
                name="parentDirectory"
                options={options}
            />

            <Drawer.Screen
                name="gradeingScreen"
                options={options}
            />

            <Drawer.Screen
                name="billBoard"
                options={options}
            />

            <Drawer.Screen
                name="eventsCalender"
                options={options}
            />

            <Drawer.Screen
                name="notifications"
                options={options}
            />

            <Drawer.Screen
                name="activity"
                options={options}
            />

            <Drawer.Screen
                name="gallery"
                options={options}
            />

        </Drawer>

    );
}