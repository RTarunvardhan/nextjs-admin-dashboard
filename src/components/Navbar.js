'use client';

import Link from 'next/link';

export default function Navbar() {
  return (
    <div style={{ padding: 20, background: '#1976d2', color: 'white' }}>
      <Link href="/" style={{ marginRight: 20, color: 'white' }}>SignIn</Link>
      <Link href="/form" style={{ marginRight: 20, color: 'white' }}>Form</Link>
      <Link href="/formData" style={{ color: 'white' }}>Form Data</Link>
      {/* <Link href="/signIn" style={{ marginLeft: 20, color: 'white' }}>SignIn</Link> */}
      <Link href="/Dashboard" style={{ marginLeft: 20, color: 'white' }}>Dashboard</Link>
    </div>
  );
}