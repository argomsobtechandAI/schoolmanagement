import React, { useEffect, useMemo, useState } from "react";
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  Modal,
  TextInput,
  FlatList,
  KeyboardAvoidingView,
  Platform,
} from "react-native";
import { Ionicons, Feather } from "@expo/vector-icons";
import { useDispatch, useSelector } from "react-redux";
import { getClassesRedux, getTimeTableRedux, getUserRedux } from "@/redux/getData";
import { apiFunction } from "@/api/apiFunction";
import { addStudentApi, addTeacherApi, createTimeTableApi } from "@/api/apis";
import { Toast } from "toastify-react-native";
import DateTimePicker from "@react-native-community/datetimepicker";
import DatePickerComponent from "../functions/getDateTimePicker";

export default function ClassManagement({
  selectedClass,
  selectedSection,
  setSelectedSection
}) {
  const dispatch = useDispatch();
  const { classes, users, timeTables } = useSelector((state) => state.getData);


  const [studentModal, setStudentModal] = useState(false);
  const [studentListModal, setStudentListModal] = useState(false);
  const [teacherListModal, setTeacherListModal] = useState(false);
  const [assignTeacherModal, setAssignTeacherModal] = useState(false);

  const [searchStudent, setSearchStudent] = useState("");
  const [searchTeacher, setSearchTeacher] = useState("");

  const [subjectTeacher, setSubjectTeacher] = useState([]);
  const [subjectTeacherJson, setSubjectTeacherJson] = useState({
    teacher: "",
    subject: "",
  });

  const [timeTableModal, setTimeTableModal] = useState(false);
  const [selectedDay, setSelectedDay] = useState("monday");

  const [newTimeTable, setNewTimeTable] = useState({
    day: "",
    classId: "",
    timeTables: [],
  });

  const [timeSubject, setTimeSubject] = useState({
    subject: "",
    initialTime: "",
    finalTime: "",
    teacher: "",
  });

  useEffect(() => {
    if (!classes) {

      dispatch(getClassesRedux());
    }
    if (!users) {

      dispatch(getUserRedux());
    }
    if (!timeTables) {
      dispatch(getTimeTableRedux())
    }
  }, [dispatch]);



  const classData = useMemo(() => {
    if (!classes) return null;
    return classes?.find(
      (cls) =>
        cls.className === selectedClass &&
        cls.section === selectedSection?.toLowerCase()
    );
  }, [classes, selectedClass, selectedSection]);

  const selectedTimeTable = useMemo(() => {
    if (!classData || !timeTables?.length) return null;

    return timeTables.find((t) => t.classId == classData.id);
  }, [classData, timeTables]);

  const students = useMemo(
    () => users?.filter((u) => u.type === "student"),
    [users]
  );

  const teachers = useMemo(
    () => users?.filter((u) => u.type === "teacher"),
    [users]
  );

  const filteredStudents = students?.filter((s) =>
    s.name.toLowerCase().includes(searchStudent.toLowerCase())
  );

  const filteredTeachers = teachers?.filter((t) =>
    t.name.toLowerCase().includes(searchTeacher.toLowerCase())
  );

  const getUserName = (id) => {
    const user = users?.find((u) => u.id == id);
    return user?.name || "";
  };


  /* ===================== ADD STUDENT ===================== */
  const handleAddStudent = async (studentId) => {
    const res = await apiFunction(
      addStudentApi,
      [],
      { studentId, classId: classData?.id },
      "post",
      true
    );

    if (res.success) {
      Toast.success(res.message);
      dispatch(getClassesRedux());
      dispatch(getUserRedux());
      setStudentModal(false);
    } else {
      Toast.error(res.message);
    }
  };

  /* ===================== ADD TEACHER ===================== */
  const handleSubmitTeachers = async () => {
    const res = await apiFunction(
      addTeacherApi,
      [],
      { id: classData?.id, subjectTeacher },
      "put",
      true
    );

    if (res.success) {
      Toast.success(res.message);
      dispatch(getClassesRedux());
      setAssignTeacherModal(false);
      setTeacherListModal(false);
      setSubjectTeacher([]);
    } else {
      Toast.error(res.message);
    }
  };

  const formatTime = (date) => {
    return date.toLocaleTimeString([], {
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  const getClassName = (Cid) => {
    console.log(Cid)
    if (!Cid) return []
    return classes?.find((c) => c.id == Cid)
  }

  return (
    <View className="flex-1 bg-gray-100">


      <ScrollView className="flex-1 px-4 pt-4">

        {/* HEADER */}
        <View className="mb-4 flex flex-row justify-start items-center gap-2">
          <TouchableOpacity onPress={() => setSelectedSection(false)}>

            <Ionicons name="chevron-back" size={18} />
          </TouchableOpacity>
          <Text className="text-lg font-bold text-gray-800">
            Class {selectedClass} - {selectedSection}
          </Text>
        </View>

        {/* CLASS CARD */}
        <View className="bg-white rounded-2xl p-4 shadow-sm mb-4">
          <Text className="text-lg font-bold text-gray-900">
            Class {selectedClass} Section {selectedSection}
          </Text>
          <Text className="text-lg font-semibold text-gray-900">
            Class Teacher: {getUserName(classData?.teacher?.[0])}
          </Text>

          <View className="flex-row gap-3 mt-4">
            {/* Students */}
            <TouchableOpacity
              onPress={() => setStudentListModal(true)}
              className="flex-1 bg-gray-50 rounded-xl p-4"
            >
              <Text className="text-xs text-gray-500">STUDENTS</Text>
              <Text className="font-semibold text-gray-900">
                {classData?.student?.length || 0}
              </Text>
            </TouchableOpacity>

            {/* Teachers */}
            <TouchableOpacity
              onPress={() => setTeacherListModal(true)}
              className="flex-1 bg-gray-50 rounded-xl p-4"
            >
              <Text className="text-xs text-gray-500">TEACHERS</Text>
              <Text className="font-semibold text-gray-900">
                {classData?.teachersSubject?.length || 0}
              </Text>
            </TouchableOpacity>
          </View>

          <View className="flex-row mt-4 gap-3">
            <TouchableOpacity
              onPress={() => setStudentModal(true)}
              className="flex-1 bg-blue-600 py-3 rounded-xl"
            >
              <Text className="text-center text-white font-semibold">
                Add Student
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              onPress={() => {
                setAssignTeacherModal(true);
                setSubjectTeacher(classData?.teachersSubject || []);
              }}
              className="flex-1 bg-green-600 py-3 rounded-xl"
            >
              <Text className="text-center text-white font-semibold">
                Assign Teacher
              </Text>
            </TouchableOpacity>
          </View>
        </View>

        <View className="bg-white rounded-2xl p-4 shadow-sm mb-4">
          <View className="flex-row justify-between items-center mb-3">
            <Text className="text-lg font-bold text-gray-900">
              Timetable
            </Text>

            <TouchableOpacity
              onPress={() => {
                setNewTimeTable({
                  day: "",
                  classId: classData?.id,
                  timeTables: [],
                });
                setTimeTableModal(true);
              }}
              className="bg-blue-600 px-4 py-2 rounded-xl"
            >
              <Text className="text-white text-xs font-semibold">
                Create
              </Text>
            </TouchableOpacity>
          </View>

          {/* Day Switcher */}
          <View className="flex-row justify-between items-center mb-3">
            {["monday", "tuesday", "wednesday", "thursday", "friday", "saturday"].map((day) => (
              <TouchableOpacity
                key={day}
                onPress={() => setSelectedDay(day)}
                className={`px-2 py-1 rounded-lg ${selectedDay === day ? "bg-blue-600" : "bg-gray-100"
                  }`}
              >
                <Text
                  className={`text-xs ${selectedDay === day ? "text-white" : "text-gray-600"
                    }`}
                >
                  {day.slice(0, 3).toUpperCase()}
                </Text>
              </TouchableOpacity>
            ))}
          </View>

          {/* Timetable List */}
          {selectedTimeTable?.[selectedDay]?.length > 0 ? (
            selectedTimeTable[selectedDay].map((period, index) => (
              <View
                key={index}
                className="bg-gray-50 p-3 rounded-xl mb-2"
              >
                <Text className="text-sm font-semibold">
                  {period.subject}
                </Text>
                <Text className="text-xs text-gray-500">
                  {period.time}
                </Text>
                <Text className="text-xs text-gray-500">
                  {getUserName(period.teacher)}
                </Text>
              </View>
            ))
          ) : (
            <Text className="text-gray-400 text-sm">
              No timetable for this day
            </Text>
          )}
        </View>
      </ScrollView>

      {/* ===================== STUDENT MODAL ===================== */}
      <Modal visible={studentModal} animationType="slide" transparent>
        <View className="flex-1 bg-black/40 justify-end">

          {/* Bottom Sheet */}
          <KeyboardAvoidingView behavior={"padding"} className="bg-white rounded-t-3xl px-5 pt-5 pb-8 max-h-[85%]">

            {/* Drag Indicator */}
            <View className="w-12 h-1.5 bg-gray-300 rounded-full self-center mb-4" />

            {/* Header */}
            <Text className="text-xl font-bold text-gray-800 mb-4">
              Add Student
            </Text>

            {/* Search Input */}
            <View className="bg-gray-100 rounded-2xl px-4 py-3 mb-4 flex-row items-center">
              <TextInput
                placeholder="Search student..."
                value={searchStudent}
                onChangeText={setSearchStudent}
                placeholderTextColor="#9CA3AF"
                className="flex-1 text-base text-gray-800"
              />
            </View>

            {/* Student List */}
            <FlatList
              data={filteredStudents}
              keyExtractor={(item) => item.id.toString()}
              showsVerticalScrollIndicator={false}
              contentContainerStyle={{ paddingBottom: 20 }}
              renderItem={({ item }) => {
                const studentClass = getClassName(item?.classes?.[0]);

                return (
                  <TouchableOpacity
                    onPress={() => handleAddStudent(item.id)}
                    className="bg-gray-50 p-4 rounded-2xl mb-3 flex-row justify-between items-center"
                  >
                    <View>
                      <Text className="text-base font-semibold text-gray-800">
                        {item.name}
                      </Text>

                      <Text className="text-sm text-gray-500 mt-1">
                        {studentClass
                          ? `${studentClass.className} - ${studentClass.section?.toUpperCase()}`
                          : "No Class Assigned"}
                      </Text>
                    </View>

                    <View className="bg-blue-100 px-3 py-1 rounded-full">
                      <Text className="text-xs font-semibold text-blue-600">
                        Add
                      </Text>
                    </View>
                  </TouchableOpacity>
                );
              }}
              ListEmptyComponent={() => (
                <View className="items-center mt-10">
                  <Text className="text-gray-400">No students found</Text>
                </View>
              )}
            />

            {/* Close Button */}
            <TouchableOpacity
              onPress={() => setStudentModal(false)}
              className="mt-4 bg-gray-900 py-3 rounded-2xl"
            >
              <Text className="text-center text-white font-semibold">
                Close
              </Text>
            </TouchableOpacity>

          </KeyboardAvoidingView>
        </View>
      </Modal>

      {/* ===================== STUDENT LIST ===================== */}
      <Modal visible={studentListModal} animationType="slide">
        <View className="flex-1 p-4">
          <Text className="text-lg font-bold mb-4">Class Students</Text>

          {classData?.student?.map((id) => (
            <View key={id} className="p-3 border-b">
              <Text>{getUserName(id)}</Text>
            </View>
          ))}

          <TouchableOpacity
            onPress={() => setStudentListModal(false)}
            className="mt-4 py-3 bg-gray-300 rounded-xl"
          >
            <Text className="text-center">Close</Text>
          </TouchableOpacity>
        </View>
      </Modal>

      {/* ===================== TEACHER LIST ===================== */}
      <Modal visible={teacherListModal} animationType="slide">
        <View className="flex-1 p-4">
          <Text className="text-lg font-bold mb-4">Class Teachers</Text>

          {classData?.teachersSubject?.map((t, index) => (
            <View key={index} className="p-3 border-b">
              <Text>{getUserName(t.teacher)}</Text>
              <Text className="text-gray-500">{t.subject}</Text>
            </View>
          ))}

          <TouchableOpacity
            onPress={() => setTeacherListModal(false)}
            className="mt-4 py-3 bg-gray-300 rounded-xl"
          >
            <Text className="text-center">Close</Text>
          </TouchableOpacity>
        </View>
      </Modal>

      {/* ===================== ASSIGN TEACHER ===================== */}
      <Modal visible={assignTeacherModal} animationType="slide" transparent>
        <View className="flex-1 bg-black/40 justify-end">
          <KeyboardAvoidingView behavior={"padding"} className="bg-white rounded-t-3xl px-5 pt-5 pb-8 max-h-[90%]">

            {/* Drag Indicator */}
            <View className="w-12 h-1.5 bg-gray-300 rounded-full self-center mb-4" />

            {/* Header */}
            <Text className="text-xl font-bold text-gray-800 mb-4">
              Assign Teacher
            </Text>

            {/* Search */}
            <View className="bg-gray-100 rounded-2xl px-4 py-3 mb-4">
              <TextInput
                placeholder="Search teacher..."
                placeholderTextColor="#9CA3AF"
                value={searchTeacher}
                onChangeText={setSearchTeacher}
                className="text-base text-gray-800"
              />
            </View>

            {/* Teacher List */}
            <FlatList
              data={filteredTeachers}
              keyExtractor={(item) => item.id.toString()}
              showsVerticalScrollIndicator={false}
              contentContainerStyle={{ paddingBottom: 10 }}
              renderItem={({ item }) => {
                const teacherClasses = item?.classes?.map((c) =>
                  classes?.find((d) => d.id == c)
                );

                const isSelected = subjectTeacherJson.teacher === item.id;

                return (
                  <TouchableOpacity
                    onPress={() =>
                      setSubjectTeacherJson({
                        ...subjectTeacherJson,
                        teacher: item.id,
                      })
                    }
                    className={`p-4 rounded-2xl mb-3 border ${isSelected
                      ? "bg-blue-50 border-blue-500"
                      : "bg-gray-50 border-transparent"
                      }`}
                  >
                    <Text className="text-base font-semibold text-gray-800">
                      {item.name}
                    </Text>

                    <Text className="text-sm text-gray-500 mt-1">
                      {teacherClasses
                        ?.filter(Boolean)
                        ?.map((t) => `${t.className}-${t.section}(${t?.teachersSubject?.find((s) => s.teacher == item.id)?.subject})`)
                        ?.join(", ") || "No classes assigned"}

                    </Text>
                  </TouchableOpacity>
                );
              }}
            />

            {subjectTeacher.length > 0 && (
              <View className="mt-5">
                <Text className="text-sm font-semibold text-gray-700 mb-2">
                  Added Assignments
                </Text>

                {subjectTeacher.map((item, index) => {
                  const teacher = filteredTeachers.find(
                    (t) => t.id === item.teacher
                  );

                  return (
                    <View
                      key={index}
                      className="bg-gray-100 p-3 rounded-xl mb-2 flex-row justify-between items-center"
                    >
                      <View>
                        <Text className="text-sm font-semibold text-gray-800">
                          {teacher?.name || "Unknown Teacher"}
                        </Text>
                        <Text className="text-xs text-gray-500 mt-1">
                          {item.subject}
                        </Text>
                      </View>

                      <TouchableOpacity
                        onPress={() =>
                          setSubjectTeacher((prev) =>
                            prev.filter((_, i) => i !== index)
                          )
                        }
                      >
                        <Text className="text-red-500 text-xs font-semibold">
                          Remove
                        </Text>
                      </TouchableOpacity>
                    </View>
                  );
                })}
              </View>
            )}

            {/* Subject Input */}
            <View className="mt-4">
              <Text className="text-sm font-medium text-gray-700 mb-2">
                Subject
              </Text>
              <View className="bg-gray-100 rounded-2xl px-4 py-3">
                <TextInput
                  placeholder="Enter subject name"
                  placeholderTextColor="#9CA3AF"
                  value={subjectTeacherJson.subject}
                  onChangeText={(text) =>
                    setSubjectTeacherJson({
                      ...subjectTeacherJson,
                      subject: text,
                    })
                  }
                  className="text-base text-gray-800"
                />
              </View>
            </View>

            {/* Add Assignment Button */}
            <TouchableOpacity
              onPress={() => {
                if (!subjectTeacherJson.teacher || !subjectTeacherJson.subject)
                  return;

                setSubjectTeacher((prev) => [...prev, subjectTeacherJson]);

                setSubjectTeacherJson({ teacher: "", subject: "" });
              }}
              className="bg-blue-600 py-3 rounded-2xl mt-5"
            >
              <Text className="text-center text-white font-semibold">
                Add Assignment
              </Text>
            </TouchableOpacity>

            {/* Submit Button */}
            <TouchableOpacity
              onPress={handleSubmitTeachers}
              className="bg-green-600 py-3 rounded-2xl mt-3"
            >
              <Text className="text-center text-white font-semibold">
                Submit
              </Text>
            </TouchableOpacity>

            {/* Cancel Button */}
            <TouchableOpacity
              onPress={() => setAssignTeacherModal(false)}
              className="mt-3 py-3"
            >
              <Text className="text-center text-gray-500 font-medium">
                Cancel
              </Text>
            </TouchableOpacity>

          </KeyboardAvoidingView>
        </View>
      </Modal>

      <Modal visible={timeTableModal} animationType="slide" transparent>
        <View className="flex-1 bg-black/40 justify-end">
          <KeyboardAvoidingView behavior={"padding"} className="bg-white rounded-t-3xl p-5 max-h-[90%]">

            <Text className="text-xl font-bold mb-4">
              Create Timetable
            </Text>

            {/* Day Select */}
            <Text className="text-sm mb-1">Select Day</Text>
            <View className="bg-gray-100 rounded-xl px-3 py-2 mb-4">
              <TextInput
                placeholder="Enter Day (monday...)"
                value={newTimeTable.day}
                onChangeText={(text) =>
                  setNewTimeTable({ ...newTimeTable, day: text })
                }
              />
            </View>

            {/* Time */}
            <View className="mb-4">
              <Text className="text-sm font-medium text-gray-600 mb-2">
                Starting Time
              </Text>

              {Platform.OS === "ios" ?
                <DateTimePicker
                  value={
                    timeSubject?.initialTime
                      ? new Date(`1970-01-01T${timeSubject.initialTime}:00`)
                      : new Date()
                  }
                  mode="time"
                  display="default"
                  is24Hour={true}
                  onChange={(event, selectedTime) => {
                    if (!selectedTime) return;

                    const hours = selectedTime.getHours().toString().padStart(2, "0");
                    const minutes = selectedTime.getMinutes().toString().padStart(2, "0");

                    const formattedTime = `${hours}:${minutes}`;

                    setTimeSubject({
                      ...timeSubject,
                      initialTime: formattedTime,
                    });
                  }}
                /> :
                <DatePickerComponent formData={timeSubject} setFormData={setTimeSubject} name="initialTime" mode="time" />}
            </View>

            <View className="mb-4">
              <Text className="text-sm font-medium text-gray-600 mb-2">
                Final Time
              </Text>

              {Platform.OS === "ios" ?
                <DateTimePicker
                  value={
                    timeSubject?.finalTime
                      ? new Date(timeSubject.finalTime)
                      : new Date()
                  }
                  mode="time"
                  display="default"
                  onChange={(event, selectedTime) => {
                    if (!selectedTime) return;

                    const startTime = timeSubject?.initialTime
                      ? new Date(timeSubject.initialTime)
                      : null;

                    const endTime = selectedTime;

                    if (startTime && endTime <= startTime) {
                      Toast.error("Final time must be greater than initial time");
                      return;
                    }

                    const hours = selectedTime.getHours().toString().padStart(2, "0");
                    const minutes = selectedTime.getMinutes().toString().padStart(2, "0");

                    const formattedTime = `${hours}:${minutes}`;

                    setTimeSubject({
                      ...timeSubject,
                      finalTime: formattedTime,
                    });
                  }}
                /> :
                <DatePickerComponent formData={timeSubject} setFormData={setTimeSubject} name={"finalTime"} mode="time" />
              }
            </View>


            {/* Teacher Selection */}
            <Text className="text-sm mb-1">Select Teacher</Text>

            <FlatList
              data={classData?.teachersSubject || []}
              keyExtractor={(item, index) => index.toString()}
              renderItem={({ item }) => (
                <TouchableOpacity
                  onPress={() =>
                    setTimeSubject({
                      ...timeSubject,
                      teacher: item.teacher,
                      subject: item.subject,
                    })
                  }
                  className="bg-gray-50 p-3 rounded-xl mb-2"
                >
                  <Text>{getUserName(item.teacher)}</Text>
                  <Text className="text-xs text-gray-500">
                    {item.subject}
                  </Text>
                </TouchableOpacity>
              )}
            />

            {/* Added Periods Preview */}
            {newTimeTable?.timeTables?.length > 0 && (
              <View className="mt-5">
                <Text className="text-sm font-semibold text-gray-700 mb-3">
                  Added Periods
                </Text>

                <View className="bg-gray-50 rounded-2xl p-3">
                  {newTimeTable.timeTables.map((item, index) => (
                    <View
                      key={index}
                      className="flex-row justify-between items-center bg-white p-3 rounded-xl mb-2 shadow-sm"
                    >
                      <View className="flex-1">
                        <Text className="text-sm font-semibold text-gray-800">
                          {item.subject}
                        </Text>
                        <Text className="text-xs text-gray-500 mt-1">
                          {getUserName(item.teacher)}
                        </Text>
                        <Text className="text-xs text-blue-600 mt-1">
                          {item.time}
                        </Text>
                      </View>

                      {/* Delete Period */}
                      <TouchableOpacity
                        onPress={() => {
                          const updated = newTimeTable.timeTables.filter(
                            (_, i) => i !== index
                          );
                          setNewTimeTable({
                            ...newTimeTable,
                            timeTables: updated,
                          });
                        }}
                        className="bg-red-50 px-3 py-1 rounded-lg"
                      >
                        <Text className="text-red-500 text-xs font-semibold">
                          Remove
                        </Text>
                      </TouchableOpacity>
                    </View>
                  ))}
                </View>
              </View>
            )}
            {/* Add Period */}
            <TouchableOpacity
              onPress={() => {
                const formattedTime = `${timeSubject.initialTime} - ${timeSubject.finalTime}`;

                setNewTimeTable({
                  ...newTimeTable,
                  timeTables: [
                    ...newTimeTable.timeTables,
                    {
                      subject: timeSubject.subject,
                      teacher: timeSubject.teacher,
                      time: formattedTime,
                    },
                  ],
                });

                setTimeSubject({
                  subject: "",
                  teacher: "",
                  initialTime: "",
                  finalTime: "",
                });
              }}
              className="bg-blue-600 py-3 rounded-xl mt-4"
            >
              <Text className="text-center text-white">
                Add Period
              </Text>
            </TouchableOpacity>

            {/* Submit */}
            <TouchableOpacity
              onPress={async () => {
                const res = await apiFunction(
                  createTimeTableApi,
                  [],
                  newTimeTable,
                  "post",
                  true
                );

                if (res.success) {
                  Toast.success(res.message);
                  dispatch(getTimeTableRedux());
                  setTimeTableModal(false);
                } else {
                  Toast.error(res.message);
                }
              }}
              className="bg-green-600 py-3 rounded-xl mt-3"
            >
              <Text className="text-center text-white">
                Submit
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              onPress={() => setTimeTableModal(false)}
              className="mt-3"
            >
              <Text className="text-center text-gray-500">
                Cancel
              </Text>
            </TouchableOpacity>

          </KeyboardAvoidingView>
        </View>
      </Modal>
    </View>
  );
}