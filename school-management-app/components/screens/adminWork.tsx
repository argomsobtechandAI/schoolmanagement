import React from 'react';
import { ScrollView, Text, TouchableOpacity, View } from 'react-native';

const AdminWork = () => {
    return (
        <ScrollView className="flex-1 bg-gray-100 px-4 pt-4">
            {/* Title */}
            <Text className="text-xl font-bold text-gray-900">
                Admissions Portal
            </Text>
            <Text className="text-sm text-gray-500 mb-4">
                Manage enquiries & applications
            </Text>

            {/* Stats */}
            <View className="flex-row gap-2 mb-4">
                <StatCard label="NEW" value="1" color="text-blue-600" />
                <StatCard label="CONTACT" value="1" color="text-orange-500" />
                <StatCard label="APPS" value="1" color="text-purple-600" />
                <StatCard label="ADMIT" value="0" color="text-green-600" />
            </View>

            {/* Tabs */}
            <View className="flex-row border-b border-gray-200 mb-4">
              
                <Text className="pb-2 text-sm font-semibold text-blue-600 border-b-2 border-blue-600">
                    Applications
                </Text>
            </View>

            {/* Application Card */}
            <ApplicationCard />
        </ScrollView>
    )
}


const StatCard = ({ label, value, color }) => (
  <View className="flex-1 bg-white rounded-xl py-3 items-center shadow-sm">
    <Text className="text-xs text-gray-500">{label}</Text>
    <Text className={`text-lg font-bold ${color}`}>{value}</Text>
  </View>
);

const ApplicationCard = () => (
  <View className="bg-white rounded-xl p-4 shadow-sm">
    <View className="flex-row justify-between items-start">
      <View>
        <Text className="text-base font-semibold text-gray-900">
          Mike Ross
        </Text>
        <Text className="text-xs text-gray-500 mt-0.5">
          Grade 11 • ID: app1
        </Text>
      </View>

      <View className="bg-orange-100 px-2 py-1 rounded-md">
        <Text className="text-xs font-semibold text-orange-600">
          REVIEW
        </Text>
      </View>
    </View>

    <View className="flex-row justify-between items-center mt-3">
      <View className="flex-row items-center">
        <Text className="text-gray-500 text-sm mr-1">📄</Text>
        <Text className="text-xs text-gray-500">
          3 Documents
        </Text>
      </View>

      <TouchableOpacity className="flex-row items-center">
        <Text className="text-sm font-semibold text-blue-600 mr-1">
          Verify
        </Text>
        <Text className="text-blue-600 text-lg">›</Text>
      </TouchableOpacity>
    </View>
  </View>
);


export default AdminWork