"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { users } from "../data/users";
import { login, getUser } from "../lib/auth";
// import { TextField, Button } from '@mui/material';
import { Box, Paper, TextField, Button, Typography } from "@mui/material";

export default function SignIn() {
  const router = useRouter();

  const [form, setForm] = useState({
    username: "",
    password: "",
  });

  const handleChange = (e) => {
    setForm({
      ...form,
      [e.target.name]: e.target.value,
    });
  };

  const handleLogin = () => {
    const user = users.find(
      (u) => u.username === form.username && u.password === form.password
    );

    if (user) {
      login(user.username);
      router.push("/Dashboard"); // navigate to dashboard
    } else {
      alert("Invalid credentials");
    }
  };

  useEffect(() => {
    const user = getUser();
    if (user) {
      router.push("/");
    }
  }, []);

  const handleKeyDown = (e) => {
    if (e.key === "Enter") {
      handleLogin();
    }
  };

  return (
    <Box
      sx={{
        height: "100vh",
        display: "flex",
        justifyContent: "center",
        alignItems: "center",
        backgroundColor: "#f5f5f5",
      }}
    >
      <Paper
        elevation={4}
        onKeyDown={handleKeyDown} 
        sx={{
          padding: 4,
          // width: "25%",
          width: { xs: "90%", sm: "400px" },
          display: "flex",
          flexDirection: "column",
          gap: 3,
        }}
      >
        <Typography variant="h5" textAlign="center">
          Sign In
        </Typography>

        <TextField
          label="Username"
          name="username"
          fullWidth
          onChange={handleChange}
        //   onKeyDown={handleKeyDown}
        />

        <TextField
          label="Password"
          name="password"
          type="password"
          fullWidth
          onChange={handleChange}
        //   onKeyDown={handleKeyDown}
        />

        <Button
          variant="contained"
          fullWidth
          onClick={handleLogin}
          type="submit"
        >
          Sign In
        </Button>
      </Paper>
    </Box>
  );
}
