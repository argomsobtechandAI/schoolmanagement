import React, { useEffect, useMemo, useState } from "react";
import { View, Text, TextInput, ScrollView, TouchableOpacity } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useDispatch, useSelector } from "react-redux";
import { getUserRedux } from "@/redux/getData";



const filters = [
  "All",
  "Teacher",
  "Admin",
  "public",
];


export default function StaffDirectoryScreen() {
  const [search, setSearch] = useState("");
  const { users } = useSelector((state) => state.getData)
  const [activeFilter, setActiveFilter] = useState("All");
  const dispatch = useDispatch()

  useEffect(() => {
    if (!users) {
      dispatch(getUserRedux())
    }
  }, [dispatch])

  const filteredStaff = useMemo(() => {
    if (!users?.length) return [];

    return users.filter((staff) =>
      activeFilter === "All"
        ? ["teacher", "public", "admin"].includes(staff.type)
        : staff.type === activeFilter.toLowerCase()
    );
  }, [users, activeFilter]);

  return (
    <ScrollView className="flex-1 bg-gray-50 px-4 pt-4">
      {/* Title */}
      <View className="mb-4">
        <Text className="text-xl font-bold text-gray-900">
          Staff Directory
        </Text>
        <Text className="text-sm text-gray-500">
          {filteredStaff.length} Members Found
        </Text>
      </View>

      {/* Search */}
      <View className="flex-row items-center bg-white rounded-xl px-3 py-2 shadow-sm mb-4">
        <Ionicons name="search-outline" size={18} color="#9CA3AF" />
        <TextInput
          placeholder="Search by name, role or dept..."
          value={search}
          onChangeText={setSearch}
          className="ml-2 flex-1 text-gray-900"
        />
      </View>

      {/* Filters */}
      <ScrollView horizontal showsHorizontalScrollIndicator={false} className="mb-4">
        {filters.map((item) => {
          const active = activeFilter === item;
          return (
            <TouchableOpacity
              key={item}
              onPress={() => setActiveFilter(item)}
              className={`px-4 py-2 mr-2 rounded-lg border ${active
                  ? "bg-purple-600 border-purple-600"
                  : "bg-white border-gray-200"
                }`}
            >
              <Text
                className={`font-semibold ${active ? "text-white" : "text-gray-700"
                  }`}
              >
                {item}
              </Text>
            </TouchableOpacity>
          );
        })}
      </ScrollView>

      {/* Staff Cards */}
      {filteredStaff?.map((staff) => (
        <View
          key={staff.id}
          className="bg-white rounded-xl p-4 mb-4 shadow-sm"
        >
          <View className="flex-row items-center justify-between">
            <View className="flex-row items-center gap-3">
              {/* Avatar */}
              <View className="h-12 w-12 rounded-full bg-blue-500 items-center justify-center">
                <Text className="text-white font-bold">
                  {staff.name
                    .split(" ")
                    .map((n) => n[0])
                    .join("")}
                </Text>
              </View>

              <View>
                <Text className="font-bold text-gray-900">
                  {staff.name}
                </Text>
                <Text className="text-sm text-purple-600">
                  {staff.type} 
                </Text>
              </View>
            </View>

            {/* Status */}
            <View
              className={`px-3 py-1 rounded-full ${staff.status === "PRESENT"
                  ? "bg-green-100"
                  : "bg-red-100"
                }`}
            >
              <Text
                className={`text-xs font-bold ${staff.status === "PRESENT"
                    ? "text-green-600"
                    : "text-red-600"
                  }`}
              >
                Active
              </Text>
            </View>
          </View>

          {/* Actions */}
          <View className="flex-row gap-4 mt-3">
            <TouchableOpacity className="flex-row items-center gap-1">
              <Ionicons name="call-outline" size={16} color="#6B7280" />
              <Text className="text-sm text-gray-500">Call</Text>
            </TouchableOpacity>

            <TouchableOpacity className="flex-row items-center gap-1">
              <Ionicons name="mail-outline" size={16} color="#6B7280" />
              <Text className="text-sm text-gray-500">Email</Text>
            </TouchableOpacity>
          </View>
        </View>
      ))}
    </ScrollView>
  );
}