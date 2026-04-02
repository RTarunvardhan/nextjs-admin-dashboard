// "use client";

// import {
//   PieChart,
//   Pie,
//   Tooltip,
//   BarChart,
//   Bar,
//   XAxis,
//   YAxis,
//   ResponsiveContainer,
//   AreaChart,
//   Area,
// } from "recharts";

// import {
//   Box,
//   Paper,
//   Typography,
//   Grid,
//   useTheme,
//   useMediaQuery,
// } from "@mui/material";

// import { useEffect, useState } from "react";

// // 🔹 Data
// const pieData = [
//   { name: "IT", value: 10 },
//   { name: "HR", value: 5 },
//   { name: "Finance", value: 8 },
// ];

// const barData = [
//   { name: "Jan", applications: 30 },
//   { name: "Feb", applications: 20 },
//   { name: "Mar", applications: 50 },
//   { name: "Apr", applications: 40 },
// ];

// const areaData = [
//   { name: "Week 1", users: 100 },
//   { name: "Week 2", users: 200 },
//   { name: "Week 3", users: 150 },
//   { name: "Week 4", users: 300 },
// ];

// export default function Dashboard() {
//   const [mounted, setMounted] = useState(false);
//   const theme = useTheme();
//   const isMobile = useMediaQuery(theme.breakpoints.down("sm"));

//   useEffect(() => {
//     setMounted(true);
//   }, []);

//   if (!mounted) return null;

//   return (
//     <Box
//       sx={{
//         p: 2,
//         backgroundColor: "#f4f6f8",
//         height: "100%",
//         overflow: "hidden",
//       }}
//     >
//       {/* TITLE */}
//       <Typography variant="h5" fontWeight="bold" mb={2}>
//         Dashboard
//       </Typography>

//       {/* 🔥 KPI CARDS */}
//       <Grid container spacing={2} mb={3}>
//         {[
//           { title: "Users", value: 1200, color: "#1976d2" },
//           { title: "Revenue", value: "$45K", color: "#2e7d32" },
//           { title: "Orders", value: 320, color: "#ed6c02" },
//           { title: "Growth", value: "+12%", color: "#9c27b0" },
//         ].map((item) => (
//           <Grid item xs={6} sm={6} md={3} key={item.title}>
//             <Paper
//               sx={{
//                 p: 2,
//                 borderRadius: 3,
//                 textAlign: "center",
//                 background: `linear-gradient(135deg, ${item.color}, #ffffff)`,
//               }}
//             >
//               <Typography variant="body2">{item.title}</Typography>
//               <Typography variant="h6" fontWeight="bold">
//                 {item.value}
//               </Typography>
//             </Paper>
//           </Grid>
//         ))}
//       </Grid>

//       {/* 🔥 CHARTS */}
//       <Grid container spacing={3} mt={1} alignItems="stretch">
//         {/* PIE */}
//         <Grid item xs={12} sm={6} md={4} sx={{ display: "flex" }}>
//           <Paper sx={{ p: 2, borderRadius: 3, width: "100%" }}>
//             <Typography mb={1}>Department Distribution</Typography>

//             <Box sx={{ width: "50vh", height: { xs: 260, md: 320 } }}>
//               <ResponsiveContainer width="100%" height="100%">
//                 <PieChart>
//                   <Pie
//                     data={pieData}
//                     dataKey="value"
//                     outerRadius="80%" // ✅ RESPONSIVE FIX
//                     fill="#8884d8"
//                   />
//                   <Tooltip />
//                 </PieChart>
//               </ResponsiveContainer>
//             </Box>
//           </Paper>
//         </Grid>

//         {/* BAR */}
//         <Grid item xs={12} sm={6} md={4} sx={{ display: "flex" }}>
//           <Paper sx={{ p: 2, borderRadius: 3, width: "100%" }}>
//             <Typography mb={1}>Monthly Applications</Typography>

//             <Box sx={{ width: "50vh", height: { xs: 260, md: 320 } }}>
//               <ResponsiveContainer width="100%" height="100%">
//                 <BarChart data={barData}>
//                   <XAxis dataKey="name" />
//                   <YAxis />
//                   <Tooltip />
//                   <Bar dataKey="applications" fill="#1976d2" />
//                 </BarChart>
//               </ResponsiveContainer>
//             </Box>
//           </Paper>
//         </Grid>

//         {/* AREA */}
//         <Grid item xs={12} md={4} sx={{ display: "flex" }}>
//           <Paper sx={{ p: 2, borderRadius: 3, width: "100%" }}>
//             <Typography mb={1}>User Growth</Typography>

//             <Box sx={{ width: "50vh", height: { xs: 260, md: 320 } }}>
//               <ResponsiveContainer width="100%" height="100%">
//                 <AreaChart data={areaData}>
//                   <XAxis dataKey="name" />
//                   <YAxis />
//                   <Tooltip />
//                   <Area
//                     type="monotone"
//                     dataKey="users"
//                     stroke="#9c27b0"
//                     fill="#9c27b0"
//                   />
//                 </AreaChart>
//               </ResponsiveContainer>
//             </Box>
//           </Paper>
//         </Grid>
//       </Grid>
//     </Box>
//   );
// }


// "use client";

