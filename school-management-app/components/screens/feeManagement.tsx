import { getFeesRedux } from "@/redux/getData";
import { Ionicons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import { useRouter } from "expo-router";
import { useEffect, useMemo } from "react";
import { Text, TouchableOpacity, View } from "react-native";
import { useDispatch, useSelector } from "react-redux";

export function FeeManagementScreen({
  selectedStudent,
  selectedClass,
  selectedSection,
}) {
  const { fees } = useSelector((state) => state.getData);
  const dispatch = useDispatch();
  const router = useRouter();

  useEffect(() => {
    if (!fees) {
      dispatch(getFeesRedux());
    }
  }, [dispatch]);

  // ✅ Memoized Fee Summary (No Infinite Loop)
  const feesStruc = useMemo(() => {
    if (!selectedStudent?.fees?.length || !fees?.length) {
      return {
        totalFees: 0,
        totalPaid: 0,
        pendingFees: 0,
      };
    }

    let totalFees = 0;
    let totalPaid = 0;

    selectedStudent.fees.forEach((fee) => {
      const mainFee = fees.find((f) => f.id == fee.feeId);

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
  }, [selectedStudent, fees]);

  return (
    <View className="flex-1 bg-gray-100 px-4 pt-4">
      {/* Header */}
      <View className="mb-4">
        <View className="flex-row gap-2 items-center">
          <TouchableOpacity onPress={() => router.back()}>
            <Ionicons name="chevron-back" size={20} color="#4F5866" />
          </TouchableOpacity>

          <View>
            <Text className="text-xl font-bold text-gray-800">
              Fee Management
            </Text>
            <Text className="text-sm text-gray-500">
              Fee Details: {selectedStudent?.name}
            </Text>
          </View>
        </View>
      </View>

      {/* Student Card */}
      <LinearGradient
        colors={["#9133E9", "#4938CC"]}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={{ borderRadius: 20, padding: 20, marginBottom: 12 }}
      >
        <View className="flex-row items-center mb-4">
          <View className="w-12 h-12 rounded-full bg-purple-300 items-center justify-center mr-3">
            <Text className="text-purple-800 font-bold">
              {selectedStudent?.name
                ?.split(" ")
                .map((nm) => nm[0]?.toUpperCase())
                .join("")}
            </Text>
          </View>

          <View>
            <Text className="text-white font-semibold text-lg">
              {selectedStudent?.name}
            </Text>
            <Text className="text-purple-200 text-sm">
              ID: {selectedStudent?.id} • Class {selectedClass} Section{" "}
              {selectedSection}
            </Text>
          </View>
        </View>

        <View className="flex-row justify-between">
          <View>
            <Text className="text-purple-200 text-xs">TOTAL PAID</Text>
            <Text className="text-white text-lg font-bold">
              ₹{feesStruc.totalPaid}
            </Text>
          </View>

          <View>
            <Text className="text-purple-200 text-xs">OUTSTANDING</Text>
            <Text className="text-white text-lg font-bold">
              ₹{feesStruc.pendingFees}
            </Text>
          </View>
        </View>
      </LinearGradient>

      {/* Payment History */}
      <View className="mb-6">
        <Text className="text-base font-semibold text-gray-800 mb-3">
          Payment History
        </Text>

        {selectedStudent?.fees?.length ? (
          selectedStudent.fees.map((fe, ind) => {
            const mainFee = fees?.find((f) => f.id == fe.feeId);

            return (
              <View
                key={ind}
                className="bg-white rounded-xl p-4 mb-3 flex-row justify-between items-center"
              >
                <View>
                  <Text className="font-semibold text-gray-800">
                    {mainFee?.title || "Fee"}
                  </Text>
                  <Text className="text-xs text-gray-500">
                    {mainFee?.lastDate || "-"} • Total: ₹
                    {mainFee?.totalAmount || 0}
                  </Text>
                </View>

                <View className="items-end">
                  <Text className="text-green-600 font-semibold mb-1">
                    PAID
                  </Text>
                  <Text className="font-bold text-gray-800">
                    ₹{fe?.paidAmount || 0}
                  </Text>
                </View>
              </View>
            );
          })
        ) : (
          <Text className="text-gray-500 text-sm">
            No payment records available.
          </Text>
        )}
      </View>
    </View>
  );
}