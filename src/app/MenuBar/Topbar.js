'use client';

import {
  AppBar,
  Toolbar,
  Typography,
  IconButton,
  Box
} from '@mui/material';

import MenuIcon from '@mui/icons-material/Menu';
import SettingsIcon from '@mui/icons-material/Settings';
import { logout } from '../../lib/auth';
import { useRouter } from 'next/navigation';

export default function Topbar({ toggleDrawer }) {
  const router = useRouter();

  const handleLogout = () => {
    logout();
    router.replace('/');
  };

  return (
    <AppBar position="fixed" sx={{ zIndex: 1201 }}>
      <Toolbar sx={{ display: 'flex', justifyContent: 'space-between', backgroundColor: "#010a24" }}>  {/*010a24*/}

        <Box sx={{ display: 'flex', alignItems: 'left', margin: 0, padding: 0 }}>
          <IconButton color="inherit" onClick={toggleDrawer} sx={{ color: '#ffffff' }}>
            <MenuIcon />
          </IconButton>
        </Box>

        <IconButton color="inherit" onClick={handleLogout} sx={{ color: '#ffffff' }}>
          <SettingsIcon />
        </IconButton>

      </Toolbar>
    </AppBar>
  );
}