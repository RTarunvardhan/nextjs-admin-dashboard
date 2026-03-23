'use client';

import { useState } from 'react';
import { Box, Toolbar } from '@mui/material';
import Topbar from './Topbar';
import Sidebar from './Sidebar';

export default function SidebarLayout({ children }) {
  const [open, setOpen] = useState(false);

  const toggleDrawer = () => {
    setOpen(!open);
  };

  return (
    <Box sx={{ display: 'flex', height: '100%', overflow: 'hidden' }}>

      <Topbar toggleDrawer={toggleDrawer} />

      <Sidebar open={open} toggleDrawer={toggleDrawer} />

      <Box
        component="main"
        sx={{
          flexGrow: 1,
          display: 'flex',
          flexDirection: 'column',
          overflow: 'hidden', height: '100%',
        }}
      >
        <Toolbar /> {/* pushes content below AppBar */}

        <Box
          sx={{
            flexGrow: 1,
            p: 0.5,
            overflow: 'auto',
          }}
        >
          {children}
        </Box>
      </Box>

    </Box>
  );
}