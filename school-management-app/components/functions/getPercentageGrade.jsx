export const getPercentGrade = (grade = [], material = []) => {

    console.log("ekfbdkfbn",grade, material)
  if (!grade.length || !material.length) return 0;

  let totalMarks = 0;
  let obtainMarks = 0;

  grade.forEach((grad) => {
    const total = material.find((mat) => mat.id == grad.typeId);
 
    if (total) {
      totalMarks += Number(total.marks? total.marks : total.points) || 0;
      obtainMarks += Number(grad.marks) || 0;
    }
  });

  if (totalMarks === 0) return 0;

  return ((obtainMarks / totalMarks) * 100).toFixed(2);
};