import {
  View,
  Text,
  TouchableOpacity,
  Linking,
  ActivityIndicator,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useLocalSearchParams } from "expo-router";
import { useEffect, useMemo, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { getCoursesRedux, getMyselfRedux } from "@/redux/getData";
import { supabase } from "@/lib/supabase";
import { Toast } from "toastify-react-native";
import { apiFunction } from "@/api/apiFunction";
import { uploadFileApi } from "@/api/apis";
import * as DocumentPicker from "expo-document-picker";

export default function WorkDetail() {
  const { id } = useLocalSearchParams();
  const dispatch = useDispatch();

  const { courses, myself } = useSelector((state) => state.getData);

  const [file, setFile] = useState(null);
  const [loading, setLoading] = useState(false);
  const [newAnswer, setNewAnswer] = useState({
    content: [],
    studentId: "",
    id: "",
  });

  useEffect(() => {
    if (!courses) dispatch(getCoursesRedux());
    if (!myself) dispatch(getMyselfRedux());
  }, [dispatch, courses, myself]);

  const selectedCourse = useMemo(() => {
    if (!courses) return null;
    return courses.find((c) => c.id == id);
  }, [courses, id]);

  /* -------------------- FILE PICKER -------------------- */
  const pickFile = async () => {
    const result = await DocumentPicker.getDocumentAsync({
      type: [
        "application/pdf",
        "application/msword",
        "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
        "image/*",
      ],
      copyToCacheDirectory: true,
    });

    if (result.canceled) return;

    setFile(result.assets[0]);
  };

  /* -------------------- UPLOAD TO SUPABASE -------------------- */
  const uploadFile = async (fileAsset) => {
    try {
      const response = await fetch(fileAsset.uri);
      const blob = await response.blob();

      const fileExt = fileAsset.name.split(".").pop();
      const filePath = `uploads/${Date.now()}.${fileExt}`;

      const { error } = await supabase.storage
        .from("school")
        .upload(filePath, blob);

      if (error) throw error;

      const { data } = supabase.storage
        .from("school")
        .getPublicUrl(filePath);

      return data.publicUrl;
    } catch (err) {
      console.log("Upload error:", err);
      return null;
    }
  };

  const handleMaterialUpload = async () => {
    if (!file) {
      Toast.error("Please select a file first");
      return;
    }

    setLoading(true);

    const fileUrl = await uploadFile(file);

    if (!fileUrl) {
      Toast.error("Upload failed");
      setLoading(false);
      return;
    }

    setNewAnswer({
      content: [fileUrl],
      studentId: myself?.id,
      id: id,
    });

    Toast.success("File uploaded successfully");
    setLoading(false);
  };

  /* -------------------- SUBMIT ANSWER -------------------- */
  const submitAnswer = async () => {
    if (!newAnswer.content.length) {
      Toast.error("Upload file before submitting");
      return;
    }

    setLoading(true);

    const response = await apiFunction(
      uploadFileApi,
      [],
      newAnswer,
      "put",
      true
    );

    if (response?.success) {
      Toast.success("Successfully submitted");
      setNewAnswer({ content: [], studentId: "", id: "" });
      setFile(null);
    } else {
      Toast.error("Submission failed");
    }

    setLoading(false);
  };

  if (!selectedCourse) {
    return (
      <View className="flex-1 justify-center items-center">
        <ActivityIndicator size="large" />
      </View>
    );
  }

  return (
    <View className="flex-1 bg-gray-100 px-4 pt-4">
      {/* Title */}
      <Text className="text-lg font-semibold text-gray-900">
        {selectedCourse?.type}: {selectedCourse?.name}
      </Text>
      <Text className="text-sm text-gray-500 mt-1">
        {selectedCourse?.subject} • {selectedCourse?.points} Points
      </Text>

      {/* Due Badge */}
      <View className="mt-3 bg-orange-100 rounded-lg px-3 py-2 flex-row items-center">
        <Ionicons name="time-outline" size={16} color="#F97316" />
        <Text className="ml-2 text-orange-600 font-medium">
          Due: {selectedCourse?.dueDate}
        </Text>
      </View>

      {/* Download Assignment */}
      {selectedCourse?.content?.length > 0 && (
        <View className="mt-4 bg-blue-50 rounded-xl p-4">
          <TouchableOpacity
            onPress={() => Linking.openURL(selectedCourse.content[0])}
            className="flex-row items-center"
          >
            <Ionicons
              name="document-text-outline"
              size={28}
              color="#2563EB"
            />
            <View className="ml-3">
              <Text className="font-medium text-gray-900">
                {selectedCourse.content[0].split("/").pop()}
              </Text>
              <Text className="text-xs text-gray-500">
                Tap to download
              </Text>
            </View>
          </TouchableOpacity>
        </View>
      )}

      {/* Instructions */}
      <View className="mt-5 bg-white rounded-xl p-4">
        <Text className="font-semibold text-gray-900">Instructions</Text>
        <Text className="text-gray-600 mt-2 text-sm leading-5">
          Please complete all tasks. Upload your solution as a single file.
        </Text>
      </View>

      {/* Upload Section */}
      <View className="mt-5 bg-white rounded-xl p-4">
        <Text className="font-semibold text-gray-900 mb-3">Your Work</Text>

        <TouchableOpacity
          onPress={pickFile}
          className="border-2 border-dashed border-blue-400 rounded-xl py-10 items-center bg-blue-50"
        >
          <Ionicons name="cloud-upload-outline" size={30} color="#2563EB" />
          <Text className="mt-2 font-medium text-blue-700">
            {file ? file.name : "Select File"}
          </Text>
          <Text className="text-xs text-gray-500 mt-1">
            PDF, Word, or Images
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          onPress={handleMaterialUpload}
          className="mt-4 bg-indigo-500 py-3 rounded-xl items-center"
        >
          <Text className="text-white font-semibold">
            {loading ? "Uploading..." : "Upload"}
          </Text>
        </TouchableOpacity>
      </View>

      {/* Submit Button */}
      <TouchableOpacity
        onPress={submitAnswer}
        className="mt-6 bg-blue-600 py-4 rounded-xl items-center"
      >
        <Text className="text-white font-semibold text-base">
          Mark as Done
        </Text>
      </TouchableOpacity>
    </View>
  );
}