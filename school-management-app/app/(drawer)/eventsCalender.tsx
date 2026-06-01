import {
    View,
    Text,
    FlatList,
    TouchableOpacity,
    Modal,
    TextInput,
    Alert,
    KeyboardAvoidingView,
    Platform,
    ScrollView,
} from "react-native";
import React, { useEffect, useState } from "react";
import { useSelector, useDispatch } from "react-redux";
import { getEventsRedux, getMyselfRedux } from "@/redux/getData";
import {
    createeventsApi,
    updateeventsApi,
    deleteeventsApi,
} from "@/api/apis"
import { useRouter } from "expo-router";
import { apiFunction } from "@/api/apiFunction";
import DateTimePicker from "@react-native-community/datetimepicker";
import { Ionicons } from "@expo/vector-icons"
import DatePickerComponent from "@/components/functions/getDateTimePicker"

export default function EventsCalender() {
    const { event, myself } = useSelector((state) => state.getData);
    const dispatch = useDispatch();
    const router = useRouter()
    const [openModal, setOpenModal] = useState(false);
    const [editingId, setEditingId] = useState(null);
    const [loading, setLoading] = useState(false);

    const [formData, setFormData] = useState({
        date: "",
        topic: "",
        time: "",
        attendees: 0,
        status: "pending",
        approval: "not",
    });

    useEffect(() => {
        if (!event) {

            dispatch(getEventsRedux());
        }
        if (!myself) {
            dispatch(getMyselfRedux())
        }
    }, [dispatch]);

    const resetForm = () => {
        setFormData({
            date: "",
            topic: "",
            time: "",
            attendees: 0,
            status: "pending",
            approval: "not",
        });
    };

    const handleSubmit = async () => {
        if (!formData.date || !formData.topic || !formData.time) {
            Alert.alert("Error", "Date, Topic and Time are required");
            return;
        }

        setLoading(true);

        let response;

        if (editingId) {
            response = await apiFunction(
                updateeventsApi,
                [editingId],
                formData,
                "PUT",
                true
            );
        } else {
            response = await apiFunction(
                createeventsApi,
                [],
                formData,
                "POST",
                true
            );
        }

        setLoading(false);

        if (response.success) {
            setOpenModal(false);
            setEditingId(null);
            resetForm();
            dispatch(getEventsRedux());
        } else {
            Alert.alert("Error", response.message);
        }
    };

    const handleEdit = (event) => {
        setFormData(event);
        setEditingId(event.id);
        setOpenModal(true);
    };

    const handleDelete = async (id) => {
        Alert.alert("Confirm", "Delete this event?", [
            { text: "Cancel" },
            {
                text: "Delete",
                onPress: async () => {
                    await apiFunction(deleteeventsApi, [id], {}, "DELETE", true);
                    dispatch(getEventsRedux());
                },
            },
        ]);
    };

    const renderItem = ({ item }) => (
        <View className="bg-white rounded-xl p-4 mb-3 shadow-sm">
            <Text className="text-lg font-bold">{item.topic}</Text>
            <Text className="text-gray-500">{item.date}</Text>
            <Text className="text-gray-500">
                {new Date(item.time).toLocaleString()}
            </Text>

            <View className="flex-row justify-between mt-3">
                <Text
                    className={`text-xs px-3 py-1 rounded-full ${item.status === "approved"
                        ? "bg-green-100 text-green-700"
                        : "bg-yellow-100 text-yellow-700"
                        }`}
                >
                    {item.status}
                </Text>

                {!(myself?.type === "student" || myself?.type === "parent") && <View className="flex-row gap-4">
                    <TouchableOpacity onPress={() => handleEdit(item)}>
                        <Text className="text-blue-600">Edit</Text>
                    </TouchableOpacity>

                    <TouchableOpacity onPress={() => handleDelete(item.id)}>
                        <Text className="text-red-600">Delete</Text>
                    </TouchableOpacity>
                </View>}
            </View>
        </View>
    );

    return (
        <View className="flex-1 bg-gray-100 p-4">
            {/* Header */}
            <View className="flex-row justify-between items-center mb-4">
                <TouchableOpacity onPress={() => router.back()} className="flex flex-row gap-2 justify-center items-center">
                    <Ionicons name="chevron-back" size={20} color="black" />
                    <Text className="text-xl font-bold">Events</Text>
                </TouchableOpacity>
                {!(myself?.type === "student" || myself?.type === "parent") && <TouchableOpacity
                    onPress={() => {
                        resetForm();
                        setEditingId(null);
                        setOpenModal(true);
                    }}
                    className="bg-blue-600 px-4 py-2 rounded-lg"
                >
                    <Text className="text-white">+ Create</Text>
                </TouchableOpacity>}
            </View>

            {/* Events List */}
            <FlatList
                data={event}
                keyExtractor={(item) => item.id?.toString()}
                renderItem={renderItem}
                ListEmptyComponent={
                    <Text className="text-center text-gray-400 mt-10">
                        No events found
                    </Text>
                }
            />

            {/* Modal */}
            <Modal visible={openModal} animationType="slide" transparent>
                <KeyboardAvoidingView behavior={"padding"} className="flex-1 bg-black/50 justify-center px-4">
                    <View className="bg-white rounded-3xl p-6">

                        {/* Header */}
                        <Text className="text-xl font-bold mb-6 text-gray-800">
                            {editingId ? "Update Event" : "Create Event"}
                        </Text>

                        <ScrollView keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false}>
                            {/* Topic */}
                            <View className="mb-4">
                                <Text className="text-sm font-medium text-gray-600 mb-2">
                                    Event Topic
                                </Text>
                                <TextInput
                                    className="border border-gray-300 rounded-xl p-3"
                                    placeholder="Enter event topic"
                                    value={formData.topic}
                                    onChangeText={(text) =>
                                        setFormData({ ...formData, topic: text })
                                    }
                                />
                            </View>

                            {/* Date Picker */}
                            <View className="mb-4">
                                <Text className="text-sm font-medium text-gray-600 mb-2">
                                    Event Date
                                </Text>

                                {Platform.OS === "ios" ?

                                    <DateTimePicker
                                        value={formData.date ? new Date(formData.date) : new Date()}
                                        mode="date"
                                        display="default"
                                        onChange={(event, selectedDate) => {
                                            if (selectedDate) {
                                                setFormData({
                                                    ...formData,
                                                    date: selectedDate.toISOString().split("T")[0],
                                                });
                                            }
                                        }}
                                    />
                                    :
                                    <DatePickerComponent formData={formData} setFormData={setFormData} name={"date"} mode="date" />
                                }

                            </View>

                            {/* Time Picker */}
                            <View className="mb-4">
                                <Text className="text-sm font-medium text-gray-600 mb-2">
                                    Event Time
                                </Text>

                                {Platform.OS === "ios" ? (
                                    <DateTimePicker
                                        value={
                                            formData.time
                                                ? new Date(`1970-01-01T${formData.time}:00`)
                                                : new Date()
                                        }
                                        mode="time"
                                        display="spinner"
                                        onChange={(event, selectedTime) => {
                                            if (selectedTime) {
                                                const formattedTime = selectedTime
                                                    .toTimeString()
                                                    .slice(0, 5); 

                                                setFormData((prev) => ({
                                                    ...prev,
                                                    time: formattedTime,
                                                }));
                                            }
                                        }}
                                    />
                                ) : (
                                    <DatePickerComponent
                                        formData={formData}
                                        setFormData={setFormData}
                                        name="time"
                                        mode="time"
                                    />
                                )}

                            </View>

                            {/* Attendees */}
                            <View className="mb-6">
                                <Text className="text-sm font-medium text-gray-600 mb-2">
                                    Number of Attendees
                                </Text>
                                <TextInput
                                    keyboardType="numeric"
                                    className="border border-gray-300 rounded-xl p-3"
                                    placeholder="Enter number"
                                    value={String(formData.attendees)}
                                    onChangeText={(text) =>
                                        setFormData({
                                            ...formData,
                                            attendees: Number(text),
                                        })
                                    }
                                />
                            </View>

                            {/* Buttons */}
                            <TouchableOpacity
                                onPress={handleSubmit}
                                disabled={loading}
                                className="bg-blue-600 py-3 rounded-xl mb-3"
                            >
                                <Text className="text-white text-center font-semibold">
                                    {loading
                                        ? "Saving..."
                                        : editingId
                                            ? "Update Event"
                                            : "Create Event"}
                                </Text>
                            </TouchableOpacity>

                            <TouchableOpacity
                                onPress={() => setOpenModal(false)}
                                className="py-2"
                            >
                                <Text className="text-center text-gray-500 font-medium">
                                    Cancel
                                </Text>
                            </TouchableOpacity>
                        </ScrollView>



                    </View>
                </KeyboardAvoidingView>
            </Modal>
        </View>
    );
}