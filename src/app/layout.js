// import Providers from './providers';
// export const metadata = {
//   title: 'Full Stack GraphQL App',
//   description: 'Next + Node + GraphQL',
// };

// export default function RootLayout({ children }) {
//   return (
//     <html lang="en" style={{ height: '100%' }}>
//       <body style={{ height: '100%', margin: 0 }}>
//         <Providers>
//           {children}
//         </Providers>
//       </body>
//     </html>
//   );
// }

import Providers from "./providers";

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}