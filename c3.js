// ============================================================
// C3: Student Grade Management System — Report Generator
// ============================================================
//
// APPROACH:
// - getAverage: loop through scores, coerce strings with Number(), skip
//   nulls. If no valid scores remain, return 0 to avoid dividing by zero.
// - getGrade: simple if/else chain mapping average ranges to letter grades.
// - generateReport: uses .map() (which returns a NEW array, doesn't mutate
//   the source) to build report objects -- 'students' is never touched.
// - getSummary: derives totals/pass-fail counts and finds the top student
//   by comparing averages.
// - No 'var' anywhere. getAverage/getGrade are pure (no side effects).

const students = [
  { name: 'Asad', scores: [85, 90, 78, 92], present: true },
  { name: 'Sara', scores: [70, 65, '80', 75], present: true },
  { name: 'Ali', scores: [55, 60, 50, null], present: false },
  { name: 'Fatima', scores: [95, 98, 100, 92], present: true },
  { name: 'Umar', scores: [], present: true },
];

// ---------- 1. getAverage(scores) ----------
function getAverage(scores) {
  let sum = 0;
  let count = 0;

  for (const score of scores) {
    if (score === null) {
      continue; // skip nulls entirely
    }
    // Coerce strings (and numbers) using Number() per the constraints
    const num = Number(score);
    if (!isNaN(num)) {
      sum += num;
      count += 1;
    }
  }

  if (count === 0) {
    return 0; // no valid scores at all
  }

  return Number((sum / count).toFixed(1));
}

// ---------- 2. getGrade(average) ----------
function getGrade(average) {
  if (average >= 90) return 'A+';
  if (average >= 80) return 'A';
  if (average >= 70) return 'B';
  if (average >= 60) return 'C';
  if (average >= 50) return 'D';
  return 'F';
}

// ---------- 3. generateReport(students) ----------
function generateReport(studentsList) {
  // .map() returns a brand-new array -- the original 'studentsList' (and
  // its objects) are never modified.
  return studentsList.map((student) => {
    const average = getAverage(student.scores);
    const grade = getGrade(average);
    const status = student.present ? 'present' : 'absent';
    const passed = average >= 60 && student.present === true;

    return {
      name: student.name,
      average,
      grade,
      status,
      passed,
    };
  });
}

// ---------- 4. getSummary(report) ----------
function getSummary(report) {
  const total = report.length;
  const passed = report.filter((r) => r.passed === true).length;
  const failed = total - passed;

  // Find top student by highest average
  let topStudent = report[0].name;
  let highestAverage = report[0].average;
  for (const r of report) {
    if (r.average > highestAverage) {
      highestAverage = r.average;
      topStudent = r.name;
    }
  }

  // classAverage = average of all student averages
  const sumOfAverages = report.reduce((acc, r) => acc + r.average, 0);
  const classAverage = Number((sumOfAverages / total).toFixed(1));

  return { total, passed, failed, topStudent, classAverage };
}

// ---------- RUN IT ALL ----------

const report = generateReport(students);

console.log("===== Report =====");
report.forEach((r) => {
  console.log(`${r.name}: avg=${r.average}, grade='${r.grade}', status='${r.status}', passed=${r.passed}`);
});

console.log("\n===== Summary =====");
console.log(getSummary(report));

// ---------- PROOF: 'students' is unchanged after generateReport ----------
console.log("\n===== Proof: original 'students' array is unchanged =====");
console.log(JSON.stringify(students, null, 2));
// Each student object still has its original 'scores' and 'present' values,
// and no 'average'/'grade'/'status'/'passed' properties were added to them --
// because generateReport built entirely NEW objects via .map().
