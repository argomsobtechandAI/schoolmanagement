import AdminWork from "@/components/screens/adminWork";
import AttendanceComponent from "@/components/screens/attendanceComponent";
import ClassComponent from "@/components/screens/classComponent";
import ParentWork from "@/components/screens/parentWork";
import PrincipalWork from "@/components/screens/principalWork";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { useEffect, useState } from "react";
import { View, ActivityIndicator } from "react-native";

export default function Class() {
  const [userType, setUserType] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchUserType = async () => {
      try {
        const storedType = await AsyncStorage.getItem("userType");

        if (storedType) {
          setUserType(storedType.toLowerCase()); 
        }
      } catch (error) {
        console.log("Error fetching userType:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchUserType();
  }, []); 


  if (loading) {
    return (
      <View className="flex-1 justify-center items-center">
        <ActivityIndicator size="large" color="#2563eb" />
      </View>
    );
  }

 
  switch (userType) {
    case "student":
      return <ClassComponent />;

    case "teacher":
      return <AttendanceComponent />;

    case "principal":
      return <PrincipalWork page="Fees" />;

    case "parent":
      return <ParentWork />;

    case "admin":
      return <AdminWork />;

    default:
      return <AdminWork />;
  }
}