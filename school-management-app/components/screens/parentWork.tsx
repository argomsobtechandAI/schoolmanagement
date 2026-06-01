import { getFeesRedux } from "@/redux/getData";
import { Ionicons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import { useEffect, useMemo, useState } from "react";
import { View, Text, TouchableOpacity, ScrollView } from "react-native";
import { useDispatch, useSelector } from "react-redux";

export default function ParentWork() {
  const dispatch = useDispatch();

  const { fees, parentStudent, studentClass } = useSelector(
    (state) => state.getData
  );

  const [selectedTab, setSelectedTab] = useState("Pending");


  useEffect(() => {
    if (!fees) {
      dispatch(getFeesRedux());
    }
  }, [dispatch, fees]);


  
  const feeSummary = useMemo(() => {
    if (!parentStudent?.fees?.length || !fees?.length) {
      return {
        totalFees: 0,
        totalPaid: 0,
        pendingFees: 0,
        pendingList: [],
        paidList: [],
      };
    }

    let totalFees = 0;
    let totalPaid = 0;
    let pendingList = [];
    let paidList = [];

    parentStudent.fees.forEach((studentFee) => {
      const mainFee = fees.find((f) => f.id == studentFee.feeId);

      if (!mainFee) return;

      const totalAmount = Number(mainFee.totalAmount) || 0;
      const paidAmount = Number(studentFee.paidAmount) || 0;

      totalFees += totalAmount;
      totalPaid += paidAmount;

      const feeData = {
        ...mainFee,
        paidAmount,
        pendingAmount: totalAmount - paidAmount,
      };

      if (paidAmount >= totalAmount) {
        paidList.push(feeData);
      } else {
        pendingList.push(feeData);
      }
    });

    return {
      totalFees,
      totalPaid,
      pendingFees: totalFees - totalPaid,
      pendingList,
      paidList,
    };
  }, [parentStudent, fees]);

  return (
    <ScrollView className="flex-1 bg-gray-100 p-4">
      {/* Header */}
      <View className="mb-4">
        <Text className="text-lg font-semibold text-gray-900">
          Fee Management
        </Text>
        <Text className="text-sm text-gray-500">
          {parentStudent?.name} • Class {studentClass?.className} -{" "}
          {studentClass?.section?.toUpperCase()}
        </Text>
      </View>

      {/* Outstanding Card */}
      <LinearGradient
        colors={["#2662EB", "#4338CA"]}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 0 }}
        style={{
          borderRadius: 20,
          padding: 20,
          marginBottom: 10,
        }}
      >
        <Text className="text-white text-sm mb-1">
          Total Outstanding
        </Text>

        <Text className="text-white text-3xl font-bold mb-2">
          ₹{feeSummary.pendingFees}
        </Text>

        <Text className="text-white font-light text-sm">
          {feeSummary.pendingList.length} invoices due for payment
        </Text>
      </LinearGradient>

      {/* Tabs */}
      <View className="flex-row justify-center items-center gap-2">
        <View className="flex-row bg-gray-200 w-[90%] rounded-xl p-1 my-4">
          {["Pending", "Paid History"].map((tab, index) => (
            <TouchableOpacity
              key={index}
              onPress={() => setSelectedTab(tab)}
              className={`w-[50%] py-2 ${
                selectedTab === tab && "bg-white rounded-lg"
              }`}
            >
              <Text
                className={`text-center ${
                  selectedTab === tab
                    ? "font-semibold text-gray-900"
                    : "text-gray-500"
                }`}
              >
                {tab}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        <Ionicons name="filter" size={22} color="#6B7280" />
      </View>

      {/* ---------------- PENDING FEES ---------------- */}
      {selectedTab === "Pending" &&
        feeSummary.pendingList.map((fee, index) => (
          <View
            key={index}
            className="bg-white rounded-2xl p-4 mb-4 shadow-sm"
          >
            <View className="flex-row justify-between items-center mb-2">
              <View>
                <Text className="font-semibold text-gray-900">
                  {fee.title}
                </Text>
                <Text className="text-sm text-gray-500">
                  Due: {fee.lastDate}
                </Text>
              </View>

              <Text className="text-red-500 font-semibold">
                ₹{fee.pendingAmount}
              </Text>
            </View>

            <TouchableOpacity className="bg-blue-600 py-3 rounded-xl">
              <Text className="text-white text-center font-semibold">
                Pay Now
              </Text>
            </TouchableOpacity>
          </View>
        ))}

      {/* ---------------- PAID FEES ---------------- */}
      {selectedTab === "Paid History" &&
        feeSummary.paidList.map((fee, index) => (
          <View
            key={index}
            className="bg-white rounded-2xl p-4 mb-4 shadow-sm"
          >
            <View className="flex-row justify-between items-center">
              <View>
                <Text className="font-semibold text-gray-900">
                  {fee.title}
                </Text>
                <Text className="text-sm text-gray-500">
                  Paid: ₹{fee.paidAmount}
                </Text>
              </View>

              <Text className="text-green-600 font-semibold">
                ✔ Paid
              </Text>
            </View>
          </View>
        ))}

      {/* Empty State */}
      {selectedTab === "Pending" &&
        feeSummary.pendingList.length === 0 && (
          <Text className="text-center text-gray-400 mt-10">
            No pending dues 🎉
          </Text>
        )}

      {selectedTab === "Paid History" &&
        feeSummary.paidList.length === 0 && (
          <Text className="text-center text-gray-400 mt-10">
            No payment history found
          </Text>
        )}
    </ScrollView>
  );
}