import { apiFunction } from "@/api/apiFunction";
import { createCommunicationApi } from "@/api/apis";
import { getCommunicationRedux, getMyselfRedux, getUserRedux } from "@/redux/getData";
import { useLocalSearchParams, useRouter } from "expo-router";
import { useEffect, useMemo, useState } from "react";
import { Text, TextInput, TouchableOpacity, View } from "react-native";
import { useDispatch, useSelector } from "react-redux";
import { Toast } from "toastify-react-native";



const MessageScreen = () => {

    const { communicationId } = useLocalSearchParams();
    const { chats, users, myself } = useSelector((state) => state.getData);
    const [reply, setReply] = useState({ title: "", firstPerson: "", secondPerson: "", type: "inbox" });


    const router = useRouter()
    const dispatch = useDispatch();

    console.log(communicationId)

    useEffect(() => {
        if (myself?.id && communicationId) {
            setReply((prev) => ({
                ...prev,
                firstPerson: myself.id,
                secondPerson: communicationId.toString(),
            }));
        }
    }, [myself, communicationId]);

    useEffect(() => {
        if (!users) dispatch(getUserRedux());
        if (!myself) dispatch(getMyselfRedux());
        dispatch(getCommunicationRedux("inbox"));
    }, [dispatch]);

    const user = useMemo(() => {
        if (!communicationId || !users) return null;
        return users.find((u) => u.id === parseInt(communicationId));
    }, [communicationId, users]);



    const selectedChatMessages = useMemo(() => {
        if (!communicationId) return [];

        return chats?.filter(
            (c) =>
                c.type === "inbox" &&
                ((c.firstPerson == myself?.id &&
                    c.secondPerson?.includes(`${communicationId}`)) ||
                    (c.firstPerson == communicationId &&
                        c.secondPerson?.includes(`${myself.id}`)))
        );
    }, [chats, communicationId, myself]);

   
    const handleSend = async () => {


        const response = await apiFunction(
            createCommunicationApi,
            [],
            reply,
            "post",
            true
        );

        if (response.success) {
            setReply({ ...reply, title: "" });
            Toast.success("Message sent successfully!");
            dispatch(getCommunicationRedux("inbox"));
        }
    };


    return (
        <View className="flex-0 h-full bg-gray-100 pt-12">

            {/* HEADER */}
            <View className="flex-row items-center px-4 pb-4 border-b border-gray-200 bg-white">
                <TouchableOpacity onPress={() => router.back()} className="mr-3">
                    <Text className="text-blue-600 text-lg">←</Text>
                </TouchableOpacity>

                <View className="w-10 h-10 rounded-full bg-blue-600 items-center justify-center mr-3">
                    <Text className="text-white font-bold">
                        {user?.name?.charAt(0)?.toUpperCase()}
                    </Text>
                </View>

                <View className="flex-1">
                    <Text className="font-semibold text-gray-900 text-base">
                        {user?.name}
                    </Text>
                    <Text className="text-xs text-gray-500">
                        {user?.type}
                    </Text>
                </View>
            </View>

            {/* CHAT AREA */}
            <View className="flex-1 px-4 py-4">
                {selectedChatMessages?.map((msg) => {
                    const isMine = msg.firstPerson == myself?.id;

                    return (
                        <View
                            key={msg.id}
                            className={`mb-3 flex ${isMine ? "items-end" : "items-start"
                                }`}
                        >
                            <View
                                className={`max-w-[75%] px-4 py-3 rounded-2xl ${isMine
                                        ? "bg-blue-600 rounded-br-md"
                                        : "bg-white rounded-bl-md border border-gray-200"
                                    }`}
                            >
                                <Text
                                    className={`text-sm ${isMine ? "text-white" : "text-gray-800"
                                        }`}
                                >
                                    {msg.title}
                                </Text>

                                <Text
                                    className={`text-[10px] mt-1 ${isMine ? "text-blue-100" : "text-gray-400"
                                        }`}
                                >
                                    {new Date(msg.createdAt).toLocaleTimeString([], {
                                        hour: "2-digit",
                                        minute: "2-digit",
                                    })}
                                </Text>
                            </View>
                        </View>
                    );
                })}
            </View>

            {/* MESSAGE INPUT */}
            <View className="px-4 py-3 bg-white border-t border-gray-200">
                <View className="flex-row items-center bg-gray-100 rounded-full px-4 py-2">
                    <TextInput
                        value={reply.title}
                        onChangeText={(text) =>
                            setReply((prev) => ({ ...prev, title: text }))
                        }
                        placeholder="Type a message..."
                        placeholderTextColor="#9ca3af"
                        className="flex-1 text-gray-800 pr-3"
                    />

                    <TouchableOpacity
                        onPress={handleSend}
                        className="bg-blue-600 w-9 h-9 rounded-full items-center justify-center"
                    >
                        <Text className="text-white text-base font-bold">➤</Text>
                    </TouchableOpacity>
                </View>
            </View>
        </View>
    );
}

export default MessageScreen;