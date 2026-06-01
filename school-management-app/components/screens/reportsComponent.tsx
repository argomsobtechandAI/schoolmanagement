import { getComplaintByIdRedux } from "@/redux/getData";
import { useEffect } from "react";
import { View, Text, ScrollView, TouchableOpacity } from "react-native";
import { useDispatch, useSelector } from "react-redux";

export default function ReportsComponent() {
  const { studentClass, parentStudent, complaintById } = useSelector(
    (state) => state.getData
  );

  const dispatch = useDispatch();

  /* ---------------- FETCH COMPLAINTS ---------------- */
  useEffect(() => {
    if (parentStudent?.id) {
      dispatch(getComplaintByIdRedux(parentStudent.id));
    }
  }, [dispatch, parentStudent?.id]);

  /* ---------------- SAFE INITIALS ---------------- */
  const initials =
    parentStudent?.name
      ?.trim()
      ?.split(" ")
      ?.filter(Boolean)
      ?.slice(0, 2)
      ?.map((u) => u[0]?.toUpperCase())
      ?.join("") || "NA";

  return (
    <ScrollView className="flex-1 bg-gray-100 p-4">
      {/* Student Info Card */}
      <View className="bg-white rounded-2xl p-4 mb-4 flex-row items-center gap-3 shadow-sm">
        <View className="w-12 h-12 rounded-full bg-blue-500 items-center justify-center">
          <Text className="text-white font-bold text-lg">
            {initials}
          </Text>
        </View>

        <View>
          <Text className="font-semibold text-gray-900">
            {parentStudent?.name || "Student"}
          </Text>
          <Text className="text-sm text-gray-500">
            Class {studentClass?.className || "-"}-
            {studentClass?.section?.toUpperCase() || "-"}
          </Text>
        </View>
      </View>

      {/* Complaints List */}
      {complaintById?.length > 0 ? (
        complaintById.map((complain, index) => (
          <View
            key={index}
            className="bg-white rounded-2xl p-4 mb-4 shadow-sm"
          >
            <View className="flex-row justify-between items-center mb-2">
              <View className="flex-row items-center gap-2">
                <Text className="text-red-500">⚠</Text>
                <Text className="font-semibold text-gray-900">
                  {complain?.type || "Complaint"}
                </Text>
              </View>

              <View className="bg-orange-100 px-3 py-1 rounded-full">
                <Text className="text-orange-600 text-xs font-semibold">
                  {complain?.level || "LOW"}
                </Text>
              </View>
            </View>

            <Text className="text-gray-600 italic mb-3">
              {complain?.content || "-"}
            </Text>

            <View className="flex-row justify-between items-center">
              <Text className="text-sm text-gray-400">
                📅{" "}
                {complain?.created_at
                  ? complain.created_at.split("T")[0]
                  : "-"}
              </Text>

              <TouchableOpacity>
                <Text className="text-blue-600 text-sm font-medium">
                  Contact Teacher
                </Text>
              </TouchableOpacity>
            </View>
          </View>
        ))
      ) : (
        <View className="items-center mt-20">
          <Text className="text-gray-400 text-sm">
            No complaints found 🎉
          </Text>
        </View>
      )}
    </ScrollView>
  );
}