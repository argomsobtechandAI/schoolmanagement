import { View, Text, ScrollView, TouchableOpacity } from "react-native";
import { FontAwesome5, Ionicons } from "@expo/vector-icons";
import {  useDispatch, useSelector } from "react-redux";
import {
  getClassesRedux,
  getMyselfRedux,
  getUserRedux,
  setTeacherClass,
} from "@/redux/getData";
import { useRouter } from "expo-router";
import { useEffect, useMemo } from "react";
import AsyncStorage from "@react-native-async-storage/async-storage";


export default function SelectClassesScreen() {
  const { classes,  myself } = useSelector(
    (state) => state.getData
  );

  const dispatch = useDispatch();
  const router = useRouter();


  useEffect(() => {

    if (!myself) {
      dispatch(getMyselfRedux());
    }

    if (!classes || classes.length === 0) {
      dispatch(getClassesRedux());
    }
  }, [dispatch]);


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


  const signOutHandler = async () => {
    await AsyncStorage.removeItem("token");

    router.replace("/login");
  };

  return (
    <ScrollView className="flex-1 bg-gray-50 px-4 pt-6 mt-10">
      {/* Header */}
      <View className="flex-row justify-between items-center mb-6">
        <View>
          <Text className="text-xl font-bold text-gray-900">
            My Classes
          </Text>
          <Text className="text-sm text-gray-500">
            Select a class to manage
          </Text>
        </View>

        <View className="h-10 w-10 rounded-full bg-sky-600 justify-center items-center">
          <Text className="text-white font-semibold">
            {myself?.name?.[0] || "T"}
          </Text>
        </View>
      </View>

      {/* Classes List */}
      <View className="space-y-4">
        {myClasses?.length > 0 ? (
          myClasses?.map((item) => (
            item.teacherSubject?.length > 0 && (
            <TouchableOpacity
              key={item?.id}
              activeOpacity={0.85}
              onPress={() => {
                dispatch(setTeacherClass(item));
                router.navigate("/(drawer)/(tabs)/home");
              }}
              className="bg-white rounded-2xl flex-row overflow-hidden shadow-sm"
            >
              <View className="w-1 bg-blue-600" />

              <View className="flex-1 p-4">
                <View className="flex-row justify-between items-center mb-1">
                  <Text className="text-base font-semibold text-gray-900">
                    {item?.teacherSubject?.[0]?.subject || "Unknown Subject"}
                  </Text>

                  <View className="h-8 w-8 rounded-full bg-gray-100 justify-center items-center">
                    <Ionicons
                      name="arrow-forward"
                      size={16}
                      color="#6B7280"
                    />
                  </View>
                </View>

                <Text className="text-sm text-gray-500 mb-3">
                  {item?.className || "No Class Name"}-{item?.section?.toUpperCase() || "No Section"}
                </Text>

                <View className="flex-row items-center">
                  <View className="flex-row items-center mr-4">
                    <Ionicons
                      name="people-outline"
                      size={14}
                      color="#6B7280"
                    />
                    <Text className="text-xs text-gray-600 ml-1">
                      {Array.isArray(item?.student)
                        ? item.student.length
                        : 0}{" "}
                      Students
                    </Text>
                  </View>

                  <View className="flex-row items-center">
                    <FontAwesome5
                      name="user"
                      size={12}
                      color="#6B7280"
                    />
                    <Text className="text-xs text-gray-600 ml-1">
                      {`${item?.teachersSubject?.length} Teachers` || "N/A"}
                    </Text>
                  </View>
                </View>
              </View>
            </TouchableOpacity>
          )))
        ) : (
          <Text className="text-center text-gray-400 mt-10">
            No assigned classes found
          </Text>
        )}
      </View>

      {/* Sign Out */}
      <TouchableOpacity
        onPress={signOutHandler}
        className="flex-row justify-center items-center mt-12 mb-6"
      >
        <Ionicons
          name="log-out-outline"
          size={18}
          color="#6B7280"
        />
        <Text className="text-gray-500 font-medium ml-2">
          Sign Out
        </Text>
      </TouchableOpacity>
    </ScrollView>
  );
}