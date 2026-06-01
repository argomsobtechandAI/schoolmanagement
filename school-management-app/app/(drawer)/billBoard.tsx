import { View, Text, FlatList, TouchableOpacity } from "react-native";
import React, { useEffect, useMemo } from "react";
import { useDispatch, useSelector } from "react-redux";
import { LinearGradient } from "expo-linear-gradient";
import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { getCommunicationRedux } from "@/redux/getData";

export default function BillBoard() {
    const { chats } = useSelector((state) => state?.getData);
    const dispatch = useDispatch();
    const router = useRouter();

    useEffect(() => {
        dispatch(getCommunicationRedux("broadcast"));
    }, []);

    // Sort broadcasts by latest date
    const sortedBroadcasts = useMemo(() => {
        if (!Array.isArray(chats)) return [];

        return [...chats].sort(
            (a, b) => new Date(b.createdAt) - new Date(a.createdAt)
        );
    }, [chats]);

    const renderItem = ({ item }) => {
        const formattedDate = new Date(item.createdAt).toLocaleDateString(
            "en-US",
            {
                month: "long",
                day: "numeric",
                year: "numeric",
            }
        );

        return (
            <View className="rounded-2xl overflow-hidden mb-4">
                <LinearGradient
                    colors={["#7c3aed", "#6366f1"]}
                    start={{ x: 0, y: 0 }}
                    end={{ x: 1, y: 1 }}
                    style={{ padding: 16 }}
                >
                    <Text className="text-white text-lg font-bold italic leading-7">
                        {item.title}
                    </Text>

                    <Text className="text-white/80 text-xs mt-3 text-right font-semibold">
                        {formattedDate}
                    </Text>
                </LinearGradient>
            </View>
        );
    };

    return (
        <View className="flex-1 bg-white">
            {/* Header */}
            <View className="flex-row items-center px-4 py-4 border-b border-gray-200">
                <TouchableOpacity onPress={() => router.back()}>
                    <Ionicons name="arrow-back" size={24} color="black" />
                </TouchableOpacity>

                <Text className="text-lg font-bold ml-4">
                    BillBoard
                </Text>
            </View>

            {/* List */}
            {sortedBroadcasts.length === 0 ? (
                <View className="mt-6">
                    <Text className="text-gray-500 text-center">
                        No announcements available
                    </Text>
                </View>
            ) : (
                <FlatList
                    data={sortedBroadcasts}
                    keyExtractor={(item) => item.id?.toString()}
                    renderItem={renderItem}
                    contentContainerStyle={{ padding: 16 }}
                    showsVerticalScrollIndicator={false}
                />
            )}
        </View>
    );
}