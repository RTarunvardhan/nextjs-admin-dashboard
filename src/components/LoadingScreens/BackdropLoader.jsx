"use client";

import { Backdrop, CircularProgress, Typography, Box } from "@mui/material";
import { useLoader } from "./LoaderContext";

export default function BackdropLoader() {
    const { loading } = useLoader();

    if (!loading) return null; // ✅ prevent unnecessary render

    return (
        <Backdrop
            open={loading}
            sx={{
                position: "fixed", // 🔥 IMPORTANT
                top: 0,
                left: 0,
                width: "100vw",   // 🔥 FULL SCREEN
                height: "100vh",  // 🔥 FULL SCREEN
                zIndex: 99999,    // 🔥 FORCE TOP
                color: "#fff",
                flexDirection: "column",
                backgroundColor: "rgba(0,0,0,0.6)", // 🔥 visible overlay
            }}
        >
            <CircularProgress color="inherit" />
            {/* <Box mt={2}>
                <Typography>Loading, please wait...</Typography>
            </Box> */}
        </Backdrop>
    );
}