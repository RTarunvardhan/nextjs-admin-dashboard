// "use client";

// import { ApolloProvider } from "@apollo/client/react";
// import client from "../lib/apolloClient";
// import { AppRouterCacheProvider } from "@mui/material-nextjs/v14-appRouter";
// import { ThemeProvider, CssBaseline, createTheme } from "@mui/material";

// import { LoaderProvider } from "../components/LoadingScreens/LoaderContext";
// import BackdropLoader from "../components/LoadingScreens/BackdropLoader";

// const theme = createTheme();

// export default function Providers({ children }) {
//   return (
//     <AppRouterCacheProvider>
//       <ThemeProvider theme={theme}>
//         <CssBaseline />

//         <LoaderProvider>
//           <BackdropLoader /> {/* 🔥 GLOBAL BLOCKING LOADER */}
//           <ApolloProvider client={client}>{children}</ApolloProvider>
//         </LoaderProvider>
//       </ThemeProvider>
//     </AppRouterCacheProvider>
//   );
// }


"use client";

import { ThemeProvider, CssBaseline, createTheme } from "@mui/material";
import { AppRouterCacheProvider } from "@mui/material-nextjs/v14-appRouter";

const theme = createTheme({
  // palette: {
  //   mode: "dark", // ✅ force consistent rendering
  // },
});

export default function Providers({ children }) {
  return (
    <AppRouterCacheProvider>
      <ThemeProvider theme={theme}>
        <CssBaseline />
        {children}
      </ThemeProvider>
    </AppRouterCacheProvider>
  );
}