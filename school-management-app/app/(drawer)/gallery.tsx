import { View, Text, FlatList, TouchableOpacity, Image, Linking, ScrollView } from "react-native";
import React, { useEffect, useMemo } from "react";
import { useDispatch, useSelector } from "react-redux";
import { getInfoRedux } from "@/redux/getData";
import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";


export default function Gallery() {

  
  const { info } = useSelector((state) => state.getData);
  const dispatch = useDispatch();
  const router = useRouter()

  useEffect(() => {
    if (!info) {
      dispatch(getInfoRedux());
    }
  }, [dispatch]);

  const newsLetters = useMemo(() => {
    return info?.flatMap((u) => u?.news || []);
  }, [info]);

  const galleries = useMemo(() => {
    return info?.flatMap((u) => u?.gallery || []);
  }, [info]);

  const openPdf = (url) => {
    Linking.openURL(url);
  };

  return (
    <ScrollView className="flex-1 bg-gray-100 px-4 pt-4">

      {/* Header */}
      <View className="flex-row items-center mb-4">

        <TouchableOpacity
          onPress={() => router.back()}
          className="mr-3 bg-white p-2 rounded-full shadow"
        >
          <Ionicons name="arrow-back" size={22} color="#111" />
        </TouchableOpacity>

        <Text className="text-2xl font-bold text-gray-800">
          Newsletter & Gallery
        </Text>

      </View>


      {/* Newsletter */}
      <Text className="text-lg font-semibold mb-3 text-gray-700">
        📄 Newsletters
      </Text>

      <FlatList
        data={newsLetters}
        keyExtractor={(item, index) => index.toString()}
        scrollEnabled={false}
        renderItem={({ item }) => {
          const fileName = item?.letter?.split("/").pop();

          return (
            <TouchableOpacity
              onPress={() => openPdf(item?.letter)}
              className="flex-row items-center bg-white p-4 rounded-xl mb-3 shadow"
            >
              <Ionicons name="document-text" size={26} color="#4F46E5" />

              <Text
                numberOfLines={1}
                className="flex-1 ml-3 text-gray-700 font-medium"
              >
                {fileName}
              </Text>

              <Ionicons name="open-outline" size={20} color="#555" />
            </TouchableOpacity>
          );
        }}
      />


      {/* Gallery */}
      <Text className="text-lg font-semibold mt-5 mb-3 text-gray-700">
        🖼 Gallery
      </Text>

      <FlatList
        data={galleries}
        keyExtractor={(item, index) => index.toString()}
        numColumns={2}
        scrollEnabled={false}
        columnWrapperStyle={{ justifyContent: "space-between" }}
        renderItem={({ item }) => (
          <TouchableOpacity className="w-[48%] mb-3 bg-white rounded-xl overflow-hidden shadow">
            <Image
              source={{ uri: item?.url }}
              className="w-full h-36"
              resizeMode="cover"
            />
          </TouchableOpacity>
        )}
      />

    </ScrollView>
  );
}