// import {
//   PieChart, Pie, Tooltip, BarChart, Bar, XAxis, YAxis,
//   ResponsiveContainer, AreaChart, Area, Cell
// } from "recharts";

// import {
//   Box, Paper, Typography, Grid, Select, MenuItem,
//   InputBase, IconButton, Switch
// } from "@mui/material";

// import {
//   Search, Menu
// } from "@mui/icons-material";

// import { motion } from "framer-motion";
// import { useEffect, useState, useMemo } from "react";

// // 🎨 COLORS
// const COLORS = ["#00c6ff", "#0072ff", "#ff7e5f", "#feb47b", "#43e97b"];

// // 🔥 DATA
// const initialData = Array.from({ length: 100 }, (_, i) => ({
//   id: i + 1,
//   name: `User ${i + 1}`,
//   email: `user${i + 1}@example.com`,
//   position: ["Developer", "Tester", "Manager"][i % 3],
//   department: ["IT", "HR", "Finance"][i % 3],
// }));

// export default function Dashboard() {
//   const [data, setData] = useState(initialData);
//   const [search, setSearch] = useState("");
//   const [dept, setDept] = useState("All");
//   const [role, setRole] = useState("All");
//   const [dark, setDark] = useState(true);

//   // 🔴 Simulated WebSocket
//   useEffect(() => {
//     const interval = setInterval(() => {
//       setData(prev => [
//         ...prev,
//         {
//           id: prev.length + 1,
//           name: `User ${prev.length + 1}`,
//           email: `user${prev.length + 1}@example.com`,
//           position: ["Developer", "Tester", "Manager"][Math.floor(Math.random()*3)],
//           department: ["IT", "HR", "Finance"][Math.floor(Math.random()*3)],
//         },
//       ]);
//     }, 4000);
//     return () => clearInterval(interval);
//   }, []);

//   // 🔍 FILTER
//   const filtered = useMemo(() => {
//     return data.filter(d =>
//       (dept === "All" || d.department === dept) &&
//       (role === "All" || d.position === role) &&
//       d.name.toLowerCase().includes(search.toLowerCase())
//     );
//   }, [data, search, dept, role]);

//   // 📊 STATS
//   const deptStats = Object.values(
//     filtered.reduce((acc, curr) => {
//       if (!acc[curr.department]) acc[curr.department] = { name: curr.department, value: 0 };
//       acc[curr.department].value++;
//       return acc;
//     }, {})
//   );

//   const roleStats = Object.values(
//     filtered.reduce((acc, curr) => {
//       if (!acc[curr.position]) acc[curr.position] = { name: curr.position, count: 0 };
//       acc[curr.position].count++;
//       return acc;
//     }, {})
//   );

//   const growth = deptStats.map((d, i) => ({
//     name: d.name,
//     growth: d.value * (i + 2) * 4,
//   }));

//   const bg = dark
//     ? "linear-gradient(135deg,#0f2027,#203a43,#2c5364)"
//     : "linear-gradient(135deg,#eef2f3,#dfe9f3)";

//   const card = dark ? "rgba(255,255,255,0.05)" : "#fff";

//   return (
//     <Box sx={{ display: "flex", minHeight: "100vh", background: bg }}>

//       {/* SIDEBAR */}
//       <Box sx={{
//         width: 240,
//         p: 3,
//         color: "#fff",
//         background: "linear-gradient(180deg,#141e30,#243b55)"
//       }}>
//         <Typography variant="h6">Admin Panel</Typography>
//         <Box mt={3}>Dashboard</Box>
//         <Box mt={2}>Employees</Box>
//         <Box mt={2}>Analytics</Box>
//       </Box>

//       {/* MAIN */}
//       <Box sx={{ flex: 1, p: 3 }}>

//         {/* TOPBAR */}
//         <Box display="flex" justifyContent="space-between" alignItems="center">
//           <Typography variant="h5" color="white">Employee Dashboard</Typography>

//           <Box display="flex" alignItems="center" gap={2}>
//             <InputBase
//               placeholder="Search..."
//               onChange={(e) => setSearch(e.target.value)}
//               sx={{
//                 px: 2,
//                 py: 0.5,
//                 borderRadius: 2,
//                 background: "#fff"
//               }}
//             />
//             🌙
//             <Switch checked={dark} onChange={() => setDark(!dark)} />
//           </Box>
//         </Box>

//         {/* FILTERS */}
//         <Box mt={2} display="flex" gap={2}>
//           <Select value={dept} onChange={(e) => setDept(e.target.value)}>
//             <MenuItem value="All">All Dept</MenuItem>
//             <MenuItem value="IT">IT</MenuItem>
//             <MenuItem value="HR">HR</MenuItem>
//             <MenuItem value="Finance">Finance</MenuItem>
//           </Select>

//           <Select value={role} onChange={(e) => setRole(e.target.value)}>
//             <MenuItem value="All">All Roles</MenuItem>
//             <MenuItem value="Developer">Developer</MenuItem>
//             <MenuItem value="Tester">Tester</MenuItem>
//             <MenuItem value="Manager">Manager</MenuItem>
//           </Select>
//         </Box>

