import { useRouter } from "expo-router";
import { useState, useEffect, useMemo } from "react";
import { View, Text, ScrollView, TextInput, TouchableOpacity } from "react-native";
import { useDispatch, useSelector } from "react-redux";
import { getMyselfRedux, getUserRedux, getCommunicationRedux } from "@/redux/getData";
import { createCommunicationApi } from "@/api/apis";
import { apiFunction } from "@/api/apiFunction";
import { Ionicons } from "@expo/vector-icons";
import { Toast } from "toastify-react-native";

export default function InboxComponent() {
    const router = useRouter();
    const dispatch = useDispatch();

    const { users, chats, myself } = useSelector((state) => state.getData);
    const [searchQuery, setSearchQuery] = useState("");
    const [selectedTab, setSelectedTab] = useState("Inbox");
    const [newChat, setNewChat] = useState({ firstPerson: null, secondPerson: [], title: "", type: "dm" });
    const [content, setContent] = useState("");

    const tabs = ["Inbox", "Post", "DM"];

    /* ================= INITIAL LOAD ================= */

    useEffect(() => {
        if (!users) dispatch(getUserRedux());
        if (!myself) dispatch(getMyselfRedux());
        if (selectedTab === "Inbox") {

            dispatch(getCommunicationRedux("inbox"));
        } else {
            dispatch(getCommunicationRedux("post"))
        }
    }, [dispatch, selectedTab]);



    const filteredStudents = useMemo(() => {
        return users?.filter(s => s.name.toLowerCase().includes(searchQuery.toLowerCase()))
    }, [users, searchQuery])

    /* ================= INBOX USERS ================= */

    const inboxUsers = useMemo(() => {
        return chats
            ?.filter(
                (c) =>
                    c.type === "inbox" &&
                    (c.firstPerson == myself?.id ||
                        c.secondPerson?.includes(myself?.id))
            )
            ?.map((c) =>
                c.firstPerson == myself?.id
                    ? { ...c, user: users?.find((u) => u.id == c.secondPerson[0]) }
                    : { ...c, user: users?.find((u) => u.id == c.firstPerson) }
            )
            ?.filter(Boolean);
    }, [chats, users, myself]);

    /* ================= HANDLE SEND ================= */

    const handleSend = async (secondPersonIds, type) => {
        let payload = {};
        if (type === "inbox") {
            console.log("chat", newChat);
            payload = newChat;
        }
        else {

            payload = {
                firstPerson: myself?.id,
                title: content,
                type,
                secondPerson: secondPersonIds,
            };
        }

        const response = await apiFunction(
            createCommunicationApi,
            [],
            payload,
            "post",
            true
        );

        if (response.success) {
            setContent("");
            setNewChat({ firstPerson: null, secondPerson: [], title: "", type: "inbox" });
            Toast.success("Message sent successfully!");
            dispatch(getCommunicationRedux(type));
        }
    };

    /* ================= UTIL ================= */

    const getInitials = (name) =>
        name
            ?.split(" ")
            ?.map((n) => n[0])
            ?.join("");

    const getLastMessage = (userId) => {
        const userChats = chats?.filter(
            (c) =>
                c.type === "inbox" &&
                ((c.firstPerson == myself?.id &&
                    c.secondPerson?.includes(userId)) ||
                    (c.firstPerson == userId &&
                        c.secondPerson?.includes(myself?.id)))
        );

        return userChats?.[userChats.length - 1];
    };

    console.log("Inbox Users:", inboxUsers);

    /* ================= UI ================= */

    return (
        <ScrollView className="flex-1 bg-gray-100 px-4 pt-4">

            {/* Header */}
            <View className="mb-4 flex-row flex gap-2 items-center ">
                <TouchableOpacity onPress={() => router.back()}>
                    <Ionicons name="chevron-back" size={18} />
                </TouchableOpacity>
                <View>

                    <Text className="text-xl font-bold text-gray-800">
                        Communication
                    </Text>
                    <Text className="text-sm text-gray-500">
                        Messages & Inbox
                    </Text>
                </View>
            </View>

            {/* Tabs */}
            <View className="flex-row bg-gray-200 rounded-xl p-1 mb-4">
                {tabs.map((tab, index) => (
                    <TouchableOpacity
                        key={index}
                        onPress={() => setSelectedTab(tab)}
                        className={`flex-1 py-2 items-center ${tab === selectedTab && "bg-white rounded-lg"
                            }`}
                    >
                        <Text
                            className={`${tab === selectedTab
                                ? "font-semibold text-gray-800"
                                : "text-gray-500"
                                }`}
                        >
                            {tab}
                        </Text>
                    </TouchableOpacity>
                ))}
            </View>

            {/* ================= INBOX ================= */}
            {selectedTab === "Inbox" && (
                <View>

                    {inboxUsers?.map((user) => {
                        const lastMsg = getLastMessage(user?.id);
                        const isUnread =
                            lastMsg?.firstPerson !== myself?.id;

                        return (
                            <TouchableOpacity
                                key={user?.id}
                                onPress={() =>
                                    router.push(`/${user?.user?.id}/messageScreen`)
                                }
                                className={`bg-white rounded-xl p-4 mb-3 border ${isUnread
                                    ? "border-blue-300 bg-blue-50"
                                    : "border-transparent"
                                    }`}
                            >
                                <View className="flex-row">

                                    {/* Avatar */}
                                    <View className="w-12 h-12 rounded-full bg-blue-500 items-center justify-center mr-3">
                                        <Text className="text-white font-bold">
                                            {getInitials(user?.user?.name)}
                                        </Text>
                                    </View>

                                    {/* Content */}
                                    <View className="flex-1">
                                        <View className="flex-row justify-between">
                                            <Text className="font-semibold text-gray-800">
                                                {user?.user?.name}
                                            </Text>
                                            <Text className="text-xs text-gray-400">
                                                {user?.createdAt?.split("T")?.[0]}{" "}
                                            </Text>
                                        </View>

                                        <Text
                                            className="text-sm text-gray-500 mt-1"
                                            numberOfLines={2}
                                        >
                                            {user?.title}
                                        </Text>
                                    </View>
                                </View>
                            </TouchableOpacity>
                        );
                    })}
                </View>
            )}

            {/* ================= POST ================= */}
            {selectedTab === "Post" && (
                <ScrollView
                    showsVerticalScrollIndicator={false}
                    className="flex-1"
                    contentContainerStyle={{ paddingBottom: 100 }}
                >
                    {/* Create Post Box */}
                    <View className="bg-white rounded-2xl p-4 gap-4 mb-6 shadow-sm">
                        <Text className="text-lg font-semibold text-gray-800">
                            Create Announcement
                        </Text>

                        <TextInput
                            placeholder="Write announcement..."
                            value={content}
                            onChangeText={setContent}
                            multiline
                            className="border border-gray-300 rounded-xl px-4 py-3 min-h-[100px] text-gray-700"
                        />

                        <TouchableOpacity
                            onPress={() =>
                                handleSend(users?.map((u) => u.id), "post")
                            }
                            className="bg-green-600 py-4 rounded-xl items-center"
                        >
                            <Text className="text-white font-semibold">
                                Publish Post
                            </Text>
                        </TouchableOpacity>
                    </View>

                    {/* Posts List */}
                    <View className="gap-4">
                        {chats
                            ?.filter((item) =>
                                item.secondPerson?.includes(myself?.id)
                            )
                            ?.map((post, index) => {
                                const formattedTime = new Date(post.created_at).toLocaleString(
                                    "en-IN",
                                    {
                                        day: "2-digit",
                                        month: "short",
                                        hour: "2-digit",
                                        minute: "2-digit",
                                    }
                                );

                                const firstPersonUser = users?.find(
                                    (u) => u.id === post.firstPerson
                                );

                                const senderName = firstPersonUser?.name || "Unknown";

                                return (
                                    <View
                                        key={post.id || index}
                                        className="bg-white rounded-2xl p-4 shadow-sm"
                                    >
                                        {/* Header */}
                                        <View className="flex-row items-center justify-between mb-3">
                                            <View className="flex-row items-center gap-3">
                                                {/* Avatar */}
                                                <View className="h-10 w-10 rounded-full bg-green-100 items-center justify-center">
                                                    <Text className="text-green-700 font-bold">
                                                        {senderName?.charAt(0)?.toUpperCase()}
                                                    </Text>
                                                </View>

                                                <View>
                                                    <Text className="font-semibold text-gray-800">
                                                        {senderName}
                                                    </Text>
                                                    <Text className="text-xs text-gray-400">
                                                        {formattedTime}
                                                    </Text>
                                                </View>
                                            </View>
                                        </View>

                                        {/* Content */}
                                        <Text className="text-gray-700 leading-6">
                                            {post.title}
                                        </Text>
                                    </View>
                                );
                            })}
                    </View>
                </ScrollView>
            )}

            {/* ================= DM ================= */}
            {selectedTab === "DM" &&
                <View className="flex-1 bg-gray-100"> {/* Card */}
                    <View className="bg-white rounded-2xl p-4 shadow-sm gap-4">

                        {/* TO Label */}
                        <View className="gap-1">
                            <Text className="text-sm font-semibold text-gray-700">
                                To
                            </Text>

                            {/* Search Input */}
                            <View className="flex-row items-center border border-gray-300 rounded-xl px-4 py-3 bg-gray-50">
                                <Ionicons name="search-outline" size={16} color="gray" />
                                <TextInput
                                    onChangeText={(text) => setSearchQuery(text)}
                                    placeholder="Search student name..."
                                    className="flex-1 text-gray-700 ml-2"
                                    placeholderTextColor="#9CA3AF"
                                />
                            </View>
                        </View>

                        {/* ✅ Selected Students Chips */}
                        {newChat?.secondPerson?.length > 0 && (
                            <ScrollView
                                horizontal
                                showsHorizontalScrollIndicator={false}
                                className="flex-row"
                            >
                                <View className="flex-row gap-2">
                                    {newChat.secondPerson.map((id) => {
                                        const student = filteredStudents.find(s => s.id === id)
                                        if (!student) return null

                                        return (
                                            <View
                                                key={id}
                                                className="flex-row items-center bg-blue-100 px-3 py-1.5 rounded-full"
                                            >
                                                <Text className="text-blue-700 text-sm mr-2">
                                                    {student.name}
                                                </Text>

                                                {/* ❌ Remove */}
                                                <TouchableOpacity
                                                    onPress={() =>
                                                        setNewChat({
                                                            ...newChat,
                                                            secondPerson: newChat.secondPerson.filter(
                                                                (sid) => sid !== id
                                                            ),
                                                        })
                                                    }
                                                >
                                                    <Ionicons name="close-circle" size={16} color="#1D4ED8" />
                                                </TouchableOpacity>
                                            </View>
                                        )
                                    })}
                                </View>
                            </ScrollView>
                        )}

                        {/* ✅ Scrollable Students List */}
                        <ScrollView
                            className="max-h-60"
                            showsVerticalScrollIndicator={false}
                        >
                            <View className="gap-2">
                                {filteredStudents?.map((student) => {
                                    const isSelected = newChat?.secondPerson?.includes(student.id)

                                    return (
                                        <TouchableOpacity
                                            key={student.id}
                                            onPress={() => {
                                                if (isSelected) {
                                                    setNewChat({
                                                        ...newChat,
                                                        secondPerson: newChat.secondPerson.filter(
                                                            (id) => id !== student.id
                                                        ),
                                                    })
                                                } else {
                                                    setNewChat({
                                                        ...newChat,
                                                        secondPerson: [
                                                            ...(newChat.secondPerson || []),
                                                            student.id,
                                                        ],
                                                        firstPerson: myself?.id,
                                                        type: "inbox",
                                                    })
                                                }
                                            }}
                                            className={`flex-row items-center gap-3 px-4 py-3 rounded-xl border ${isSelected
                                                ? "bg-blue-50 border-blue-400"
                                                : "bg-gray-50 border-gray-200"
                                                }`}
                                        >
                                            {/* Avatar */}
                                            <View
                                                className={`w-9 h-9 rounded-full items-center justify-center ${isSelected ? "bg-blue-600" : "bg-gray-400"
                                                    }`}
                                            >
                                                <Text className="text-white text-xs font-bold">
                                                    {getInitials(student?.name)}
                                                </Text>
                                            </View>

                                            {/* Name */}
                                            <Text
                                                className={`flex-1 ${isSelected
                                                    ? "text-blue-700 font-semibold"
                                                    : "text-gray-700"
                                                    }`}
                                            >
                                                {student?.name}
                                            </Text>

                                            {/* Checkmark when selected */}
                                            {isSelected && (
                                                <Ionicons name="checkmark-circle" size={18} color="#2563EB" />
                                            )}
                                        </TouchableOpacity>
                                    )
                                })}
                            </View>
                        </ScrollView>
                    </View>

                    {/* Subject */}

                    {/* Content */}
                    <View className="gap-1">
                        <Text className="text-sm font-medium text-gray-700"> Content </Text>
                        <TextInput value={newChat.title} onChangeText={(text) => setNewChat({ ...newChat, title: text })} placeholder="Type your message here..." multiline textAlignVertical="top" className="border border-gray-300 rounded-xl px-4 py-3 h-32 text-gray-700" />
                    </View>
                    {/* Button */}
                    <TouchableOpacity disabled={newChat.title.trim() === "" || newChat.secondPerson.length === 0} onPress={() => handleSend(newChat.secondPerson, "inbox")} className="bg-blue-500 py-4 rounded-xl flex-row justify-center items-center gap-2" >
                        <Text className="text-white font-semibold">
                            ✈ Send Message
                        </Text>
                    </TouchableOpacity>

                </View>}
        </ScrollView>
    );
}