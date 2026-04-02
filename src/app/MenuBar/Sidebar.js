// 'use client';

// import {
//   Drawer,
//   List,
//   ListItemButton,
//   ListItemIcon,
//   ListItemText,
//   Toolbar,
//   Box,
//   ListItem
// } from '@mui/material';

// import DashboardIcon from '@mui/icons-material/Dashboard';
// import DescriptionIcon from '@mui/icons-material/Description';
// import TableChartIcon from '@mui/icons-material/TableChart';
// import { useRouter } from 'next/navigation';

// export default function Sidebar({ open, toggleDrawer }) {
//   const router = useRouter();

//   const menuItems = [
//     { text: 'Dashboard', icon: <DashboardIcon />, path: '/Dashboard' },
//     { text: 'Form', icon: <DescriptionIcon />, path: '/form' },
//     { text: 'Form Data', icon: <TableChartIcon />, path: '/formData' },
//   ];

//   const DrawerList = (
//     <Box sx={{ width: 250, mt: '60px', }} role="presentation" onClick={toggleDrawer}>
//       <List>
//         {menuItems.map((item) => (
//           <ListItem key={item.text} disablePadding onClick={() => router.push(item.path)}>
//             <ListItemButton>
//               <ListItemIcon>{item.icon}</ListItemIcon>
//               {open && <ListItemText primary={item.text} />}
//             </ListItemButton>
//           </ListItem>
//         ))}
//       </List>
//     </Box>
//   );

//   return (
//     <div>
//       <Drawer open={open} onClose={toggleDrawer}
//         // sx={{
//         //   // backgroundColor: '#ababab',
//         //   '& .MuiDrawer-paper': {
//         //     width: 250,
//         //     backgroundColor: '#ababab', // 🔵 Blue background
//         //     // color: 'white',
//         //   },
//         // }} 
//         >
//         {DrawerList}
//       </Drawer>
//     </div>
//   );
// }

// "use client";

// import { Box, Typography } from "@mui/material";
// import { motion } from "framer-motion";
// import { useRouter, usePathname } from "next/navigation";

// export default function Sidebar({ open }) {
//   const router = useRouter();
//   const pathname = usePathname();

//   const menuItems = [
//     { name: "Dashboard", path: "/Dashboard", icon: "🏠" },
//     { name: "Form", path: "/form", icon: "📄" },
//     { name: "Form Data", path: "/formData", icon: "📊" },
//   ];

//   return (
//     <motion.div
//       animate={{ width: open ? 220 : 70 }}
//       style={{
//         background: "linear-gradient(180deg,#141e30,#243b55)",
//         color: "#fff",
//         overflow: "hidden",
//       }}
//     >
//       <Box p={2}>
//         <Typography fontWeight="bold">
//           {open ? "Admin Panel" : "AP"}
//         </Typography>

//         <Box mt={4}>
//           {menuItems.map((item) => (
//             <Box
//               key={item.name}
//               onClick={() => router.push(item.path)}
//               sx={{
//                 mt: 2,
//                 cursor: "pointer",
//                 p: 1,
//                 borderRadius: 2,
//                 background:
//                   pathname === item.path
//                     ? "rgba(255,255,255,0.2)"
//                     : "transparent",
//                 "&:hover": {
//                   background: "rgba(255,255,255,0.1)",
//                 },
//               }}
//             >
//               {item.icon} {open && item.name}
//             </Box>
//           ))}
//         </Box>
//       </Box>
//     </motion.div>
//   );
// }

// "use client";

// import { Box, Typography } from "@mui/material";
// import { motion } from "framer-motion";
// import { useRouter } from "next/navigation";

// export default function Sidebar({ close }) {
//   const router = useRouter();

//   return (
//     <>
//       {/* BACKDROP */}
//       <Box
//         onClick={close}
//         sx={{
//           position: "fixed",
//           inset: 0,
//           background: "rgba(0,0,0,0.4)",
//           zIndex: 999,
//         }}
//       />

//       <Typography fontWeight="bold">
//         {"Admin Panel"}
//       </Typography>

