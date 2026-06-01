import { View, Text, ScrollView, TouchableOpacity } from "react-native";
import React, { useMemo } from "react";
import { Ionicons } from "@expo/vector-icons";
import { Calendar } from "react-native-calendars";
import { useSelector } from "react-redux";
import { useRouter } from "expo-router";

export default function Calender() {
    const { event } = useSelector((state: any) => state.getData);
    const router = useRouter()

    /* ✅ Build marked dates (NO date conversion needed) */
    const markedDates = useMemo(() => {
        if (!event || event.length === 0) return {};

        return event.reduce((acc: any, evnt: any) => {
            if (evnt?.date) {
                acc[evnt.date] = {
                    marked: true,
                    dotColor: "#7C3AED",
                };
            }
            return acc;
        }, {});
    }, [event]);


    /* ✅ Sort upcoming events (safe string comparison works for YYYY-MM-DD) */
    const sortedEvents = useMemo(() => {
        if (!event) return [];

        return [...event].sort((a, b) =>
            a.date.localeCompare(b.date)
        );
    }, [event]);

    

    return (
        <ScrollView className="flex-1 bg-gray-100 px-4 pt-4">
            {/* Title */}
            <View className="mb-4">
                <View className="flex flex-row gap-2 justify-start items-center">
                    <Ionicons
                        name="chevron-back"
                        size={20}
                        color={"#4F5866"}
                    />

                    <View className="flex flex-col">
                        <Text className="text-xl font-bold text-gray-800">
                            Academic Calendar
                        </Text>
                        <Text className="text-sm text-gray-500">
                            Events, Holidays & Exams
                        </Text>
                    </View>
                </View>
            </View>

            {/* Calendar */}
            <View className="bg-white rounded-xl p-4 shadow-sm mb-6">
                <Calendar
                    current={new Date().toISOString().split("T")[0]}
                    markedDates={markedDates}
                    theme={{
                        backgroundColor: "#ffffff",
                        calendarBackground: "#ffffff",
                        textSectionTitleColor: "#6B7280",
                        selectedDayBackgroundColor: "#2563EB",
                        selectedDayTextColor: "#ffffff",
                        todayTextColor: "#7C3AED",
                        dayTextColor: "#111827",
                        textDisabledColor: "#D1D5DB",
                        monthTextColor: "#4C1D95",
                        arrowColor: "#7C3AED",
                        textMonthFontWeight: "700",
                        textDayFontWeight: "500",
                    }}
                />
            </View>

            

            {/* Upcoming Events */}
            <Text className="text-lg font-bold text-gray-900 mb-3">
                Upcoming Events
            </Text>

            {sortedEvents.length === 0 ? (
                <Text className="text-gray-500">
                    No upcoming events
                </Text>
            ) : (
                sortedEvents.map((evnt: any, index: number) => {
                    const dateParts = evnt.date.split("-"); // [YYYY, MM, DD]

                    const displayDate = new Date(
                        Number(dateParts[0]),
                        Number(dateParts[1]) - 1,
                        Number(dateParts[2])
                    );

                    return (
                        <TouchableOpacity
                            key={index}
                            onPress={() => router.push("/(drawer)/eventsCalender")}
                            className="bg-white rounded-xl p-4 mb-4 flex-row gap-4 shadow-sm"
                        >
                            {/* Date Box */}
                            <View className="w-14 h-14 rounded-lg bg-blue-50 items-center justify-center">
                                <Text className="text-xs font-semibold text-blue-600">
                                    {displayDate
                                        .toLocaleString("en-US", { month: "short" })
                                        .toUpperCase()}
                                </Text>
                                <Text className="text-lg font-bold text-blue-700">
                                    {displayDate.getDate()}
                                </Text>
                            </View>

                            {/* Event Info */}
                            <View className="flex-1">
                                <Text className="font-bold text-gray-900">
                                    {evnt.topic}
                                </Text>

                                <Text className="text-sm text-gray-500 mb-2">
                                    {evnt.attendees}
                                </Text>

                                <View className="flex-row items-center gap-2">
                                    

                                    <View className="flex-row items-center gap-1">
                                        <Ionicons
                                            name="time-outline"
                                            size={14}
                                            color="#6B7280"
                                        />
                                        <Text className="text-xs text-gray-500">
                                            All Day
                                        </Text>
                                    </View>
                                </View>
                            </View>
                        </TouchableOpacity>
                    );
                })
            )}
        </ScrollView>
    );
}