import React, { useState } from "react";
import {
  Box,
  Typography,
  Button,
  TextField,
  Table,
  TableHead,
  TableRow,
  TableCell,
  TableBody,
  IconButton,
  TableContainer,
  Paper,
  TablePagination,
  Tooltip,
} from "@mui/material";
import { Edit, Delete, Visibility } from "@mui/icons-material";
import { useNavigate } from "react-router-dom";

export default function ResultManagement() {
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(5);
  const navigate = useNavigate();

  const departments = [
    { id: 1, department: "Ijmb Department", faculty: "Ijmb Faculty" },
    { id: 2, department: "Radiography", faculty: "School Of Health Sciences" },
    { id: 3, department: "Public Health", faculty: "School Of Health Sciences" },
    { id: 4, department: "Anatomy", faculty: "School Of Health Sciences" },
    { id: 5, department: "Biochemistry", faculty: "School Of Health Sciences" },
    { id: 6, department: "Medicine & Surgery", faculty: "School Of Health Sciences" },
    { id: 7, department: "Physiology", faculty: "School Of Health Sciences" },
    { id: 8, department: "Cyber Security", faculty: "School Of Computing" },
    { id: 9, department: "Mathematics", faculty: "School Of Computing" },
    { id: 10, department: "Software Engineering", faculty: "School Of Computing" },
  ];

  const filteredDepartments = departments.filter(
    (item) =>
      item.department.toLowerCase().includes(search.toLowerCase()) ||
      item.faculty.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <Box p={3}>
      {/* Header */}
      <Typography variant="h5" gutterBottom sx={{ fontWeight: "bold", color: "#2C2C78" }}>
        Result Management
      </Typography>

      {/* Quick Navigation Buttons */}
      <Box sx={{ display: "flex", gap: 2, mb: 3 }}>
        <Button
          variant="contained"
          sx={{ bgcolor: "#2C2C78" }}
          onClick={() => navigate("/results")}
        >
          Results
        </Button>
        <Button variant="outlined" onClick={() => navigate("/admin/probation")}>
          Probation List
        </Button>
        <Button variant="outlined" onClick={() => navigate("/admin/settings")}>
          Settings
        </Button>
        <Button variant="outlined" onClick={() => navigate("/admin/departments")}>
          Departments
        </Button>
      </Box>

      {/* Search */}
      <TextField
        label="Search by Department or Faculty"
        variant="outlined"
        size="small"
        fullWidth
        sx={{ mb: 2 }}
        value={search}
        onChange={(e) => setSearch(e.target.value)}
      />

      {/* Departments & Faculties Table with Pagination */}
      <Paper>
        <TableContainer>
          <Table>
            <TableHead>
              <TableRow>
                <TableCell sx={{ fontWeight: "bold" }}>Departments</TableCell>
                <TableCell sx={{ fontWeight: "bold" }}>Faculties</TableCell>
                <TableCell sx={{ fontWeight: "bold" }}>Actions</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {filteredDepartments
                .slice(page * rowsPerPage, page * rowsPerPage + rowsPerPage)
                .map((item) => (
                  <TableRow key={item.id}>
                    <TableCell>{item.department}</TableCell>
                    <TableCell>{item.faculty}</TableCell>
                    <TableCell>
                      <Tooltip title="View">
                        <IconButton
                          color="secondary"
                          onClick={() => navigate(`/admin/results/${item.id}`)}
                        >
                          <Visibility />
                        </IconButton>
                      </Tooltip>
                      <Tooltip title="Edit">
                        <IconButton color="primary">
                          <Edit />
                        </IconButton>
                      </Tooltip>
                      <Tooltip title="Delete">
                        <IconButton color="error">
                          <Delete />
                        </IconButton>
                      </Tooltip>
                    </TableCell>
                  </TableRow>
                ))}
            </TableBody>
          </Table>
        </TableContainer>
        <TablePagination
          component="div"
          count={filteredDepartments.length}
          page={page}
          onPageChange={(e, newPage) => setPage(newPage)}
          rowsPerPage={rowsPerPage}
          onRowsPerPageChange={(e) => {
            setRowsPerPage(parseInt(e.target.value, 10));
            setPage(0);
          }}
          rowsPerPageOptions={[5, 10, 25]}
        />
      </Paper>
    </Box>
  );
}