//         {/* KPI */}
//         <Grid container spacing={3} mt={1}>
//           {[
//             { title: "Employees", value: filtered.length },
//             { title: "Departments", value: deptStats.length },
//             { title: "Roles", value: roleStats.length },
//           ].map((k, i) => (
//             <Grid item xs={12} md={4} key={i}>
//               <motion.div whileHover={{ scale: 1.05 }}>
//                 <Paper sx={{
//                   p: 3,
//                   borderRadius: 4,
//                   background: "linear-gradient(135deg,#667eea,#764ba2)",
//                   color: "#fff"
//                 }}>
//                   <Typography>{k.title}</Typography>
//                   <Typography variant="h5">{k.value}</Typography>
//                 </Paper>
//               </motion.div>
//             </Grid>
//           ))}
//         </Grid>

//         {/* CHARTS */}
//         <Grid container spacing={3} mt={1}>
//           <Grid item xs={12} md={4}>
//             <Paper sx={{ p: 3, borderRadius: 4, background: card }}>
//               <Typography color="white">Departments</Typography>
//               <ResponsiveContainer width="100%" height={300}>
//                 <PieChart>
//                   <Pie data={deptStats} dataKey="value" innerRadius={60}>
//                     {deptStats.map((_, i) => (
//                       <Cell key={i} fill={COLORS[i % COLORS.length]} />
//                     ))}
//                   </Pie>
//                   <Tooltip />
//                 </PieChart>
//               </ResponsiveContainer>
//             </Paper>
//           </Grid>

//           <Grid item xs={12} md={4}>
//             <Paper sx={{ p: 3, borderRadius: 4, background: card }}>
//               <Typography color="white">Roles</Typography>
//               <ResponsiveContainer width="100%" height={300}>
//                 <BarChart data={roleStats}>
//                   <XAxis dataKey="name" stroke="#fff"/>
//                   <YAxis stroke="#fff"/>
//                   <Tooltip />
//                   <Bar dataKey="count" fill="#00c6ff" radius={[10,10,0,0]} />
//                 </BarChart>
//               </ResponsiveContainer>
//             </Paper>
//           </Grid>

//           <Grid item xs={12} md={4}>
//             <Paper sx={{ p: 3, borderRadius: 4, background: card }}>
//               <Typography color="white">Growth</Typography>
//               <ResponsiveContainer width="100%" height={300}>
//                 <AreaChart data={growth}>
//                   <XAxis dataKey="name" stroke="#fff"/>
//                   <YAxis stroke="#fff"/>
//                   <Tooltip />
//                   <Area dataKey="growth" stroke="#00c6ff" fill="#00c6ff"/>
//                 </AreaChart>
//               </ResponsiveContainer>
//             </Paper>
//           </Grid>
//         </Grid>

//         {/* EMPLOYEES */}
//         <Box mt={3}>
//           <Typography variant="h6" color="white">Employees</Typography>

//           <Grid container spacing={2} mt={1}>
//             {filtered.slice(0, 12).map(emp => (
//               <Grid item xs={12} sm={6} md={3} key={emp.id}>
//                 <motion.div whileHover={{ scale: 1.05 }}>
//                   <Paper sx={{
//                     p: 2,
//                     borderRadius: 3,
//                     background: card,
//                     color: "white"
//                   }}>
//                     <Typography fontWeight="bold">{emp.name}</Typography>
//                     <Typography variant="body2">{emp.email}</Typography>
//                     <Typography variant="caption">
//                       {emp.position} • {emp.department}
//                     </Typography>
//                   </Paper>
//                 </motion.div>
//               </Grid>
//             ))}
//           </Grid>
//         </Box>

//       </Box>
//     </Box>
//   );
// }


// "use client";

// import {
//   PieChart,
//   Pie,
//   Tooltip,
//   ResponsiveContainer,
//   Cell,
// } from "recharts";

// import { Box, Grid, Paper, Typography } from "@mui/material";
// import { motion } from "framer-motion";
// import { useState, useEffect } from "react";

// // 🔥 STATIC DATA (NO random in render)
// const chartData = [
//   { name: "IT", value: 40 },
//   { name: "HR", value: 20 },
//   { name: "Finance", value: 30 },
// ];

// const COLORS = ["#00c6ff", "#0072ff", "#ff7e5f"];

// export default function Dashboard() {
//   const [mounted, setMounted] = useState(false);

//   useEffect(() => {
//     setMounted(true);
//   }, []);

//   // ✅ Prevent hydration mismatch
//   if (!mounted) return null;

//   return (
//     <Box sx={{ width: "100%" }}>
//       <Typography variant="h5" sx={{ color: "#fff", mb: 2 }}>
//         Dashboard
//       </Typography>

//       <Grid container spacing={3}>
//         {[1, 2, 3].map((i) => (
//           <Grid item xs={12} md={4} key={i}>
//             <motion.div whileHover={{ scale: 1.05 }}>
//               <Paper
//                 sx={{
//                   p: 3,
//                   borderRadius: 4,
//                   background:
//                     "linear-gradient(135deg,#667eea,#764ba2)",
//                   color: "#fff",
//                 }}
//               >
//                 <Typography variant="body1">Card {i}</Typography>
//                 <Typography variant="h5">123</Typography>
//               </Paper>
//             </motion.div>
//           </Grid>
//         ))}
//       </Grid>

//       <Box mt={4}>
//         <Paper sx={{ p: 3, borderRadius: 4 }}>
//           <Typography variant="h6">Departments</Typography>

