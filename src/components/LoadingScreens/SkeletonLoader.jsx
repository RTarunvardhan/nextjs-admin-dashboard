"use client";

import { Skeleton, Box } from "@mui/material";

export default function SkeletonTable() {
    return (
        <Box p={2}>
            {Array.from({ length: 8 }).map((_, i) => (
                <Skeleton
                    key={i}
                    variant="rectangular"
                    height={40}
                    sx={{ mb: 1 }}
                />
            ))}
        </Box>
    );
}