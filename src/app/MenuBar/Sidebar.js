'use client';

import {
  Drawer,
  List,
  ListItemButton,
  ListItemIcon,
  ListItemText,
  Toolbar,
  Box,
  ListItem
} from '@mui/material';

import DashboardIcon from '@mui/icons-material/Dashboard';
import DescriptionIcon from '@mui/icons-material/Description';
import TableChartIcon from '@mui/icons-material/TableChart';
import { useRouter } from 'next/navigation';

export default function Sidebar({ open, toggleDrawer }) {
  const router = useRouter();

  const menuItems = [
    { text: 'Dashboard', icon: <DashboardIcon />, path: '/Dashboard' },
    { text: 'Form', icon: <DescriptionIcon />, path: '/form' },
    { text: 'Form Data', icon: <TableChartIcon />, path: '/formData' },
  ];

  const DrawerList = (
    <Box sx={{ width: 250, mt: '60px', }} role="presentation" onClick={toggleDrawer}>
      <List>
        {menuItems.map((item) => (
          <ListItem key={item.text} disablePadding onClick={() => router.push(item.path)}>
            <ListItemButton>
              <ListItemIcon>{item.icon}</ListItemIcon>
              {open && <ListItemText primary={item.text} />}
            </ListItemButton>
          </ListItem>
        ))}
      </List>
    </Box>
  );

  return (
    <div>
      <Drawer open={open} onClose={toggleDrawer}
        // sx={{
        //   // backgroundColor: '#ababab',
        //   '& .MuiDrawer-paper': {
        //     width: 250,
        //     backgroundColor: '#ababab', // 🔵 Blue background
        //     // color: 'white',
        //   },
        // }} 
        >
        {DrawerList}
      </Drawer>
    </div>
  );
}