import React, { useEffect, useMemo, useState } from "react";
import { View, Text, ScrollView, Pressable, TouchableOpacity, ActivityIndicator, Linking } from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import HomeIcon from "@/components/icons/HomeIcon";
import { useRouter } from "expo-router";
import { useDispatch, useSelector } from "react-redux";
import { FontAwesome5, Ionicons, MaterialCommunityIcons } from "@expo/vector-icons";
import { getClassesRedux, getCommunicationRedux, getCoursesRedux, getEventsRedux, getExamsRedux, getFeesRedux, getInfoRedux, getMyselfRedux, getNewUserRedux, getTeacherWeekId, getTimeTableRedux, getTopperRedux, getUserRedux, setParentStudent, setStudentClass } from "@/redux/getData";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { FlatList } from "react-native";


export default function Home() {

  const { teacherClass, classes, myself, info, teacherWeekId, users, chats, courses, exams, topper, newUsers, fees, timeTables, event } = useSelector((state) => state.getData);

  const dispatch = useDispatch();
  const router = useRouter();

  const [SelectedChildren, setSelectedChildren] = useState(null);
  const [layout, setLayout] = useState(null)
  const [showSelectedChildren, setShowSelctionChildren] = useState(false)
  const [userType, setUserType] = useState("")

  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (!myself) {
      dispatch(getMyselfRedux());
    }

    if (!classes || classes.length === 0) {
      dispatch(getClassesRedux());
    }
    if (!users) {
      dispatch(getUserRedux())
    }
    if (!newUsers) {
      dispatch(getNewUserRedux())
    }
    if (!chats) {
      dispatch(getCommunicationRedux("broadcast"))
    }
    if (!event) {
      dispatch(getEventsRedux())
    }
    if (!fees) {
      dispatch(getFeesRedux())
    }
    if (!courses) {
      dispatch(getCoursesRedux())
    }
    if (!topper) {
      dispatch(getTopperRedux())
    }
    if (!exams) {
      dispatch(getExamsRedux())
    }
    if (!timeTables) {
      dispatch(getTimeTableRedux())
    }
    if (!info) {
      dispatch(getInfoRedux())
    }
    if(!teacherWeekId){
      dispatch(getTeacherWeekId())
    }
  }, [dispatch]);

  console.log(teacherWeekId)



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
  }, []);

  const getTotalFee = () => {
    if (!users || !fees) return { totalFees: 0, pendingFee: 0 };

    // ✅ Get only students
    const students = users?.filter((u) => u.type === "student");

    let totalFees = 0;
    let pendingFee = 0;

    students.forEach((stu) => {
      if (!Array.isArray(stu.fees)) return;

      stu.fees.forEach((fe) => {
        const mainFee = fees?.find((f) => f.id == fe.feeId);
        if (!mainFee) return;

        const totalAmount = Number(mainFee.totalAmount) || 0;
        const paidAmount = Number(fe.paidAmount) || 0;

        totalFees += totalAmount;

        if (fe.status === "pending") {
          pendingFee += totalAmount - paidAmount;
        }
      });
    });

    return { totalFees, pendingFee };
  };



  const children = useMemo(() => {
    const childrens = users?.filter((u) => myself?.connections?.includes(String(u.id)))
    setSelectedChildren(childrens?.length > 0 ? childrens[0] : null)
    return childrens
  }, [users, myself])

  const studentClass = useMemo(() => {
    if (!classes) return null;

    const classId =
      myself?.type === "parent"
        ? SelectedChildren?.classes?.[0]
        : myself?.classes?.[0];

    return classes?.find((cls) => cls.id == classId) || null;
  }, [classes, myself, SelectedChildren]);

  useEffect(() => {
    if (studentClass) {
      dispatch(setStudentClass(studentClass));
    }
    if (SelectedChildren) {
      dispatch(setParentStudent(SelectedChildren))
    }
  }, [studentClass, dispatch]);



  const students = useMemo(() => {
    if (!users) return []

    return users?.filter((st) => st.type === "student")
  }, [users])



  const feeHistory = useMemo(() => {
    const selectedUser = userType === "parent" ? SelectedChildren : myself;
    const assignedFees = selectedUser?.fees || [];


    const feeMap = new Map(fees?.map((fee) => [String(fee.id), fee]));

    return assignedFees?.map((userFee, index) => {
      const feeInfo = feeMap.get(String(userFee?.feeId));
      if (!feeInfo) return null;

      return {
        id: feeInfo.id || index + 1,
        title: feeInfo.title || "School Fee",
        dueDate: feeInfo.lastDate || "N/A",
        amount: feeInfo.totalAmount || 0,
        status: (userFee?.status || "pending").toUpperCase(),
      };
    })
      .filter(Boolean);
  }, [fees, myself, SelectedChildren, userType]);

  const events = useMemo(() => {

    const currentYear = new Date().getFullYear();

    return event?.map((evnt) => {
      const dateObject = new Date(evnt.date);
      const hasValidDate = !Number.isNaN(dateObject.getTime());
      const eventDate = hasValidDate
        ? dateObject.toLocaleDateString("en-US", { month: "short", day: "2-digit" }).toUpperCase()
        : "TBA";
      const eventFullDate = hasValidDate
        ? dateObject.toLocaleDateString("en-US", { month: "short", day: "2-digit", year: "numeric" })
        : String(evnt.date || "");

      const badgeColor =
        evnt?.status === "confirmed"
          ? "bg-green-100 text-green-600"
          : evnt?.status === "pending"
            ? "bg-amber-100 text-amber-600"
            : "bg-blue-100 text-blue-600";

      return {
        date: eventDate,
        title: evnt.topic || "School Event",
        desc: `${evnt.status || "scheduled"}${evnt.time ? ` • ${evnt.time}` : ""}`,
        tag: (evnt.status || "EVENT").toUpperCase(),
        color: badgeColor,
        fullDate: eventFullDate.includes(String(currentYear)) ? eventFullDate : `${eventFullDate} ${currentYear}`,
      };
    })
      .sort((a, b) => new Date(a.fullDate).getTime() - new Date(b.fullDate).getTime());
  }, [event]);

  const todaysClasses = useMemo(() => {
    if (userType !== "student" || !timeTables?.length || !studentClass?.id) {
      return [];
    }

    const dayKeys = ["sunday", "monday", "tuesday", "wednesday", "thursday", "friday", "saturday"];
    const todayKey = dayKeys[new Date().getDay()];
    const classTable = timeTables?.find((tt) => String(tt?.classId) === String(studentClass?.id));
    const daySchedule = classTable?.[todayKey] || [];

    return daySchedule?.map((period, index) => ({
      subject: period?.subject || "Subject",
      time: period?.time || "Time N/A",
      status: index === 0 ? "Next" : "Scheduled",
    }));
  }, [userType, timeTables, studentClass]);

  const selectedDashboardUser = useMemo(
    () => (userType === "parent" ? SelectedChildren : myself),
    [userType, SelectedChildren, myself]
  );

  const attendanceValue = useMemo(() => {
    const attendance = selectedDashboardUser?.attendance || [];
    if (!attendance.length) return "0%";
    const presentCount = attendance.filter((a) => (a?.status || "").toLowerCase() === "present").length;
    return `${Math.round((presentCount / attendance.length) * 100)}%`;
  }, [selectedDashboardUser]);

  const averageMarks = useMemo(() => {
    const grade = selectedDashboardUser?.grade || [];
    const valid = grade?.map((g) => Number(g?.marks))
      .filter((m) => !Number.isNaN(m));
    if (!valid.length) return 0;
    return Math.round(valid.reduce((sum, mark) => sum + mark, 0) / valid.length);
  }, [selectedDashboardUser]);

  const parentResult = useMemo(() => {
    if (averageMarks >= 90) return "A";
    if (averageMarks >= 75) return "B";
    if (averageMarks >= 60) return "C";
    return "D";
  }, [averageMarks]);

  const pendingFeeCount = useMemo(
    () => feeHistory.filter((fee) => fee?.status !== "PAID").length,
    [feeHistory]
  );

  const championStudents = useMemo(() => {
    const champions = info?.filter((i) => !Array.isArray(i?.champ));

    if (champions) {

      const students = champions?.map((c) => {
        const student = users?.find((u) => u.id == c?.champ?.studentId);

        return {
          type: "champion",
          data: student,
          extra: c?.champ,
        };
      });
      return students;
    } else {
      return []
    }


  }, [info, users]);



  const teacherOfWeek = users?.find(
    (u) => u.id == teacherWeekId
  )

  const highlights = [
    {
      type: "student_week",
      data: topper,
    },

    ...championStudents,

    teacherOfWeek && {
      type: "teacher_week",
      data: teacherOfWeek,
    },

  ].filter(Boolean)



  const getClass = (id) => {
    console.log("idddd", id)
    return classes?.find((c) => c.id == id)
  }

  const newsLetter = useMemo(() => {
    return info?.find((u) => (u?.news?.length > 0))
  }, [info])


  const getCurrentWeekRange = () => {
    const now = new Date();

    // Get current day (0 = Sunday, 1 = Monday, ...)
    const day = now.getDay();

    // Calculate Monday of current week
    const diffToMonday = day === 0 ? -6 : 1 - day;
    const monday = new Date(now);
    monday.setDate(now.getDate() + diffToMonday);

    // Calculate Friday of current week
    const friday = new Date(monday);
    friday.setDate(monday.getDate() + 4);

    // Format options
    const options = { month: "long", day: "numeric" };

    const formattedMonday = monday.toLocaleDateString("en-US", options);
    const formattedFriday = friday.toLocaleDateString("en-US", options);

    return `${formattedMonday} – ${formattedFriday}`;
  };

  const StatCard = ({ label, title, value, color, icon }) => {
    const palette = {
      green: "text-green-600",
      blue: "text-blue-600",
      orange: "text-orange-500",
      purple: "text-purple-600",
    };

    const resolvedLabel = label || title || "Metric";
    const resolvedColor = color?.startsWith?.("text-") ? color : (palette[color] || "text-blue-600");

    return (
      <View className="flex-1 bg-white rounded-xl p-3 items-center shadow-sm">
        {icon && <View className="mb-1">{icon}</View>}
        <Text className="text-xs text-gray-500">{resolvedLabel}</Text>
        <Text className={`text-lg font-bold ${resolvedColor}`}>{value}</Text>
      </View>
    );
  };

  const LeadCard = ({ item }) => {
    const status = item?.status?.toLowerCase?.() || "";

    const statusStyle =
      status === "admit"
        ? "bg-emerald-500"
        : status === "pending"
          ? "bg-amber-500"
          : "bg-blue-500";

    const safe = (value, fallback = "N/A") => value || fallback;

    return (
      <View className="bg-white rounded-3xl p-5 mb-4 shadow-md border border-slate-100">

        {/* Top Section */}
        <View className="flex-row justify-between items-start">

          {/* Avatar + Name */}
          <View className="flex-row items-center gap-3 flex-1">
            <View className="h-12 w-12 rounded-full bg-gradient-to-br from-blue-500 to-indigo-600 items-center justify-center">
              <Text className="text-white font-bold text-sm">
                {item?.name[0]?.toUpperCase()}
              </Text>
            </View>

            <View className="flex-1">
              <Text className="text-lg font-semibold text-slate-900">
                {safe(item?.name)}
              </Text>

              <Text className="text-xs text-slate-500 mt-0.5">
                DOB: {safe(item?.dob)} • {safe(item?.gender)}
              </Text>
            </View>
          </View>

          {/* Status Badge */}
          <View className={`px-3 py-1 rounded-full ${statusStyle}`}>
            <Text className="text-[10px] font-semibold text-white uppercase tracking-wide">
              {safe(item?.status)}
            </Text>
          </View>
        </View>

        {/* Parent Info */}
        <View className="mt-4 bg-slate-50 rounded-2xl p-3">
          <Text className="text-[11px] text-slate-400 mb-1">
            Parent Information
          </Text>

          <Text className="text-sm font-medium text-slate-800">
            {safe(item?.parent)}
          </Text>

          <Text className="text-xs text-indigo-600 mt-0.5">
            {safe(item?.parentEmail)}
          </Text>
        </View>

        {/* Contact Section */}
        <View className="mt-4 pt-4 border-t border-slate-100 space-y-3">

          <View className="flex-row items-center gap-3">
            <View className="h-8 w-8 rounded-full bg-blue-50 items-center justify-center">
              <Ionicons name="call-outline" size={16} color="#2563EB" />
            </View>
            <Text className="text-sm text-slate-700">
              {safe(item?.phone)}
            </Text>
          </View>

          <View className="flex-row items-center gap-3 mt-2">
            <View className="h-8 w-8 rounded-full bg-violet-50 items-center justify-center">
              <Ionicons name="mail-outline" size={16} color="#7C3AED" />
            </View>
            <Text className="text-sm text-slate-700">
              {safe(item?.email)}
            </Text>
          </View>

        </View>
      </View>
    );
  };

  console.log(newsLetter?.news[0].letter, "newsletter")

  if (loading) {
    return (
      <View className="flex-1 justify-center items-center">
        <ActivityIndicator size="large" color="#2563eb" />
      </View>
    )
  }


  if (userType === "public") {
    return (
      <ScrollView className="flex-1 bg-gray-100 px-4 pt-4">
        {/* Title */}
        <Text className="text-xl font-bold text-gray-900">
          Admissions Portal
        </Text>
        <Text className="text-sm text-gray-500 mb-4">
          Manage enquiries & applications
        </Text>

        {/* Stats */}
        <View className="flex-row gap-2 mb-4">
          <StatCard label="Total" value={newUsers?.length} color="text-blue-600" />
          <StatCard label="Pending" value={newUsers?.filter((n) => n.status === "Pending")?.length} color="text-orange-500" />
          <StatCard label="APPS" value={newUsers?.length || 0} color="text-purple-600" />
          <StatCard label="ADMIT" value={newUsers?.filter((n) => n.status === "admit")?.length} color="text-green-600" />
        </View>

        {/* Tabs (UI only) */}
        <View className="flex-row border-b border-gray-200 mb-4">
          <Text className="mr-6 pb-2 text-sm font-semibold text-blue-600 border-b-2 border-blue-600">
            Enquiries
          </Text>

        </View>

        {newUsers?.map((nU, ind) => (
          <LeadCard
            key={ind}
            item={nU}
          />
        ))}


      </ScrollView>
    )
  }


  else {

    return (
      <ScrollView className="flex-1  bg-slate-100 gap-4 px-4 py-4">
        {/* GREETING CARD */}
        {userType === "principal" ?
          <View className="flex flex-row justify-between items-center">

            <View>
              <Text className="text-xl font-semibold">Good Morning, Principal</Text>
              <Text className="text-xs text-slate-500">
                {new Date().toLocaleDateString("en-US", { weekday: "long", month: "long", day: "numeric", year: "numeric" })}
              </Text>
            </View>

            <View className="p-2 flex justify-center items-center rounded-full border border-gray-200 bg-violet-400 w-12 h-12"><Text className="font-bold text-lg">{myself?.name?.[0]?.toUpperCase()}</Text></View>
          </View>
          :

          <View style={{ elevation: 50 }} className="relative z-50 bg-white rounded-2xl p-4 flex-row items-center justify-between shadow-sm">
            <View className="flex-row items-center gap-3">
              {userType !== "parent" &&
                <View className="h-12 w-12 rounded-full bg-blue-500 items-center justify-center">
                  <Text className="text-white font-bold">{myself?.name?.[0]?.toUpperCase() || "U"}</Text>
                </View>}

              <View>
                <Text className="text-base font-semibold">{userType === "parent" ? "Welcome" : "Hi"}, {myself?.name || "User"}</Text>
                <Text className="text-xs text-slate-500">
                  {userType === "teacher" ? `${teacherClass?.subject}(Teacher)` : `Class ${studentClass?.className}-${studentClass?.section?.toUpperCase()} • ID. ${myself?.id}`}
                </Text>
              </View>
            </View>

            {userType === "parent" ?
              <Pressable
                onPress={() => setShowSelctionChildren(!showSelectedChildren)}
                onLayout={(event) => {
                  const { x, y, width, height } = event.nativeEvent.layout;
                  setLayout({ x, y, width, height });
                }} className="flex flex-row justify-between items-center bg-blue-50 border  border-gray-300 gap-2 p-1 rounded-full">
                <View className="h-6 w-6 rounded-full bg-blue-500 items-center justify-center">
                  <Text className="text-white text-[10px] font-bold">{SelectedChildren?.name
                    ?.split(" ")
                    ?.map((word) => word[0]?.toUpperCase())
                    ?.join("") || "NA"}</Text>
                </View>
                <Text className="text-blue-600 text-xs font-semibold">{SelectedChildren?.name}</Text>
                <Ionicons name="chevron-down" color={"grey"} size={15} />
              </Pressable>
              :
              <Pressable className="bg-blue-50 px-3 py-1 rounded-full">
                <Text className="text-blue-600 text-xs font-semibold">Profile</Text>
              </Pressable>
            }

            {(userType === "parent" && showSelectedChildren) && <View
              style={{
                position: "absolute",
                left: layout?.x - 30,
                top: layout?.y + 30,

              }}
              className="bg-white shadow-slate-600 shadow-lg flex flex-col justify-start items-start p-2 rounded-lg"
            >
              {children?.map((child, index) => (
                <TouchableOpacity
                  onPress={() => {
                    setSelectedChildren(child)
                    setShowSelctionChildren(false)
                  }}
                  key={index}
                  className="p-2 flex flex-row gap-2 items-center"
                >
                  <View className="bg-blue-500 justify-center items-center p-2 rounded-full">
                    <Text className="font-bold text-sm text-white">
                      {child?.name
                        ?.split(" ")
                        ?.map((word) => word[0]?.toUpperCase())
                        ?.join("") || "NA"}
                    </Text>
                  </View>

                  <View className="flex flex-col">
                    <Text className="font-bold text-lg text-gray-900">
                      {child.name}
                    </Text>

                  </View>
                </TouchableOpacity>
              ))}
            </View>}

          </View>
        }

        {/* THOUGHT FOR THE DAY */}
        <TouchableOpacity onPress={() => router.push("/(drawer)/billBoard")} className="rounded-2xl mt-4 overflow-hidden">
          <LinearGradient
            colors={["#7c3aed", "#6366f1"]}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={{ padding: 12 }}
          >
            <View className="flex-row justify-between items-center">

              <View className="bg-white/20 flex-row items-center rounded-lg p-1 px-2">
                <Text className="text-white/80 text-sm font-semibold">
                  BillBoard
                </Text>
              </View>

              <TouchableOpacity>
                <FontAwesome5 name="quote-right" size={15} color="white" />
              </TouchableOpacity>
            </View>

            {/* Get latest broadcast safely */}
            {(() => {

              const adminUser = users?.find(u => u.type === "admin");

              return (
                <>
                  <Text className="text-white text-[17px] mt-2 font-bold italic leading-7">
                    {chats?.[chats?.length - 1]?.title || "No announcements yet"}
                  </Text>

                  <Text className="text-white/80 text-xs font-bold mt-3 text-right">
                    — {adminUser?.name || "Admin"}
                  </Text>
                </>
              );
            })()}
          </LinearGradient>
        </TouchableOpacity>

        {/* STUDENT OF THE WEEK */}
        <FlatList
          horizontal
          data={highlights}
          showsHorizontalScrollIndicator={false}
          keyExtractor={(item, index) => item.type + index}
          contentContainerStyle={{ paddingRight: 20 }}
          renderItem={({ item }) => {

            const user = item.data
            const classe = getClass(user?.classes?.[0])

            return (
              <View className="bg-white rounded-2xl p-4 mt-4 shadow-sm w-[320px] mr-4">

                {/* HEADER */}
                <View className="flex-row items-center justify-between mb-3">

                  <View className="flex-row items-center gap-2">

                    <View className="bg-orange-200 rounded-lg p-2">
                      <FontAwesome5 name="trophy" size={18} color="orange" />
                    </View>

                    <View>

                      <Text className="text-sm font-semibold uppercase">
                        {item.type === "student_week" && "Student of the Week"}
                        {item.type === "champion" && "Champion Student"}
                        {item.type === "teacher_week" && "Teacher of the Week"}
                      </Text>

                      <Text className="text-xs text-slate-500">
                        {getCurrentWeekRange()}
                      </Text>

                    </View>
                  </View>

                  {classe && (
                    <Text className="text-xs text-orange-500 bg-orange-50 px-2 py-0.5 rounded-full">
                      Class {classe?.className}-{classe?.section?.toUpperCase()}
                    </Text>
                  )}

                </View>

                {/* BODY */}
                <View className="flex-row items-center gap-5">

                  {/* AVATAR */}
                  <View className="relative">

                    <View className="h-12 w-12 rounded-full bg-[#8D6E63] border border-orange-400 items-center justify-center">

                      <Text className="font-medium text-lg text-white">
                        {user?.name
                          ?.split(" ")
                          ?.map((c) => c[0]?.toUpperCase())}
                      </Text>

                    </View>

                    <View className="absolute -right-3 -bottom-2 bg-orange-500 border-2 border-white rounded-full">
                      <Ionicons name="star" size={18} color="white" />
                    </View>

                  </View>

                  {/* DETAILS */}
                  <View className="flex-1">

                    <Text className="font-semibold">
                      {user?.name}
                    </Text>

                    {item.type === "champion" && (
                      <Text className="text-xs text-slate-500 mt-1">
                        {item.extra?.gameName} • {item.extra?.marks} Marks
                      </Text>
                    )}

                    {item.type === "teacher_week" && (
                      <Text className="text-xs text-slate-500 mt-1">
                        Outstanding Teaching Performance
                      </Text>
                    )}

                    {item.type === "student_week" && (
                      <Text className="text-xs text-slate-500 mt-1">
                        Excellent behaviour & discipline
                      </Text>
                    )}

                  </View>

                </View>

              </View>
            )
          }}
        />

        {/* Gallery and newsLetter */}
        <TouchableOpacity onPress={()=> router.push("/(drawer)/gallery")} activeOpacity={0.8}>
          <View
            className="bg-white mx-4 my-2 p-4 rounded-xl flex-row items-center justify-between"
            style={{
              shadowColor: "#000",
              shadowOpacity: 0.1,
              shadowRadius: 6,
              elevation: 3,
            }}
          >
            {/* Left Section */}
            <View className="flex-row items-center gap-3">
              <Ionicons name="document-text-outline" size={28} color="#2563eb" />

              <View>
                <Text className="text-base font-semibold text-gray-800">
                  Newsletter
                </Text>

                <Text className="text-gray-500 text-sm">
                  {newsLetter?.news?.letter?.split("/")[
                    newsLetter?.news?.letter?.split("/")?.length - 1
                  ] || "View file"}
                </Text>
              </View>
            </View>

            {/* Right Arrow */}
            <Ionicons name="chevron-forward" size={22} color="#9ca3af" />
          </View>
        </TouchableOpacity>


        {userType === "principal" &&
          <View className="flex-1 bg-gray-100  pt-4">

            {/* STATS */}
            <View className="flex-row gap-3 mb-4">
              <View className="flex-1 bg-white rounded-2xl p-4 shadow">
                <View className="flex-row justify-between items-center">
                  <Text className="text-gray-500 text-xs">STUDENTS</Text>
                  <Ionicons name="people-outline" size={20} color="#2563eb" />
                </View>
                <Text className="text-2xl font-bold mt-1">{students?.length}</Text>

              </View>

              <View className="flex-1 bg-white rounded-2xl p-4 shadow">
                <View className="flex-row justify-between items-center">
                  <Text className="text-gray-500 text-xs">STAFF</Text>
                  <MaterialCommunityIcons name="briefcase-outline" size={20} color="#9333ea" />
                </View>
                <Text className="text-2xl font-bold mt-1">{users?.length - students?.length}</Text>

              </View>
            </View>

            {/* FINANCIAL HEALTH */}
            <LinearGradient
              colors={["#9233EA", "#4538CB"]}
              style={{ borderRadius: 20, padding: 20, marginBottom: 5 }}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 0 }}
            >


              <View className="flex-row items-center gap-2 mb-2">
                <Ionicons name="wallet-outline" size={20} color="white" />
                <Text className="text-white font-semibold">FINANCIAL HEALTH</Text>
              </View>

              <Text className="text-white text-3xl font-bold">₹{getTotalFee().totalFees}</Text>
              <Text className="text-purple-200 text-sm mb-3">Total fees</Text>

              <View className="h-2 bg-purple-400 rounded-full mb-2" >
                <View
                  className="h-2 bg-white rounded-full"
                  style={{
                    width: `${getTotalFee().totalFees > 0
                      ? (1 - getTotalFee().pendingFee / getTotalFee().totalFees) * 100
                      : 0
                      }%`,
                  }}
                />
              </View>

              <View className="flex-row justify-between">
                <Text className="text-purple-200 text-xs">
                  Collected
                </Text>
                <Text className="text-purple-200 text-xs">
                  Pending: ₹{getTotalFee().pendingFee}
                </Text>
              </View>

            </LinearGradient>

            {/* MANAGEMENT CONSOLE */}
            <Text className="font-semibold text-gray-700 mb-3">
              Management Console
            </Text>

            <View className="flex-row flex-wrap gap-3 mb-6">
              {[
                { label: "Staff", icon: "account-group-outline", color: "#9333ea", route: "/(drawer)/parentDirectory" },
                { label: "Students", icon: "school-outline", color: "#2563eb", route: "/(drawer)/(tabs)/Assignments/work/work" },
                { label: "Fees", icon: "credit-card-outline", color: "#16a34a", route: "/(drawer)/(tabs)/class" },
                { label: "Performance", icon: "file-document-outline", color: "#f97316", route: "/(drawer)/(tabs)/Assignments/work/work" },
                { label: "Calendar", icon: "calendar-outline", color: "#0d9488", route: "/(drawer)/timeTable" },
                { label: "Notify", icon: "bell-outline", color: "#db2777", route: "/(drawer)/notifications" },
                { label: "Classes", icon: "view-grid-outline", color: "#6366f1", route: "/(drawer)/(tabs)/Management/work/work" },
                { label: "Activity", icon: "pulse-outline", color: "#374151", route: "/(drawer)/activity" },
              ]?.map((item, index) => (
                <TouchableOpacity
                  key={index}
                  onPress={() => router.navigate(item.route)}
                  className="w-[30%] bg-white rounded-2xl p-4 shadow items-center"
                >
                  <MaterialCommunityIcons
                    name={item.icon as any}
                    size={26}
                    color={item.color}
                  />
                  <Text className="text-sm font-medium mt-2">
                    {item.label}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>

            {/* LIVE ACTIVITY */}
            <View className="bg-white rounded-3xl p-5 shadow-sm border border-gray-100 mb-10">

              {/* Header */}
              <View className="flex-row justify-between items-center mb-4">
                <View className="flex-row items-center gap-2">
                  <View className="bg-blue-100 p-2 rounded-xl">
                    <HomeIcon size={18} color="#2563eb" />
                  </View>
                  <View>
                    <Text className="text-base font-bold text-gray-800">
                      Live Activity
                    </Text>
                    <Text className="text-xs text-gray-500">
                      Recent system updates
                    </Text>
                  </View>
                </View>

                <View className="flex-row items-center gap-2 bg-green-50 px-3 py-1 rounded-full">
                  <View className="w-2 h-2 rounded-full bg-green-500" />
                  <Text className="text-xs text-green-600 font-medium">
                    Active
                  </Text>
                </View>
              </View>

              {/* Activity Timeline */}
              <View className="gap-4">
                {myself?.activity?.length > 0 ? (
                  myself.activity.map((acti, ind) => (
                    <View key={ind} className="flex-row gap-3">

                      {/* Timeline Line */}
                      <View className="items-center">
                        <View className="w-3 h-3 rounded-full bg-blue-500" />
                        {ind !== myself.activity.length - 1 && (
                          <View className="w-[1px] flex-1 bg-gray-200 mt-1" />
                        )}
                      </View>

                      {/* Content */}
                      <View className="flex-1 pb-3">
                        <Text className="text-sm font-semibold text-gray-800">
                          {acti?.title}
                        </Text>

                        {acti?.message && (
                          <Text className="text-xs text-gray-500 mt-1">
                            {acti.message}
                          </Text>
                        )}

                        <Text className="text-[11px] text-gray-400 mt-1">
                          {acti?.date
                            ? new Date(acti.date).toLocaleString()
                            : ""}
                        </Text>
                      </View>
                    </View>
                  ))
                ) : (
                  <Text className="text-sm text-gray-400 text-center py-6">
                    No recent activity
                  </Text>
                )}
              </View>

              {/* View All Button */}
              <TouchableOpacity onPress={() => router.push("/(drawer)/activity")} className="mt-4 bg-blue-600 py-3 rounded-xl items-center shadow-sm">
                <Text className="text-white font-semibold text-sm">
                  View All Logs
                </Text>
              </TouchableOpacity>
            </View>

          </View>
        }

        {/* STATS */}
        {(userType === "student" || userType === "parent") &&

          <View className="flex-row gap-3 mt-4">
            <StatCard title="Attendance" value={attendanceValue} color="green" icon={<Ionicons name="calendar" size={10} color={"green"} />} />
            <StatCard title={userType === "parent" ? "Result" : "Avg Grade"} value={userType === "parent" ? parentResult : `${averageMarks}%`} color="blue" icon={<FontAwesome5 name="file" size={10} color={"blue"} />} />
            <StatCard title={userType === "parent" ? "Due" : "Pending"} value={pendingFeeCount} color="orange" icon={<FontAwesome5 name="coins" size={10} color={"orange"} />} />
          </View>
        }



        {/* Today's Classes */}
        {userType === "student" &&
          <>
            <View className="flex-row justify-between items-center my-3">
              <Text className="text-base font-semibold">Today Classes</Text>
              <TouchableOpacity onPress={() => router.push("/(drawer)/(tabs)/class")}><Text className="text-blue-600 text-sm">View Full </Text></TouchableOpacity>
            </View>

            {todaysClasses?.length > 0 ? (
              todaysClasses?.map((item, index) => (
                <View
                  key={index}
                  className="bg-white rounded-xl p-4 mb-3 flex-row justify-between items-center border-l-4 border-blue-500"
                >
                  <View>
                    <Text className="font-semibold text-gray-800">
                      {item.subject}
                    </Text>
                    <View className="flex-row items-center mt-1">
                      <FontAwesome5 name="clock" size={14} color="#6B7280" />
                      <Text className="text-gray-500 text-xs ml-1">
                        {item.time}
                      </Text>

                    </View>
                  </View>

                  <View
                    className={`px-3 py-1 rounded-full ${item.status === "Next"
                      ? "bg-green-100"
                      : "bg-gray-200"
                      }`}
                  >
                    <Text
                      className={`text-xs font-medium ${item.status === "Next"
                        ? "text-green-600"
                        : "text-gray-600"
                        }`}
                    >
                      {item.status}
                    </Text>
                  </View>
                </View>
              ))
            ) : (
              <View className="bg-white rounded-xl p-4 mb-3 border border-dashed border-gray-300">
                <Text className="text-sm text-gray-500">No classes scheduled for today.</Text>
              </View>
            )}
          </>
        }

        {userType === "teacher" &&
          <>
            {/* Top Cards */}
            <View className="flex-row gap-3 my-4">

              {/* Assignments */}
              <TouchableOpacity onPress={() => router.push("/(drawer)/(tabs)/Assignment/work")} className="flex-1 bg-blue-500 rounded-2xl p-4 relative overflow-hidden">
                <Text className="text-white text-sm font-semibold">
                  Assignments
                </Text>
                <Text className="text-white text-xs mt-1">
                  Subject
                </Text>
                <View className="bg-white/20 self-start px-2 py-1 rounded mt-1">
                  <Text className="text-white text-xs">{courses?.find((c) => c.type === "Assignment")?.subject}</Text>
                </View>

                <View className="absolute right-4 bottom-4">
                  <Text className="text-white text-3xl font-bold">{courses?.filter((c) => (c.type === "Assignment" && c.status === "Pending"))?.length}</Text>
                  <Text className="text-white text-xs">Pending</Text>
                </View>
              </TouchableOpacity>

              {/* Exams */}
              <View className="flex-1 bg-orange-400 rounded-2xl p-4 relative overflow-hidden">
                <Text className="text-white text-sm font-semibold">
                  Exams
                </Text>
                <Text className="text-white text-xs mt-1">
                  Next
                </Text>
                <View className="bg-white/20 self-start px-2 py-1 rounded mt-1">
                  <Text className="text-white text-xs">{exams?.[0]?.title}</Text>
                </View>

                <View className="absolute right-4 bottom-4">
                  <Text className="text-white text-3xl font-bold">{exams?.length}</Text>
                  <Text className="text-white text-xs">Active</Text>
                </View>
              </View>
            </View>

            {/* Total Students */}
            <View className="bg-cyan-500 rounded-2xl p-4 flex-row items-center justify-between mb-6">
              <View className="flex-row items-center gap-3">
                <View className="bg-white/20 p-3 rounded-full">
                  <FontAwesome5 name="user-friends" color="white" size={20} />
                </View>
                <View>
                  <Text className="text-white font-semibold">
                    Total Students
                  </Text>
                  <Text className="text-white text-xs">
                    Enrolled in Class {teacherClass?.className}-{teacherClass?.section?.toUpperCase()}
                  </Text>
                </View>
              </View>

              <View className="bg-white/20 px-4 py-2 rounded-full">
                <Text className="text-white font-bold text-lg">{teacherClass?.student?.length}</Text>
              </View>
            </View>

            {/* Feature Grid */}
            <View className="flex-row flex-wrap justify-start gap-2">

              <FeatureCard
                icon={<Ionicons name="person" size={20} color="#EC4899" />}
                label="Profile"
                onPress={() => router.navigate("/(drawer)/(tabs)/profile")}
              />

              <FeatureCard
                icon={<Ionicons name="checkmark-done-circle" size={20} color="#3B82F6" />}
                label="Attendance"
                onPress={() => router.navigate("/(drawer)/(tabs)/class")}
              />

              <FeatureCard
                icon={<Ionicons name="document-text" size={20} color="#8B5CF6" />}
                label="Assignment"
                onPress={() => router.navigate("/(drawer)/(tabs)/Assignments/work/work")}
              />

              <FeatureCard
                icon={<Ionicons name="book" size={20} color="#06B6D4" />}
                label="Homework"
                onPress={() => router.navigate("/(drawer)/(tabs)/Materials/work/work")}
              />

              <FeatureCard
                icon={<Ionicons name="clipboard" size={20} color="#F97316" />}
                label="Exams"
                onPress={() => router.navigate("/(drawer)/(tabs)/Exams/work/work")}
              />

              <FeatureCard
                icon={<Ionicons name="library" size={20} color="#FACC15" />}
                label="Study Material"
                onPress={() => router.navigate("/(drawer)/(tabs)/Materials/work/work")}
              />

              <FeatureCard
                icon={<Ionicons name="calendar" size={20} color="#6366F1" />}
                label="Timetable"
                onPress={() => router.navigate("/(drawer)/timeTable")}
              />

              <FeatureCard
                icon={<Ionicons name="people" size={20} color="#14B8A6" />}
                label="Students"
                onPress={() => router.navigate("/(drawer)/studentList")}
              />

              <FeatureCard
                icon={<Ionicons name="bar-chart" size={20} color="#EF4444" />}
                label="Grades"
                onPress={() => router.navigate("/(drawer)/gradeingScreen")}
              />

              <FeatureCard
                icon={<Ionicons name="chatbubbles" size={20} color="#10B981" />}
                label="Message"
                onPress={() => router.navigate("/(drawer)/communication")}
              />

              <FeatureCard
                icon={<Ionicons name="time" size={20} color="#F43F5E" />}
                label="Schedule"
                onPress={() => router.navigate("/(drawer)/timeTable")}
              />

            </View>

            <View className="h-10" />
          </>
        }

        {userType === "parent" &&

          <View className=" mt-4">
            {/* Header */}
            <View className="flex-row items-center mb-3">
              <Ionicons name="alert-circle" size={18} color="#ef4444" />
              <Text className="ml-2 font-bold text-gray-900">
                Action Required
              </Text>
            </View>

            {/* School Fees Pending */}
            {pendingFeeCount > 0 &&

              feeHistory?.map((fee) => (
                fee.status?.toLowerCase() === "pending" &&
                <View
                  key={fee.id}
                  className="bg-white rounded-xl p-4 mb-3 shadow-sm"
                >
                  <View className="flex-row justify-between items-center">
                    <View className="flex-row items-center gap-3">
                      <View
                        className={`h-10 w-10 rounded-full items-center justify-center ${fee.status === "PAID" ? "bg-gray-200" : "bg-red-100"
                          }`}
                      >
                        <Ionicons
                          name="card-outline"
                          size={18}
                          color={fee.status === "PAID" ? "#6B7280" : "#EF4444"}
                        />
                      </View>

                      <View>
                        <Text className="font-semibold text-gray-900">
                          {fee.title}
                        </Text>
                        <Text className="text-sm text-gray-500">
                          Due: {fee.dueDate}
                        </Text>
                      </View>
                    </View>

                    <View className="items-end">
                      <Text className="font-bold text-gray-900">
                        ₹{fee.amount}
                      </Text>
                      <TouchableOpacity className="bg-red-50 px-4 py-2 rounded-lg">
                        <Text className="text-red-600 font-semibold text-sm">
                          Pay Now

                        </Text>
                      </TouchableOpacity>
                    </View>
                  </View>
                </View>
              ))}

          </View>

        }

        {/* Upcoming Events */}
        {userType !== "principal" &&
          <View className="bg-white rounded-xl p-4 my-4">

            <View className="flex flex-row justify-start mb-3 items-center gap-2">
              <Ionicons name="calendar" size={20} color={"grey"} />
              <Text className="text-base font-semibold">
                Upcoming Events
              </Text>
            </View>

            <ScrollView className="w-full h-[200px] flex flex-col">
              {events?.map((item, index) => (
                <View
                  key={index}
                  className="bg-white rounded-xl py-4 mb-3 flex-row"
                >
                  <View className="w-12 items-center justify-center bg-gray-100 rounded-lg mr-3">
                    <Text className="text-xs text-gray-500">
                      {item.date.split(" ")[0]}
                    </Text>
                    <Text className="font-semibold">
                      {item.date.split(" ")[1]}
                    </Text>
                  </View>

                  <View className="flex-1">
                    <View className="flex-row justify-between items-center">
                      <Text className="font-semibold text-gray-800">
                        {item.title}
                      </Text>
                      <Text
                        className={`text-xs px-2 py-0.5 rounded ${item.color}`}
                      >
                        {item.tag}
                      </Text>
                    </View>
                    <Text className="text-gray-500 text-xs mt-1">
                      {item.desc}
                    </Text>
                    <View className="flex flex-row gap-2 justify-start items-center">
                      <FontAwesome5 name="clock" size={10} color={"grey"} />
                      <Text className="text-gray-400 text-xs mt-1">
                        {item.fullDate || item.date}
                      </Text>
                    </View>
                  </View>
                </View>
              ))}
            </ScrollView>




            <TouchableOpacity onPress={() => router.push("/(drawer)/eventsCalender")} className="items-center my-2">
              <Text className="text-blue-600 text-sm font-medium">
                View Full Calendar
              </Text>
            </TouchableOpacity>
          </View>}

        {userType === "parent" &&

          <View className="flex-1 bg-gray-100 px-4 pt-4">
            {/* Academic Overview */}
            <Text className="text-lg font-bold text-gray-900 mb-3">
              Academic Overview
            </Text>

            <View className="bg-gray-100  rounded-3xl">



              <View className="flex-row flex-wrap justify-between">
                {[
                  {
                    id: 1,
                    route: "/(drawer)/(tabs)/AssignmentsParent/work/work",
                    bg: "bg-blue-100",
                    iconColor: "#2563EB",
                    icon: "time-outline",
                    title: "Homework",
                  },
                  {
                    id: 2,
                    route: "/(drawer)/(tabs)/result",
                    bg: "bg-purple-100",
                    iconColor: "#7C3AED",
                    icon: "trending-up-outline",
                    title: "Results",
                  },
                  {
                    id: 3,
                    route: "/(drawer)/timeTable",
                    bg: "bg-orange-100",
                    iconColor: "#EA580C",
                    icon: "calendar-outline",
                    title: "Timetable",
                  },
                  {
                    id: 4,
                    route: "/(drawer)/(tabs)/Assignments/work/work",
                    bg: "bg-red-100",
                    iconColor: "#DC2626",
                    icon: "alert-circle-outline",
                    title: "Complaints",
                  },
                ].map((item) => (
                  <TouchableOpacity
                    key={item.id}
                    activeOpacity={0.85}
                    onPress={() => router.navigate(item.route)}
                    className="w-[48%] bg-white rounded-2xl p-6 mb-4 items-center shadow-md"
                  >
                    {/* Icon Circle */}
                    <View
                      className={`h-14 w-14 rounded-full ${item.bg} items-center justify-center mb-4`}
                    >
                      <Ionicons
                        name={item.icon}
                        size={26}
                        color={item.iconColor}
                      />
                    </View>

                    {/* Title */}
                    <Text className="font-semibold text-gray-700 text-base">
                      {item.title}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>
            </View>

            {/* Fee History */}
            <View className="flex-row justify-between items-center mt-2 mb-3">
              <Text className="text-lg font-bold text-gray-900">Fee History</Text>
              <TouchableOpacity onPress={() => router.push("/(drawer)/(tabs)/class")}>
                <Text className="text-blue-600 font-semibold">View All</Text>
              </TouchableOpacity>
            </View>

            {feeHistory?.map((fee) => (
              <View
                key={fee.id}
                className="bg-white rounded-xl p-4 mb-3 shadow-sm"
              >
                <View className="flex-row justify-between items-center">
                  <View className="flex-row items-center gap-3">
                    <View
                      className={`h-10 w-10 rounded-full items-center justify-center ${fee.status === "PAID" ? "bg-gray-200" : "bg-red-100"
                        }`}
                    >
                      <Ionicons
                        name="card-outline"
                        size={18}
                        color={fee.status === "PAID" ? "#6B7280" : "#EF4444"}
                      />
                    </View>

                    <View>
                      <Text className="font-semibold text-gray-900">
                        {fee.title}
                      </Text>
                      <Text className="text-sm text-gray-500">
                        Due: {fee.dueDate}
                      </Text>
                    </View>
                  </View>

                  <View className="items-end">
                    <Text className="font-bold text-gray-900">
                      ₹{fee.amount}
                    </Text>
                    <Text
                      className={`text-xs font-bold ${fee.status === "PAID"
                        ? "text-green-600"
                        : "text-red-600"
                        }`}
                    >
                      {fee.status}
                    </Text>
                  </View>
                </View>
              </View>
            ))}
          </View>

        }

        {/* Action Cards */}
        {userType === "student" && <View className="flex-row gap-3 mt-4">
          {/* Pending Homework */}
          <TouchableOpacity onPress={() => router.push("/(drawer)/(tabs)/Material/work")} className="flex-1 bg-blue-500 rounded-2xl p-4 relative overflow-hidden">
            <View className="bg-white/20 w-9 h-9 rounded-lg items-center justify-center mb-3">
              <Ionicons name="book" size={20} color="white" />
            </View>

            <Text className="text-white font-semibold text-sm">
              Check
            </Text>
            <Text className="text-white font-bold text-base leading-tight">
              Material
            </Text>

            {/* Decorative Icon */}
            <View className="absolute right-0 bottom-0">

              <Ionicons
                name="book"
                size={80}
                color="rgba(255,255,255,0.15)"

              />
            </View>
          </TouchableOpacity>

          {/* Check Results */}
          <TouchableOpacity onPress={() => router.push("/(drawer)/(tabs)/result")} className="flex-1 bg-purple-500 rounded-2xl p-4 relative overflow-hidden">
            <View className="bg-white/20 w-9 h-9 rounded-lg items-center justify-center mb-3">
              <FontAwesome5 name="file-alt" size={20} color="white" />
            </View>

            <Text className="text-white font-semibold text-sm">
              Check
            </Text>
            <Text className="text-white font-bold text-base leading-tight">
              Results
            </Text>

            {/* Decorative Icon */}
            <View className="absolute right-0 bottom-0">

              <FontAwesome5
                name="file-alt"
                size={80}
                color="rgba(255,255,255,0.15)"

              />
            </View>
          </TouchableOpacity>
        </View>}

        {/* Notice Board */}
        {userType === "student" && <View className="mt-6 mb-6">
          <Text className="text-base font-semibold mb-3">
            Notice Board
          </Text>

          <View className="bg-white rounded-2xl divide-y divide-gray-100">
            {/* Notice 1 */}
            <View className="flex-row items-center p-4">
              <View className="bg-blue-100 w-10 h-10 rounded-full items-center justify-center mr-3">
                <HomeIcon size={18} color="#2563EB" />
              </View>

              <View>
                <Text className="font-medium text-gray-800">
                  Science Fair Registration
                </Text>
                <Text className="text-xs text-gray-500 mt-0.5">
                  Today, 9:00 AM
                </Text>
              </View>
            </View>

            {/* Notice 2 */}
            <View className="flex-row items-center p-4">
              <View className="bg-red-100 w-10 h-10 rounded-full items-center justify-center mr-3">
                <HomeIcon size={18} color="#DC2626" />
              </View>

              <View>
                <Text className="font-medium text-gray-800">
                  Math Exam Rescheduled
                </Text>
                <Text className="text-xs text-gray-500 mt-0.5">
                  Yesterday
                </Text>
              </View>
            </View>
          </View>
        </View>}



      </ScrollView>
    );
  }
}

function FeatureCard({
  icon,
  label,
  onPress,
}) {
  return (
    <TouchableOpacity onPress={onPress} className="bg-white w-[31%] mb-4 rounded-2xl p-4 items-center shadow-sm">
      <View className="bg-gray-100 p-3 rounded-full mb-2">
        {icon}
      </View>
      <Text className="text-xs font-medium text-gray-700">
        {label}
      </Text>
    </TouchableOpacity>
  );
}
