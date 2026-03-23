"use client";

import {
  PieChart,
  Pie,
  Tooltip,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  ResponsiveContainer,
  AreaChart,
  Area,
} from "recharts";

import {
  Box,
  Paper,
  Typography,
  Grid,
  useTheme,
  useMediaQuery,
} from "@mui/material";

import { useEffect, useState } from "react";

// 🔹 Data
const pieData = [
  { name: "IT", value: 10 },
  { name: "HR", value: 5 },
  { name: "Finance", value: 8 },
];

const barData = [
  { name: "Jan", applications: 30 },
  { name: "Feb", applications: 20 },
  { name: "Mar", applications: 50 },
  { name: "Apr", applications: 40 },
];

const areaData = [
  { name: "Week 1", users: 100 },
  { name: "Week 2", users: 200 },
  { name: "Week 3", users: 150 },
  { name: "Week 4", users: 300 },
];

export default function Dashboard() {
  const [mounted, setMounted] = useState(false);
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down("sm"));

  useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted) return null;

  return (
    <Box
      sx={{
        p: 2,
        backgroundColor: "#f4f6f8",
        height: "100%",
        overflow: "hidden",
      }}
    >
      {/* TITLE */}
      <Typography variant="h5" fontWeight="bold" mb={2}>
        Dashboard
      </Typography>

      {/* 🔥 KPI CARDS */}
      <Grid container spacing={2} mb={3}>
        {[
          { title: "Users", value: 1200, color: "#1976d2" },
          { title: "Revenue", value: "$45K", color: "#2e7d32" },
          { title: "Orders", value: 320, color: "#ed6c02" },
          { title: "Growth", value: "+12%", color: "#9c27b0" },
        ].map((item) => (
          <Grid item xs={6} sm={6} md={3} key={item.title}>
            <Paper
              sx={{
                p: 2,
                borderRadius: 3,
                textAlign: "center",
                background: `linear-gradient(135deg, ${item.color}, #ffffff)`,
              }}
            >
              <Typography variant="body2">{item.title}</Typography>
              <Typography variant="h6" fontWeight="bold">
                {item.value}
              </Typography>
            </Paper>
          </Grid>
        ))}
      </Grid>

      {/* 🔥 CHARTS */}
      <Grid container spacing={3} mt={1} alignItems="stretch">
        {/* PIE */}
        <Grid item xs={12} sm={6} md={4} sx={{ display: "flex" }}>
          <Paper sx={{ p: 2, borderRadius: 3, width: "100%" }}>
            <Typography mb={1}>Department Distribution</Typography>

            <Box sx={{ width: "50vh", height: { xs: 260, md: 320 } }}>
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={pieData}
                    dataKey="value"
                    outerRadius="80%" // ✅ RESPONSIVE FIX
                    fill="#8884d8"
                  />
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
            </Box>
          </Paper>
        </Grid>

        {/* BAR */}
        <Grid item xs={12} sm={6} md={4} sx={{ display: "flex" }}>
          <Paper sx={{ p: 2, borderRadius: 3, width: "100%" }}>
            <Typography mb={1}>Monthly Applications</Typography>

            <Box sx={{ width: "50vh", height: { xs: 260, md: 320 } }}>
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={barData}>
                  <XAxis dataKey="name" />
                  <YAxis />
                  <Tooltip />
                  <Bar dataKey="applications" fill="#1976d2" />
                </BarChart>
              </ResponsiveContainer>
            </Box>
          </Paper>
        </Grid>

        {/* AREA */}
        <Grid item xs={12} md={4} sx={{ display: "flex" }}>
          <Paper sx={{ p: 2, borderRadius: 3, width: "100%" }}>
            <Typography mb={1}>User Growth</Typography>

            <Box sx={{ width: "50vh", height: { xs: 260, md: 320 } }}>
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={areaData}>
                  <XAxis dataKey="name" />
                  <YAxis />
                  <Tooltip />
                  <Area
                    type="monotone"
                    dataKey="users"
                    stroke="#9c27b0"
                    fill="#9c27b0"
                  />
                </AreaChart>
              </ResponsiveContainer>
            </Box>
          </Paper>
        </Grid>
      </Grid>
    </Box>
  );
}
