export const getAttendancePercentage = (attendance = []) => {
  if (!attendance.length) return 0;

  const totalDays = attendance.length;

  const presentDays = attendance.filter(
    (item) => item.status?.toLowerCase() === "present"
  ).length;

  return ((presentDays / totalDays) * 100).toFixed(2);
};