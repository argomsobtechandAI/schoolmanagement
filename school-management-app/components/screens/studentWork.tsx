import { View, Text, TouchableOpacity } from 'react-native'
import React, { useEffect, useMemo, useState } from 'react'
import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import HomeIcon from '../icons/HomeIcon';
import { useDispatch, useSelector } from 'react-redux';
import { getClassesRedux, getCoursesRedux, getExamsRedux, getUserRedux } from '@/redux/getData';


export default function StudentWork({ activeTab }) {

    const [selectedSubject, setSelectedSubject] = useState(null)
    const [selectedChapter, setSelectedChapter] = useState(null)
    const { classes, exams, users, courses, teacherClass } = useSelector((state) => state.getData)

    const dispatch = useDispatch()

    const router = useRouter()


    useEffect(() => {
        if (!classes) {
            dispatch(getClassesRedux())
        }
        if (!exams) {
            dispatch(getExamsRedux())
        }
        if (!users) {
            dispatch(getUserRedux())
        }
        if (!courses) {
            dispatch(getCoursesRedux())
        }
    }, [dispatch])

    const workItems = useMemo(() => {
        if (activeTab === "Exams")
            return exams


        if (activeTab === "Materials")
            return courses?.filter(c => c.type === "Material") || []

        if (activeTab === "Assignments")
            return courses?.filter(c => c.type === "Assignment") || []

    }, [activeTab, exams, courses])


    // ================= SUBJECTS =================
    const subjects = useMemo(() => {
        if (!workItems) return []

        const grouped = workItems.reduce((acc, item) => {
            const subject = item.subject || "Unknown"

            if (!acc[subject]) acc[subject] = []
            acc[subject].push(item)

            return acc
        }, {})

        return Object.keys(grouped).map(subject => ({
            name: subject,
            count: `${grouped[subject].length} ${activeTab.toLowerCase()}`
        }))
    }, [workItems, activeTab])


    // ================= CHAPTERS =================
    const chapters = useMemo(() => {
        if (!selectedSubject) return []

        const filtered = workItems.filter(
            item => item.subject === selectedSubject
        )

        const grouped = filtered.reduce((acc, item) => {
            const chapter = item.chapter || "General"

            if (!acc[chapter]) acc[chapter] = []
            acc[chapter].push(item)

            return acc
        }, {})

        return Object.keys(grouped).map((chapterName, index) => ({
            number: index + 1,
            name: chapterName,
            count: grouped[chapterName].length,
            items: grouped[chapterName]
        }))
    }, [workItems, selectedSubject])


    // ================= ITEMS INSIDE CHAPTER =================
    const chapterItems = useMemo(() => {
        if (!selectedChapter) return []

        return workItems.filter(
            item =>
                item.subject === selectedSubject &&
                item.chapter === selectedChapter.name
        )
    }, [workItems, selectedSubject, selectedChapter])

    useEffect(() => {
        if (activeTab) {
            setSelectedChapter(null)
            setSelectedSubject(null)
        }
    }, [activeTab])

    return (
        <>
            {selectedSubject ?
                // chapters
                !selectedChapter &&
                <View className="flex-1 bg-gray-100 px-4 pt-4">

                    {/* Back to Subjects */}
                    <TouchableOpacity onPress={() => setSelectedSubject(null)} className="flex-row items-center mb-4">
                        <Ionicons name='chevron-back' size={18} color="#2563eb" />
                        <Text className="text-blue-600 font-medium ml-1">
                            Back to Subjects
                        </Text>
                    </TouchableOpacity>

                    {/* Subject Title */}
                    <Text className="text-xl font-bold text-gray-900">
                        {selectedSubject}
                    </Text>

                    <Text className="text-sm text-gray-500 mt-1 mb-4">
                        Select a chapter
                    </Text>

                    {/* Chapter Card */}

                    <View className="flex flex-col gap-4">
                        {chapters?.map((item, index) => (
                            <TouchableOpacity onPress={() => setSelectedChapter(item)} key={index} className="bg-white rounded-xl px-4 py-4 flex-row items-center justify-between shadow-sm">

                                {/* Left */}
                                <View className="flex-row items-center gap-3">
                                    <View className="bg-yellow-100 p-2 rounded-lg">
                                        <Ionicons name="folder-outline" size={22} color="#f59e0b" />
                                    </View>

                                    <Text className="font-medium text-gray-900">
                                        Chapter {item.number}: {item?.name}
                                    </Text>
                                </View>

                                {/* Right */}
                                <View className="flex-row items-center gap-2">
                                    <View className="bg-gray-100 px-2 py-0.5 rounded-full">
                                        <Text className="text-xs text-gray-600">{item?.count}</Text>
                                    </View>
                                    <Ionicons name="chevron-forward" size={18} color="#9ca3af" />
                                </View>

                            </TouchableOpacity>
                        ))}
                    </View>

                </View>
                :
                // subjects
                <View>

                    <Text className="mt-6 mb-3 text-xs font-semibold text-gray-500 tracking-wide">
                        SELECT SUBJECT
                    </Text>

                    {/* Subject Cards */}
                    <View className="flex-row flex-wrap justify-between">

                        {subjects?.map((item, index) => (
                            <TouchableOpacity
                                key={index}
                                onPress={() => {
                                    setSelectedSubject(item?.name)

                                }}
                                className="bg-white w-[48%] rounded-2xl p-4 mb-4"
                            >
                                <View className="bg-blue-100 w-10 h-10 rounded-lg items-center justify-center mb-3">
                                    <Ionicons name="book-outline" size={20} color="#2563EB" />
                                </View>

                                <Text className="font-semibold text-gray-900">
                                    {item.name}
                                </Text>
                                <Text className="text-xs text-gray-500 mt-1">
                                    {item.count}
                                </Text>
                            </TouchableOpacity>
                        ))}
                    </View>
                </View>
            }

            {selectedChapter &&
                <View className="flex-1 bg-gray-100 px-4 pt-4">

                    {/* Back to Subjects */}
                    <TouchableOpacity onPress={() => setSelectedChapter(null)} className="flex-row items-center mb-4">
                        <Ionicons name="chevron-back" size={18} color="#2563eb" />
                        <Text className="text-blue-600 font-medium ml-1">
                            Back to Chapters
                        </Text>
                    </TouchableOpacity>

                    {/* Subject Title */}
                    <Text className="text-xl font-bold text-gray-900">
                        Chapter {selectedChapter?.number}: {" "} {selectedChapter?.name}
                    </Text>

                    <Text className="text-sm text-gray-500 mt-1 mb-4">
                        {selectedSubject}
                    </Text>

                    {/* Chapter Card */}

                    {chapterItems?.map((item, index) => (
                        <TouchableOpacity
                            key={item.id || index}
                            onPress={() =>
                                router.navigate(`/(drawer)/(tabs)/work/${item.id}/workDetail`)
                            }
                            className="bg-white border border-blue-400 rounded-xl px-4 py-4 mt-4"
                        >
                            <View className="flex-row justify-between items-center mb-1">
                                <Text className="font-semibold text-gray-900">
                                    {item.title}
                                </Text>

                                {activeTab === "Assignments" && (
                                    <View className="bg-orange-100 px-2 py-0.5 rounded-full">
                                        <Text className="text-orange-600 text-xs font-semibold">
                                            {item.status || "PENDING"}
                                        </Text>
                                    </View>
                                )}
                            </View>

                            <Text className="text-sm text-gray-500 mb-2">
                                {item.subject}
                            </Text>

                            <View className="flex-row justify-between items-center">
                                <View className="flex-row items-center gap-1">
                                    <Ionicons name="time-outline" size={14} color="#6b7280" />
                                    <Text className="text-xs text-gray-600">
                                        {activeTab === "Exams"
                                            ? `Exam: ${item.date ? new Date(item.date).toLocaleDateString() : "N/A"}`
                                            : `Due: ${item.dueDate ? new Date(item.dueDate).toLocaleDateString() : "N/A"}`
                                        }
                                    </Text>
                                </View>

                                {(item.marks || item.points) && (
                                    <Text className="text-xs text-gray-500">
                                        {item.marks || item.points} pts
                                    </Text>
                                )}
                            </View>
                        </TouchableOpacity>
                    ))
                }


                </View>
            }
        </>
    )
}