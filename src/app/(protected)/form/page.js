'use client';

import { useState } from 'react';
import { Box, Paper, TextField, Button, Typography } from '@mui/material';;

export default function FormPage() {

  const [formData, setFormData] = useState({
    name: '',
    email: '',
    position: ''
  });

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const handleSubmit = () => {
    console.log(formData);
    alert('Submitted!');
  };

  return (
    <Box
      sx={{
        height: '100%',
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
        backgroundColor: '#f5f5f5',
      }}
    >
      <Paper
        elevation={4}
        sx={{
          padding: 4,
          width: '25%',
          display: 'flex',
          flexDirection: 'column',
          gap: 3,
        }}
      >
        <Typography variant="h5" textAlign="center">
          Job Application
        </Typography>

        <TextField
          label="name"
          name="name"
          fullWidth
          onChange={handleChange}
        />

        <TextField
          label="email"
          name="email"
          type="email"
          fullWidth
          onChange={handleChange}
        />

        <TextField
          label="position"
          name="position"
          fullWidth
          onChange={handleChange}
        />

        <Button
          variant="contained"
          fullWidth
          onClick={handleSubmit}
        >
          Submit
        </Button>
      </Paper>
    </Box>
  );
}