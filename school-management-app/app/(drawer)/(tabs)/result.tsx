import { View, Text, ActivityIndicator } from 'react-native'
import React, { useEffect, useState } from 'react'
import ResultComponent from '@/components/screens/resultComponent';
import ComplaintComponent from '@/components/screens/complaintComponent';
import InboxComponent from '@/components/screens/inboxComponent';
import AsyncStorage from '@react-native-async-storage/async-storage';

export default function Result() {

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

    if (userType === "student" || userType === "parent") {
        return <ResultComponent />
    } 
    else if (userType === "teacher") {
        return <ComplaintComponent />
    } 
    else if (userType === "principal") {
        return <InboxComponent />
    }

    // fallback
    return (
        <View className="flex-1 justify-center items-center">
            <Text>No role found</Text>
        </View>
    );
}