import { View, Text, ActivityIndicator } from 'react-native'
import React, { useEffect, useState } from 'react'
import ClassComponent from '@/components/screens/classComponent'
import { useSelector } from 'react-redux'
import Calender from '@/components/screens/calender';
import AsyncStorage from '@react-native-async-storage/async-storage';

export default function TimeTable() {

    const [userType, setUserType] = useState<string | null>(null)
    const [loading, setLoading] = useState(true)

    useEffect(() => {
        const fetchUserType = async () => {
            try {
                const storedType = await AsyncStorage.getItem("userType");
                if (storedType) {
                    setUserType(storedType); // keep original case
                }
            } catch (error) {
                console.log("Error fetching userType:", error);
            } finally {
                setLoading(false);
            }
        };

        fetchUserType();
    }, []); // ✅ run only once

    if (loading) {
        return (
            <View className="flex-1 justify-center items-center">
                <ActivityIndicator size="large" />
            </View>
        );
    }
    
  if(userType === "principal"){
    return(
        <Calender />
    )
  } else{

      return (
          <ClassComponent />
        )
  }
}