//           <ResponsiveContainer width="100%" height={300}>
//             <PieChart>
//               <Pie data={chartData} dataKey="value" innerRadius={60}>
//                 {chartData.map((_, i) => (
//                   <Cell key={i} fill={COLORS[i]} />
//                 ))}
//               </Pie>
//               <Tooltip />
//             </PieChart>
//           </ResponsiveContainer>
//         </Paper>
//       </Box>
//     </Box>
//   );
// }

// "use client";

// import {
//   PieChart, Pie, Tooltip, ResponsiveContainer, Cell,
//   BarChart, Bar, XAxis, YAxis, AreaChart, Area, Legend
// } from "recharts";

// import { Box, Grid, Paper, Typography } from "@mui/material";
// import { motion } from "framer-motion";

// // 🔥 DATA
// const rowsData = Array.from({ length: 100 }, (_, index) => ({
//   id: index + 1,
//   name: `User ${index + 1}`,
//   email: `user${index + 1}@example.com`,
//   position: ["Developer", "Tester", "Manager"][index % 3],
//   department: ["IT", "HR", "Finance"][index % 3],
// }));

// // 📊 ANALYTICS
// const departmentStats = Object.values(
//   rowsData.reduce((acc, curr) => {
//     if (!acc[curr.department]) {
//       acc[curr.department] = { name: curr.department, value: 0 };
//     }
//     acc[curr.department].value++;
//     return acc;
//   }, {})
// );

// const roleStats = Object.values(
//   rowsData.reduce((acc, curr) => {
//     if (!acc[curr.position]) {
//       acc[curr.position] = { name: curr.position, count: 0 };
//     }
//     acc[curr.position].count++;
//     return acc;
//   }, {})
// );

// const stackedData = departmentStats.map((dept) => ({
//   name: dept.name,
//   Developer: rowsData.filter(r => r.department === dept.name && r.position === "Developer").length,
//   Tester: rowsData.filter(r => r.department === dept.name && r.position === "Tester").length,
//   Manager: rowsData.filter(r => r.department === dept.name && r.position === "Manager").length,
// }));

// const growthData = rowsData.slice(0, 12).map((_, i) => ({
//   name: `Month ${i + 1}`,
//   hires: Math.floor(Math.random() * 20) + 10,
// }));

// const COLORS = ["#6366f1", "#06b6d4", "#f97316", "#22c55e"];

// export default function Dashboard() {
//   return (
//     <Box
//       sx={{
//         width: "100%",
//         maxWidth: "100%",
//       }}
//     >

//       {/* TITLE */}
//       <Typography variant="h5" mb={3}>Dashboard</Typography>

//       {/* KPI */}
//       <Grid container spacing={3}>
//         {[
//           { title: "Employees", value: rowsData.length },
//           { title: "Departments", value: departmentStats.length },
//           { title: "Roles", value: roleStats.length },
//         ].map((kpi, i) => (
//           <Grid item xs={12} md={4} key={i}>
//             <motion.div whileHover={{ scale: 1.05 }}>
//               <Paper sx={{
//                 p: 3,
//                 borderRadius: 4,
//                 background: "linear-gradient(135deg,#6366f1,#8b5cf6)",
//                 color: "#fff"
//               }}>
//                 <Typography>{kpi.title}</Typography>
//                 <Typography variant="h5">{kpi.value}</Typography>
//               </Paper>
//             </motion.div>
//           </Grid>
//         ))}
//       </Grid>

//       {/* CHARTS */}
//       <Grid container spacing={3} mt={2}>

//         {/* PIE */}
//         <Grid item xs={12} sm={6} md={4} lg={3}>
//           <Paper sx={{ p: 3 }}>
//             <Typography>Departments</Typography>
//             <ResponsiveContainer width="100%" height={250}>
//               <PieChart>
//                 <Pie data={departmentStats} dataKey="value" innerRadius={60}>
//                   {departmentStats.map((_, i) => (
//                     <Cell key={i} fill={COLORS[i % COLORS.length]} />
//                   ))}
//                 </Pie>
//                 <Tooltip />
//               </PieChart>
//             </ResponsiveContainer>
//           </Paper>
//         </Grid>

//         {/* BAR */}
//         <Grid item xs={12} sm={6} md={4} lg={3}>
//           <Paper sx={{ p: 3 }}>
//             <Typography>Roles</Typography>
//             <ResponsiveContainer width="100%" height={250}>
//               <BarChart data={roleStats}>
//                 <XAxis dataKey="name" />
//                 <YAxis />
//                 <Tooltip />
//                 <Bar dataKey="count" fill="#6366f1" />
//               </BarChart>
//             </ResponsiveContainer>
//           </Paper>
//         </Grid>

//         {/* AREA */}
//         <Grid item xs={12} sm={6} md={4} lg={3}>
//           <Paper sx={{ p: 3 }}>
//             <Typography>Hiring Trend</Typography>
//             <ResponsiveContainer width="100%" height={250}>
//               <AreaChart data={growthData}>
//                 <XAxis dataKey="name" />
//                 <YAxis />
//                 <Tooltip />
//                 <Area dataKey="hires" fill="#06b6d4" stroke="#06b6d4" />
//               </AreaChart>
//             </ResponsiveContainer>
//           </Paper>
//         </Grid>

