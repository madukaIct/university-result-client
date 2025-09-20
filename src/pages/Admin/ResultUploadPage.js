import React, { useState } from "react";
import {
  Box,
  Typography,
  Button,
  Table,
  TableHead,
  TableRow,
  TableCell,
  TableBody,
  IconButton,
} from "@mui/material";
import { Edit, Delete, Visibility, Download } from "@mui/icons-material";
import Papa from "papaparse";
import TranscriptModal from "./TranscriptModal";
import jsPDF from "jspdf";
import "jspdf-autotable";
import { addTranscriptHeader, addTranscriptFooter } from "../../utils/pdfHeader";

export default function ResultUploadPage() {
  const [file, setFile] = useState(null);
  const [students, setStudents] = useState([]);
  const [selectedStudent, setSelectedStudent] = useState(null);
  const [openTranscript, setOpenTranscript] = useState(false);

  // Convert score → grade + grade point
  const getGrade = (score) => {
    if (score >= 70) return { grade: "A", gp: 5 };
    if (score >= 60) return { grade: "B", gp: 4 };
    if (score >= 50) return { grade: "C", gp: 3 };
    if (score >= 45) return { grade: "D", gp: 2 };
    if (score >= 40) return { grade: "E", gp: 1 };
    return { grade: "F", gp: 0 };
  };

  // CSV Upload
  const handleFileUpload = (e) => {
    const uploadedFile = e.target.files[0];
    setFile(uploadedFile);

    Papa.parse(uploadedFile, {
      header: true,
      skipEmptyLines: true,
      complete: (results) => {
        const courseCodes = Object.keys(results.data[0]).filter(
          (col) => col !== "mat_no"
        );

        const parsed = results.data.map((row, index) => {
          let totalUnits = 0;
          let totalPoints = 0;

          const courseResults = courseCodes.map((code) => {
            const score = Number(row[code]) || 0;
            const gradeData = getGrade(score);
            const unit = 3;
            totalUnits += unit;
            totalPoints += gradeData.gp * unit;

            return {
              code,
              title: code,
              unit,
              score,
              grade: gradeData.grade,
              gp: gradeData.gp,
            };
          });

          const gpa = totalUnits > 0 ? (totalPoints / totalUnits).toFixed(2) : 0;

          return {
            matNo: row.mat_no,
            name: `Student ${index + 1}`,
            faculty: "School of Science",
            department: "Biochemistry",
            level: "100",
            session: "2023/2024",
            results: courseResults,
            totalUnits,
            gpa,
            cgpa: gpa,
            comment: gpa < 2 ? "Probation" : "Good Standing",
          };
        });

        setStudents(parsed);
      },
    });
  };

  // View Transcript
  const handleView = (student) => {
    setSelectedStudent(student);
    setOpenTranscript(true);
  };

  // Bulk Download All Transcripts
  const handleDownloadAll = () => {
    const doc = new jsPDF();

    students.forEach((student, idx) => {
      if (idx !== 0) doc.addPage();

      addTranscriptHeader(doc);

      doc.setFontSize(11);
      doc.text(`Name: ${student.name}`, 14, 105);
      doc.text(`Matric No: ${student.matNo}`, 14, 112);
      doc.text(`Faculty: ${student.faculty}`, 14, 119);
      doc.text(`Department: ${student.department}`, 14, 126);
      doc.text(`Level: ${student.level}`, 14, 133);
      doc.text(`Session: ${student.session}`, 14, 140);

      const tableColumn = ["S/N", "CODE", "COURSE TITLE", "UNIT", "SCORE", "GRADE", "GP"];
      const tableRows = [];

      student.results.forEach((r, index) => {
        tableRows.push([index + 1, r.code, r.title, r.unit, r.score, r.grade, r.gp]);
      });

      doc.autoTable({
        startY: 150,
        head: [tableColumn],
        body: tableRows,
      });

      const finalY = doc.lastAutoTable.finalY + 10;
      doc.text(`Total Units: ${student.totalUnits}`, 14, finalY);
      doc.text(`GPA: ${student.gpa}`, 14, finalY + 7);
      doc.text(`CGPA: ${student.cgpa}`, 14, finalY + 14);
      doc.text(`Comment: ${student.comment}`, 14, finalY + 21);

      addTranscriptFooter(doc); // ✅ footer on every page
    });

    doc.save("all_transcripts.pdf");
  };

  return (
    <Box p={3}>
      <Typography variant="h5" sx={{ fontWeight: "bold", color: "#2C2C78" }}>
        Upload Result Sheet
      </Typography>

      {/* Upload Section */}
      <Box sx={{ mt: 2 }}>
        <Button variant="outlined" component="label">
          Choose File (CSV)
          <input type="file" hidden accept=".csv" onChange={handleFileUpload} />
        </Button>
        {file && <Typography variant="body2">Selected: {file.name}</Typography>}
      </Box>

      {/* Bulk Download */}
      {students.length > 0 && (
        <Box mt={2}>
          <Button
            variant="contained"
            sx={{ bgcolor: "#2C2C78" }}
            startIcon={<Download />}
            onClick={handleDownloadAll}
          >
            Download All Transcripts
          </Button>
        </Box>
      )}

      {/* Results Table */}
      <Box mt={4}>
        <Typography variant="h6" sx={{ fontWeight: "bold", mb: 2 }}>
          Uploaded Results
        </Typography>
        <Table>
          <TableHead>
            <TableRow>
              <TableCell sx={{ fontWeight: "bold" }}>MAT_NO</TableCell>
              <TableCell>GPA</TableCell>
              <TableCell>CGPA</TableCell>
              <TableCell>Action</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {students.map((student, index) => (
              <TableRow key={index}>
                <TableCell>{student.matNo}</TableCell>
                <TableCell>{student.gpa}</TableCell>
                <TableCell>{student.cgpa}</TableCell>
                <TableCell>
                  <IconButton color="primary" onClick={() => handleView(student)}>
                    <Visibility />
                  </IconButton>
                  <IconButton color="success">
                    <Edit />
                  </IconButton>
                  <IconButton color="error">
                    <Delete />
                  </IconButton>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </Box>

      {/* Transcript Modal */}
      <TranscriptModal
        open={openTranscript}
        handleClose={() => setOpenTranscript(false)}
        student={selectedStudent}
      />
    </Box>
  );
}
