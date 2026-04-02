// 'use client';

// import { useState } from 'react';
// import { Box, Toolbar } from '@mui/material';
// import Topbar from './Topbar';
// import Sidebar from './Sidebar';

// export default function SidebarLayout({ children }) {
//   const [open, setOpen] = useState(false);

//   const toggleDrawer = () => {
//     setOpen(!open);
//   };

//   return (
//     <Box sx={{ display: 'flex', height: '100%', overflow: 'hidden' }}>

//       <Topbar toggleDrawer={toggleDrawer} />

//       <Sidebar open={open} toggleDrawer={toggleDrawer} />

//       <Box
//         component="main"
//         sx={{
//           flexGrow: 1,
//           display: 'flex',
//           flexDirection: 'column',
//           overflow: 'hidden', height: '100%',
//         }}
//       >
//         <Toolbar /> {/* pushes content below AppBar */}

//         <Box
//           sx={{
//             flexGrow: 1,
//             p: 0.5,
//             overflow: 'auto',
//           }}
//         >
//           {children}
//         </Box>
//       </Box>

//     </Box>
//   );
// }

// "use client";

// import { useState } from "react";
// import { Box } from "@mui/material";
// import Sidebar from "./Sidebar";
// import Topbar from "./Topbar";

// export default function LayoutWrapper({ children }) {
//   const [open, setOpen] = useState(false);

//   return (
//     <Box sx={{ display: "flex", height: "100vh" }}>

//       {/* Sidebar (overlay mode) */}
//       {open && (
//         <Sidebar open={open} close={() => setOpen(false)} />
//       )}

//       <Box sx={{ flex: 1, display: "flex", flexDirection: "column" }}>
//         <Topbar toggle={() => setOpen(true)} />

//         <Box
//           sx={{
//             flex: 1,
//             p: { xs: 2, md: 4 },
//             width: "100%",              // ✅ IMPORTANT
//             maxWidth: "100%",           // ✅ IMPORTANT
//             background: "#f4f6f8",
//             overflow: "auto",
//           }} 
//         >
//           {children}
//         </Box>
//       </Box>
//     </Box>
//   );
// }

// "use client";

// import { useState } from "react";
// import { Box } from "@mui/material";
// import Sidebar from "./Sidebar";
// import Topbar from "./Topbar";

// export default function LayoutWrapper({ children }) {
//   const [open, setOpen] = useState(false);

//   return (
//     <Box sx={{ minHeight: "100vh", display: "flex", width: "100%" }}>

//       {/* SIDEBAR OVERLAY */}
//       {open && <Sidebar close={() => setOpen(false)} />}

//       {/* MAIN */}
//       <Box sx={{ flex: 1, display: "flex", flexDirection: "column" }}>

//         {/* TOPBAR */}
//         <Topbar toggle={() => setOpen(true)} />

//         {/* CONTENT */}
//         <Box
//           sx={{
//             flex: 1,
//             width: "100%",
//             px: { xs: 2, md: 4 },
//             py: 3,
//             background: "#f4f6f8",
//             overflow: "auto",
//           }}
//         >
//           {children}
//         </Box>
//       </Box>
//     </Box>
//   );
// }

// "use client";

// import { useState } from "react";
// import { Box } from "@mui/material";
// import Sidebar from "./Sidebar";
// import Topbar from "./Topbar";

// export default function LayoutWrapper({ children }) {
//   const [open, setOpen] = useState(false);

//   return (
//     <Box sx={{ display: "flex", height: "100vh", width: "100%" }}>

//       {/* SIDEBAR OVERLAY */}
//       {open && <Sidebar close={() => setOpen(false)} />}

//       {/* MAIN CONTENT */}
//       <Box
//         sx={{
//           flex: 1,
//           display: "flex",
//           flexDirection: "column",
//           width: "100%",
//         }}
//       >
//         {/* TOPBAR */}
//         <Topbar toggle={() => setOpen(true)} />

//         {/* PAGE CONTENT */}
//         <Box
//           sx={{
//             flex: 1,
//             width: "100%",
//             px: { xs: 2, md: 4 },
//             py: 3,
//             overflow: "auto",
//             background: "#f4f6f8",
//           }}
//         >
//           {children}
//         </Box>
//       </Box>
//     </Box>
//   );
// }

"use client";

import { useState } from "react";
import { Box } from "@mui/material";
import Sidebar from "./Sidebar";
import Topbar from "./Topbar";

export default function LayoutWrapper({ children }) {
  const [open, setOpen] = useState(false);

  return (
    <Box
      sx={{
        display: "flex",
        height: "100vh",
        width: "100%",
        position: "relative",
        overflow: "hidden",
      }}
    >

      {/* 🔥 BACKGROUND IMAGE */}
      <Box
        sx={{
          position: "fixed",
          inset: 0,
          backgroundImage: "url('/backgrounds/bg-5.jpg')",
          backgroundSize: "cover",
          backgroundPosition: "center",
          filter: "blur(12px)",   // 🔥 blur effect
          transform: "scale(1.1)", // avoid edges
          zIndex: -2,
        }}
      />

      {/* 🔥 DARK OVERLAY */}
      <Box
        sx={{
          position: "fixed",
          inset: 0,
          background: "rgba(15,23,42,0.75)",
          backdropFilter: "blur(6px)",
          zIndex: -1,
        }}
      />

      {/* SIDEBAR */}
      {open && <Sidebar close={() => setOpen(false)} />}

      {/* MAIN */}
      <Box sx={{ flex: 1, display: "flex", flexDirection: "column" }}>
        <Topbar toggle={() => setOpen(true)} />

        <Box
          sx={{
            flex: 1,
            px: { xs: 2, md: 4 },
            py: 3,
            overflow: "auto",
          }}
        >
          {children}
        </Box>
      </Box>
    </Box>
  );
}