//         {/* STACKED */}
//         <Grid item xs={12}>
//           <Paper sx={{ p: 3 }}>
//             <Typography>Department vs Roles</Typography>
//             <ResponsiveContainer width="100%" height={300}>
//               <BarChart data={stackedData}>
//                 <XAxis dataKey="name" />
//                 <YAxis />
//                 <Tooltip />
//                 <Legend />
//                 <Bar dataKey="Developer" stackId="a" fill="#6366f1" />
//                 <Bar dataKey="Tester" stackId="a" fill="#06b6d4" />
//                 <Bar dataKey="Manager" stackId="a" fill="#f97316" />
//               </BarChart>
//             </ResponsiveContainer>
//           </Paper>
//         </Grid>
//       </Grid>

//       {/* RECENT USERS */}
//       <Box mt={4}>
//         <Typography variant="h6">Recent Employees</Typography>

//         <Grid container spacing={2} mt={1}>
//           {rowsData.slice(0, 8).map((emp) => (
//             <Grid item xs={12} sm={6} md={3} key={emp.id}>
//               <motion.div whileHover={{ scale: 1.05 }}>
//                 <Paper sx={{ p: 2 }}>
//                   <Typography fontWeight="bold">{emp.name}</Typography>
//                   <Typography variant="body2">{emp.email}</Typography>
//                   <Typography variant="caption">
//                     {emp.position} • {emp.department}
//                   </Typography>
//                 </Paper>
//               </motion.div>
//             </Grid>
//           ))}
//         </Grid>
//       </Box>

//     </Box>
//   );
// }

// "use client";

// import {
//   PieChart, Pie, Tooltip, ResponsiveContainer, Cell,
//   BarChart, Bar, XAxis, YAxis, AreaChart, Area, Legend
// } from "recharts";

// import { Box, Paper, Typography } from "@mui/material";
// import { motion } from "framer-motion";

// // 🔥 DATA
// const rowsData = Array.from({ length: 100 }, (_, i) => ({
//   id: i + 1,
//   name: `User ${i + 1}`,
//   email: `user${i + 1}@example.com`,
//   position: ["Developer", "Tester", "Manager"][i % 3],
//   department: ["IT", "HR", "Finance"][i % 3],
// }));

// // 📊 STATS
// const departmentStats = Object.values(
//   rowsData.reduce((acc, curr) => {
//     if (!acc[curr.department]) {
//       acc[curr.department] = { name: curr.department, value: 0 };
//     }
//     acc[curr.department].value++;
//     return acc;
//   }, {})
// );

// const roleStats = Object.values(
//   rowsData.reduce((acc, curr) => {
//     if (!acc[curr.position]) {
//       acc[curr.position] = { name: curr.position, count: 0 };
//     }
//     acc[curr.position].count++;
//     return acc;
//   }, {})
// );

// const stackedData = departmentStats.map((dept) => ({
//   name: dept.name,
//   Developer: rowsData.filter(r => r.department === dept.name && r.position === "Developer").length,
//   Tester: rowsData.filter(r => r.department === dept.name && r.position === "Tester").length,
//   Manager: rowsData.filter(r => r.department === dept.name && r.position === "Manager").length,
// }));

// const growthData = rowsData.slice(0, 12).map((_, i) => ({
//   name: `M${i + 1}`,
//   hires: Math.floor(Math.random() * 20) + 10,
// }));

// const COLORS = ["#6366f1", "#06b6d4", "#f97316", "#22c55e"];

// export default function Dashboard() {
//   return (
//     <Box sx={{ width: "100%" }}>

//       {/* TITLE */}
//       <Typography variant="h5" mb={3}>
//         Dashboard
//       </Typography>

//       {/* KPI ROW */}
//       <Box
//         sx={{
//           display: "flex",
//           gap: 3,
//           flexWrap: "wrap",
//         }}
//       >
//         {[
//           { title: "Employees", value: rowsData.length },
//           { title: "Departments", value: departmentStats.length },
//           { title: "Roles", value: roleStats.length },
//         ].map((kpi, i) => (
//           <motion.div key={i} whileHover={{ scale: 1.05 }}>
//             <Paper
//               sx={{
//                 p: 3,
//                 minWidth: 220,
//                 borderRadius: 4,
//                 background: "linear-gradient(135deg,#6366f1,#8b5cf6)",
//                 color: "#fff",
//               }}
//             >
//               <Typography>{kpi.title}</Typography>
//               <Typography variant="h5">{kpi.value}</Typography>
//             </Paper>
//           </motion.div>
//         ))}
//       </Box>

//       {/* CHART SECTION */}
//       <Box
//         sx={{
//           display: "flex",
//           gap: 3,
//           mt: 4,
//           flexWrap: "wrap",
//         }}
//       >

//         {/* PIE */}
//         <Paper sx={{ p: 3, flex: 1, minWidth: 300 }}>
//           <Typography>Departments</Typography>
//           <ResponsiveContainer width="100%" height={250}>
//             <PieChart>
//               <Pie data={departmentStats} dataKey="value" innerRadius={60}>
//                 {departmentStats.map((_, i) => (
//                   <Cell key={i} fill={COLORS[i]} />
//                 ))}
//               </Pie>
//               <Tooltip />
//             </PieChart>
//           </ResponsiveContainer>
//         </Paper>

