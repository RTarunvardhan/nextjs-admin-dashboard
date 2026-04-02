// import SidebarLayout from '../MenuBar/SidebarLayout';
// import ProtectedRoute from '../../components/ProtectedRoute';

// export default function ProtectedLayout({ children }) {
//   return (
//     <ProtectedRoute>
//       <SidebarLayout>
//         {children}
//       </SidebarLayout>
//     </ProtectedRoute>
//   );
// }

"use client";

import LayoutWrapper from "../MenuBar/SidebarLayout";

export default function ProtectedLayout({ children }) {
  return <LayoutWrapper>{children}</LayoutWrapper>;
}