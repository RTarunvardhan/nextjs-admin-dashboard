// 'use client';

// import {
//   AppBar,
//   Toolbar,
//   Typography,
//   IconButton,
//   Box
// } from '@mui/material';

// import MenuIcon from '@mui/icons-material/Menu';
// import SettingsIcon from '@mui/icons-material/Settings';
// import { logout } from '../../lib/auth';
// import { useRouter } from 'next/navigation';

// export default function Topbar({ toggleDrawer }) {
//   const router = useRouter();

//   const handleLogout = () => {
//     logout();
//     router.replace('/');
//   };

//   return (
//     <AppBar position="fixed" sx={{ zIndex: 1201 }}>
//       <Toolbar sx={{ display: 'flex', justifyContent: 'space-between', backgroundColor: "#010a24" }}>  {/*010a24*/}

//         <Box sx={{ display: 'flex', alignItems: 'left', margin: 0, padding: 0 }}>
//           <IconButton color="inherit" onClick={toggleDrawer} sx={{ color: '#ffffff' }}>
//             <MenuIcon />
//           </IconButton>
//         </Box>

//         <IconButton color="inherit" onClick={handleLogout} sx={{ color: '#ffffff' }}>
//           <SettingsIcon />
//         </IconButton>

//       </Toolbar>
//     </AppBar>
//   );
// }

// "use client";

// import {
//   Box,
//   IconButton,
//   InputBase,
//   Button,
// } from "@mui/material";

// import { Menu } from "@mui/icons-material";
// import { useRouter } from "next/navigation";

// export default function Topbar({ toggle }) {
//   const router = useRouter();

//   const handleLogout = () => {
//     // 🧠 Clear auth (if you have)
//     localStorage.clear();

//     // 🔁 Redirect to login page
//     router.push("/");
//   };

//   return (
//     <Box
//       sx={{
//         px: 2,
//         py: 1,
//         display: "flex",
//         justifyContent: "space-between",
//         alignItems: "center",
//         backdropFilter: "blur(10px)",
//         background: "rgba(0,0,0,0.4)",
//         color: "#fff",
//       }}
//     >
//       {/* MENU BUTTON */}
//       <IconButton onClick={toggle} sx={{ color: "#fff" }}>
//         <Menu />
//       </IconButton>

//       {/* RIGHT SIDE */}
//       <Box display="flex" alignItems="center" gap={2}>
//         <InputBase
//           placeholder="Search..."
//           sx={{
//             px: 2,
//             py: 0.5,
//             borderRadius: 2,
//             background: "#fff",
//           }}
//         />

//         {/* 🔥 LOGOUT BUTTON */}
//         <Button
//           variant="contained"
//           onClick={handleLogout}
//           sx={{
//             background: "linear-gradient(135deg,#ff416c,#ff4b2b)",
//             borderRadius: 2,
//             textTransform: "none",
//             fontWeight: "bold",
//           }}
//         >
//           Logout
//         </Button>
//       </Box>
//     </Box>
//   );
// }

// "use client";

// import { Box, IconButton, InputBase, Button } from "@mui/material";
// import { Menu } from "@mui/icons-material";
// import { useRouter } from "next/navigation";

// export default function Topbar({ toggle }) {
//   const router = useRouter();

//   return (
//     <Box
//       sx={{
//         position: "sticky",
//         top: 0,
//         zIndex: 100,
//         px: 3,
//         py: 1.5,
//         display: "flex",
//         justifyContent: "space-between",
//         alignItems: "center",
//         background: "#ffffff",
//         boxShadow: "0 2px 10px rgba(0,0,0,0.08)",
//       }}
//     >
//       <IconButton onClick={toggle}>
//         <Menu />
//       </IconButton>

//       <Box display="flex" alignItems="center" gap={2}>
//         <InputBase
//           placeholder="Search..."
//           sx={{
//             px: 2,
//             py: 0.5,
//             borderRadius: 2,
//             background: "#f1f5f9",
//             width: 200,
//           }}
//         />

//         <Button
//           variant="contained"
//           onClick={() => router.push("/")}
//           sx={{
//             background: "linear-gradient(135deg,#ff416c,#ff4b2b)",
//             borderRadius: 2,
//             textTransform: "none",
//           }}
//         >
//           Logout
//         </Button>
//       </Box>
//     </Box>
//   );
// }

"use client";

import { Box, InputBase, IconButton, Button } from "@mui/material";
import { Menu } from "@mui/icons-material";
import { useRouter } from "next/navigation";

export default function Topbar({ toggle }) {
  const router = useRouter();

  return (
    <Box
      sx={{
        height: 64,
        px: 3,
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",

        // 🔥 GLASS EFFECT
        background: "rgba(255,255,255,0.05)",
        backdropFilter: "blur(12px)",
        borderBottom: "1px solid rgba(255,255,255,0.1)",
      }}
    >
      {/* Left */}
      <IconButton onClick={toggle} sx={{ color: "#fff" }}>
        <Menu />
      </IconButton>

      {/* Right */}
      <Box sx={{ display: "flex", gap: 2, alignItems: "center" }}>
        <InputBase
          placeholder="Search..."
          sx={{
            px: 2,
            py: 0.5,
            borderRadius: 2,
            bgcolor: "#1f2937",
            color: "#fff",
            width: 220,
          }}
        />

        <Button
          onClick={() => router.push("/")}
          sx={{
            bgcolor: "#ef4444",
            color: "#fff",
            borderRadius: 2,
            textTransform: "none",
            "&:hover": { bgcolor: "#dc2626" },
          }}
        >
          Logout
        </Button>
      </Box>
    </Box>
  );
}