//         {/* BAR */}
//         <Paper sx={{ p: 3, flex: 1, minWidth: 300 }}>
//           <Typography>Roles</Typography>
//           <ResponsiveContainer width="100%" height={250}>
//             <BarChart data={roleStats}>
//               <XAxis dataKey="name" />
//               <YAxis />
//               <Tooltip />
//               <Bar dataKey="count" fill="#6366f1" />
//             </BarChart>
//           </ResponsiveContainer>
//         </Paper>

//         {/* AREA */}
//         <Paper sx={{ p: 3, flex: 1, minWidth: 300 }}>
//           <Typography>Hiring Trend</Typography>
//           <ResponsiveContainer width="100%" height={250}>
//             <AreaChart data={growthData}>
//               <XAxis dataKey="name" />
//               <YAxis />
//               <Tooltip />
//               <Area dataKey="hires" fill="#06b6d4" stroke="#06b6d4" />
//             </AreaChart>
//           </ResponsiveContainer>
//         </Paper>

//       </Box>

//       {/* FULL WIDTH STACKED */}
//       <Box mt={4}>
//         <Paper sx={{ p: 3 }}>
//           <Typography>Department vs Roles</Typography>
//           <ResponsiveContainer width="100%" height={300}>
//             <BarChart data={stackedData}>
//               <XAxis dataKey="name" />
//               <YAxis />
//               <Tooltip />
//               <Legend />
//               <Bar dataKey="Developer" stackId="a" fill="#6366f1" />
//               <Bar dataKey="Tester" stackId="a" fill="#06b6d4" />
//               <Bar dataKey="Manager" stackId="a" fill="#f97316" />
//             </BarChart>
//           </ResponsiveContainer>
//         </Paper>
//       </Box>

//       {/* EMPLOYEE CARDS */}
//       <Box
//         sx={{
//           display: "flex",
//           gap: 2,
//           flexWrap: "wrap",
//           mt: 4,
//         }}
//       >
//         {rowsData.slice(0, 8).map((emp) => (
//           <motion.div key={emp.id} whileHover={{ scale: 1.05 }}>
//             <Paper sx={{ p: 2, width: 220 }}>
//               <Typography fontWeight="bold">{emp.name}</Typography>
//               <Typography variant="body2">{emp.email}</Typography>
//               <Typography variant="caption">
//                 {emp.position} • {emp.department}
//               </Typography>
//             </Paper>
//           </motion.div>
//         ))}
//       </Box>

//     </Box>
//   );
// }

"use client";

import {
  PieChart, Pie, Tooltip, ResponsiveContainer, Cell,
  BarChart, Bar, XAxis, YAxis, AreaChart, Area, Legend, LineChart
} from "recharts";

import { Box, Paper, Typography } from "@mui/material";
import { motion } from "framer-motion";

const getRandom = (arr) => arr[Math.floor(Math.random() * arr.length)];

const weightedRoles = [
  ...Array(40).fill("Developer"),
  ...Array(20).fill("Tester"),
  ...Array(10).fill("Manager"),
  ...Array(20).fill("Senior Developer"),
  ...Array(10).fill("Junior Tester"),
];

const weightedDepartments = [
  ...Array(50).fill("IT"),
  ...Array(30).fill("HR"),
  ...Array(20).fill("Finance"),
];

const rows = Array.from({ length: 100 }, (_, i) => ({
  id: i + 1,
  name: `User ${i + 1}`,
  position: getRandom(weightedRoles),
  department: getRandom(weightedDepartments),
  salary: Math.floor(Math.random() * 50000) + 30000, // 💰
  experience: Math.floor(Math.random() * 10) + 1, // 📈 years
  gender: getRandom(["Male", "Female"]),
  joinMonth: `M${Math.floor(Math.random() * 12) + 1}`, // 📅
}));

const salaryRange = [
  { range: "30k-50k", value: rows.filter(r => r.salary <= 50000).length },
  { range: "50k-70k", value: rows.filter(r => r.salary > 50000 && r.salary <= 70000).length },
  { range: "70k+", value: rows.filter(r => r.salary > 70000).length },
];

const hiringTrend = Object.values(
  rows.reduce((acc, curr) => {
    if (!acc[curr.joinMonth]) {
      acc[curr.joinMonth] = { name: curr.joinMonth, hires: 0 };
    }
    acc[curr.joinMonth].hires++;
    return acc;
  }, {})
);

const avgSalaryDept = Object.values(
  rows.reduce((acc, curr) => {
    if (!acc[curr.department]) {
      acc[curr.department] = { name: curr.department, total: 0, count: 0 };
    }
    acc[curr.department].total += curr.salary;
    acc[curr.department].count++;
    return acc;
  }, {})
).map(d => ({
  name: d.name,
  avg: Math.round(d.total / d.count),
}));

const dept = Object.values(
  rows.reduce((a, c) => {
    if (!a[c.department]) a[c.department] = { name: c.department, value: 0 };
    a[c.department].value++;
    return a;
  }, {})
);

const roles = Object.values(
  rows.reduce((a, c) => {
    if (!a[c.position]) a[c.position] = { name: c.position, count: 0 };
    a[c.position].count++;
    return a;
  }, {})
);
const totalEmployees = rows.length;

