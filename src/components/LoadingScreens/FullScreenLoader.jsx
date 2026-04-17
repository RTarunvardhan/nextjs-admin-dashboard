"use client";

import { Backdrop, CircularProgress, Typography, Box } from "@mui/material";

export default function PageLoader({ open }) {
    console.log("open 1: ", open);
    if (!open) return null;
    console.log("open 2: ", open);

    return (
        <Backdrop
            open={open}
            sx={{
                position: "fixed",
                top: 0,
                left: 0,
                width: "100vw",
                height: "100vh",
                zIndex: 99999,
                color: "#fff",
                flexDirection: "column",
                // backgroundColor: "rgba(0,0,0,0.6)",
                backgroundColor: "rgb(120, 120, 120, 0.8)",
                backdropFilter: "blur(10px)",
            }}
        >
            <CircularProgress color="inherit" />
        </Backdrop>
    );
}