//       {/* SIDEBAR */}
//       <motion.div
//         initial={{ x: -250 }}
//         animate={{ x: 0 }}
//         exit={{ x: -250 }}
//         style={{
//           position: "fixed",
//           top: 0,
//           left: 0,
//           width: 240,
//           height: "100vh",
//           background: "linear-gradient(180deg,#141e30,#243b55)",
//           color: "#fff",
//           zIndex: 1000,
//           padding: "20px",
//         }}
//       >
//         <Box onClick={() => { router.push("/Dashboard"); close(); }}>🏠 Dashboard</Box>
//         <Box mt={2} onClick={() => { router.push("/form"); close(); }}>📄 Form</Box>
//         <Box mt={2} onClick={() => { router.push("/formData"); close(); }}>📊 Data</Box>
//       </motion.div>
//     </>
//   );
// }

// "use client";

// import { Box, Typography } from "@mui/material";
// import { motion } from "framer-motion";
// import { useRouter, usePathname } from "next/navigation";

// export default function Sidebar({ close }) {
//   const router = useRouter();
//   const pathname = usePathname();

//   const menu = [
//     { name: "Dashboard", path: "/Dashboard", icon: "🏠" },
//     { name: "Form", path: "/form", icon: "📄" },
//     { name: "Data", path: "/formData", icon: "📊" },
//   ];

//   return (
//     <>
//       {/* BACKDROP */}
//       <Box
//         onClick={close}
//         sx={{
//           position: "fixed",
//           inset: 0,
//           background: "rgba(0,0,0,0.3)",
//           zIndex: 1000,
//         }}
//       />

//       {/* SIDEBAR */}
//       <motion.div
//         initial={{ x: -260 }}
//         animate={{ x: 0 }}
//         transition={{ duration: 0.3 }}
//         style={{
//           position: "fixed",
//           width: 260,
//           height: "100vh",
//           background: "#111827",
//           color: "#fff",
//           zIndex: 1100,
//           padding: "20px",
//         }}
//       >
//         <Typography variant="h6" mb={3}>
//           Admin Panel
//         </Typography>

//         {menu.map((item) => (
//           <Box
//             key={item.name}
//             onClick={() => {
//               router.push(item.path);
//               close();
//             }}
//             sx={{
//               p: 1.5,
//               borderRadius: 2,
//               cursor: "pointer",
//               background:
//                 pathname === item.path
//                   ? "rgba(255,255,255,0.2)"
//                   : "transparent",
//               "&:hover": {
//                 background: "rgba(255,255,255,0.1)",
//               },
//             }}
//           >
//             {item.icon} {item.name}
//           </Box>
//         ))}
//       </motion.div>
//     </>
//   );
// }

"use client";

import { Box, Typography } from "@mui/material";
import { motion } from "framer-motion";
import { useRouter } from "next/navigation";

export default function Sidebar({ close }) {
  const router = useRouter();

  const menu = [
    { name: "Dashboard", path: "/Dashboard" },
    { name: "Form", path: "/form" },
    { name: "Form Data", path: "/formData" },
  ];

  return (
    <>
      {/* Overlay */}
      <Box
        onClick={close}
        sx={{
          position: "fixed",
          inset: 0,
          bgcolor: "rgba(0,0,0,0.6)",
          zIndex: 999,
        }}
      />

      {/* Sidebar */}
      <motion.div
        initial={{ x: -250 }}
        animate={{ x: 0 }}
        style={{
          position: "fixed",
          width: 240,
          height: "100vh",

          // 🔥 GLASS SIDEBAR
          background: "rgba(17,24,39,0.7)",
          backdropFilter: "blur(20px)",
          borderRight: "1px solid rgba(255,255,255,0.1)",

          zIndex: 1000,
          padding: "20px",
        }}
      >
        <Typography color="white" mb={3}>
          Admin Panel
        </Typography>

        {menu.map((item) => (
          <Box
            key={item.name}
            onClick={() => {
              router.push(item.path);
              close();
            }}
            sx={{
              py: 1,
              px: 2,
              borderRadius: 2,
              color: "#e5e7eb",
              cursor: "pointer",
              "&:hover": {
                bgcolor: "#1f2937",
              },
            }}
          >
            {item.name}
          </Box>
        ))}
      </motion.div>
    </>
  );
}