const totalDepartments = new Set(rows.map(r => r.department)).size;

const totalRoles = new Set(rows.map(r => r.position)).size;
const kpiData = [
  { label: "Employees", value: totalEmployees },
  { label: "Departments", value: totalDepartments },
  { label: "Roles", value: totalRoles },
];

const glassStyle = {
  p: 3,
  flex: 1,
  minWidth: 300,
  background: "rgba(255,255,255,0.08)",
  backdropFilter: "blur(16px)",
  border: "1px solid rgba(255,255,255,0.1)",
  borderRadius: 4,
};

const COLORS = ["#6366f1", "#06b6d4", "#f97316"];

export default function Dashboard() {
  return (
    <Box>

      <Typography color="#fff" variant="h5" mb={3}>
        Dashboard
      </Typography>

      {/* KPI */}
      <Box sx={{ display: "flex", gap: 3, flexWrap: "wrap" }}>
        {kpiData.map((item, i) => (
          <motion.div key={i} whileHover={{ scale: 1.05 }}>
            <Paper
              sx={{
                p: 3,
                borderRadius: 4,
                minWidth: 220,

                // 🔥 GLASS CARD
                background: "rgba(255,255,255,0.1)",
                backdropFilter: "blur(16px)",
                border: "1px solid rgba(255,255,255,0.1)",

                color: "#fff",
              }}
            >
              <Typography sx={{ color: "#9ca3af" }}>
                {item.label}
              </Typography>

              <Typography variant="h5" >
                {item.value}
              </Typography>
            </Paper>
          </motion.div>
        ))}
      </Box>

      {/* CHARTS */}
      <Box sx={{ display: "flex", gap: 3, mt: 4, flexWrap: "wrap" }}>

        <Paper sx={{
          p: 3, flex: 1, minWidth: 300, //bgcolor: "#111827" ,
          background: "rgba(255,255,255,0.1)",
          backdropFilter: "blur(16px)",
          border: "1px solid rgba(255,255,255,0.1)",
        }}>
          <Typography color="#fff">Departments</Typography>
          <ResponsiveContainer width="100%" height={250}>
            <PieChart>
              <Pie data={dept} dataKey="value" innerRadius={60}>
                {dept.map((_, i) => (
                  <Cell key={i} fill={COLORS[i]} />
                ))}
              </Pie>
              <Tooltip />
            </PieChart>
          </ResponsiveContainer>
        </Paper>

        {/* <Paper sx={{
          p: 3, flex: 1, minWidth: 300, background: "rgba(255,255,255,0.1)",
          backdropFilter: "blur(16px)",
          border: "1px solid rgba(255,255,255,0.1)",
        }}>
          <Typography color="#fff">Roles</Typography>
          <ResponsiveContainer width="100%" height={250}>
            <BarChart data={roles}>
              <XAxis dataKey="name" stroke="#aaa" />
              <YAxis stroke="#aaa" />
              <Tooltip />
              <Bar dataKey="count" fill="#6366f1" />
            </BarChart>
          </ResponsiveContainer>
        </Paper> */}

        <Paper sx={{
          p: 3,
          flex: 1,
          minWidth: 300,
          background: "rgba(255,255,255,0.1)",
          backdropFilter: "blur(16px)",
          border: "1px solid rgba(255,255,255,0.1)",
        }}>
          <Typography sx={{ color: "#fff", mb: 2 }}>
            Employees by Role
          </Typography>

          <ResponsiveContainer width="100%" height={250}>
            <BarChart data={roles}>
              <XAxis
                dataKey="name"
                stroke="#aaa"
                tick={{ fontSize: 12 }}
              />
              <YAxis stroke="#aaa" />
              <Tooltip />
              <Bar
                dataKey="count"
                fill="#6366f1"
                radius={[8, 8, 0, 0]} // 🔥 rounded bars
              />
            </BarChart>
          </ResponsiveContainer>
        </Paper>

        <Paper sx={{
          p: 3,
          flex: 1,
          minWidth: 300,
          background: "rgba(255,255,255,0.1)",
          backdropFilter: "blur(16px)",
          border: "1px solid rgba(255,255,255,0.1)",
        }}>
          <Typography sx={{ color: "#fff", mb: 2 }}>
            Employees by Department
          </Typography>

          <ResponsiveContainer width="100%" height={250}>
            <AreaChart data={dept}>

              {/* 🔥 Gradient */}
              <defs>
                <linearGradient id="deptGradient" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#06b6d4" stopOpacity={0.8} />
                  <stop offset="95%" stopColor="#06b6d4" stopOpacity={0} />
                </linearGradient>
              </defs>

              <XAxis
                dataKey="name"
                stroke="#aaa"
                tick={{ fontSize: 12 }}
              />
              <YAxis stroke="#aaa" />
              <Tooltip />

              <Area
                type="monotone"
                dataKey="value"   // 🔥 IMPORTANT (dept uses value, not count)
                stroke="#06b6d4"
                fill="url(#deptGradient)"
                strokeWidth={2}
              />
            </AreaChart>
          </ResponsiveContainer>
        </Paper>

      </Box>

      {/* <Box sx={{ mt: 4 }}>
        <Typography sx={{ color: "#fff", mb: 2 }}>
          Recent Activity
        </Typography>

        <Paper sx={{
          p: 2,
          background: "rgba(255,255,255,0.08)",
          backdropFilter: "blur(16px)",
          borderRadius: 3,
        }}>
          {rows.slice(0, 5).map((emp, i) => (
            <Box key={i} sx={{
              display: "flex",
              justifyContent: "space-between",
              py: 1,
              borderBottom: "1px solid rgba(255,255,255,0.05)",
            }}>
              <Typography sx={{ color: "#ddd" }}>
                {emp.name}
              </Typography>
              <Typography sx={{ color: "#9ca3af", fontSize: 12 }}>
                {emp.position}
              </Typography>
            </Box>
          ))}
        </Paper>
      </Box> */}

      <Box sx={{ display: "flex", gap: 2, mt: 4, flexWrap: "wrap" }}>
        {[
          { title: "Active Users", value: 78 },
          { title: "New Joinees", value: 12 },
          { title: "Attrition", value: 5 },
        ].map((item, i) => (
          <Paper
            key={i}
            sx={{
              p: 2,
              minWidth: 180,
              background: "rgba(255,255,255,0.08)",
              backdropFilter: "blur(12px)",
              borderRadius: 3,
              color: "#fff",
            }}
          >
            <Typography sx={{ color: "#9ca3af", fontSize: 12 }}>
              {item.title}
            </Typography>
            <Typography variant="h6">{item.value}</Typography>
          </Paper>
        ))}
      </Box>

      <Paper
        sx={{
          p: 3,
          mt: 4,

          // 🔥 GLASS STYLE
          background: "rgba(255,255,255,0.08)",
          backdropFilter: "blur(16px)",
          border: "1px solid rgba(255,255,255,0.1)",
          borderRadius: 4,
        }}
      >
        <Typography sx={{ color: "#fff", mb: 3 }}>
          Financial & Hiring Analytics
        </Typography>

        {/* FLEX WRAPPER */}
        <Box
          sx={{
            display: "flex",
            gap: 3,
            flexWrap: "wrap",   // 🔥 RESPONSIVE MAGIC
          }}
        >

          <Box sx={{ flex: "1 1 300px" }}>
            <Typography sx={{ color: "#ccc", mb: 1 }}>
              Salary Distribution
            </Typography>

            <ResponsiveContainer width="100%" height={250}>
              <BarChart data={salaryRange}>
                <XAxis dataKey="range" stroke="#aaa" />
                <YAxis stroke="#aaa" />
                <Tooltip />
                <Bar dataKey="value" fill="#22c55e" radius={[8, 8, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>

          </Box>

          {/* 📈 Hiring */}
          <Box sx={{ flex: "1 1 300px" }}>
            <Typography sx={{ color: "#ccc", mb: 1 }}>
              Hiring Trend
            </Typography>

            {/* <ResponsiveContainer width="100%" height={250}>
              <AreaChart data={hiringTrend}>
                <XAxis dataKey="name" stroke="#aaa" />
                <YAxis stroke="#aaa" />
                <Tooltip />
                <Area
                  dataKey="hires"
                  fill="#8b5cf6"
                  stroke="#8b5cf6"
                />
              </AreaChart>
            </ResponsiveContainer> */}
            <ResponsiveContainer width="100%" height={250}>
              <AreaChart data={hiringTrend}>

                {/* 🔥 GOLD GRADIENT */}
                <defs>
                  <linearGradient id="goldGradient" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#ebc00d" stopOpacity={0.9} />
                    <stop offset="50%" stopColor="#ebc00d" stopOpacity={0.4} />
                    <stop offset="100%" stopColor="#ebc00d" stopOpacity={0} />
                  </linearGradient>
                </defs>

                {/* AXIS */}
                <XAxis
                  dataKey="name"
                  stroke="#bbb"
                  tick={{ fontSize: 12 }}
                />
                <YAxis stroke="#bbb" />

                {/* TOOLTIP (MATCH THEME) */}
                <Tooltip
                  contentStyle={{
                    background: "#1f2937",
                    border: "none",
                    borderRadius: "8px",
                    color: "#fff",
                  }}
                  labelStyle={{ color: "#ffffff" }}
                />

                {/* AREA */}
                <Area
                  type="monotone"
                  dataKey="hires"
                  stroke="#ebc00d"
                  fill="url(#goldGradient)"
                  strokeWidth={3}
                  dot={{ r: 3, fill: "#ebc00d" }}       // 🔥 dots
                  activeDot={{ r: 6 }}                  // 🔥 hover effect
                />
              </AreaChart>
            </ResponsiveContainer>
          </Box>

          {/* 💸 Avg Salary */}
          <Box sx={{ flex: "1 1 300px" }}>
            <Typography sx={{ color: "#ccc", mb: 1 }}>
              Avg Salary by Dept
            </Typography>

            <ResponsiveContainer width="100%" height={250}>
              <BarChart data={avgSalaryDept}>
                <XAxis dataKey="name" stroke="#aaa" />
                <YAxis stroke="#aaa" />
                <Tooltip />
                <Bar dataKey="avg" fill="#f97316" radius={[8, 8, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </Box>
        </Box>
      </Paper>

    </Box>
  );
}