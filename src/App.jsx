import React, { Suspense, lazy } from 'react';
import { usePath } from './router.js';
import StudentApp from './student/StudentApp.jsx';

const AdminApp = lazy(() => import('./admin/AdminApp.jsx'));

export default function App() {
  const path = usePath();
  if (path.startsWith('/admin')) {
    return (
      <Suspense fallback={<div className="page" style={{ justifyContent: 'center' }}><div className="spinner dark" /></div>}>
        <AdminApp path={path} />
      </Suspense>
    );
  }
  const m = path.match(/^\/s\/([A-Za-z0-9_-]{16,64})/);
  return <StudentApp token={m ? m[1] : null} key={m ? m[1] : 'home'} />;
}
