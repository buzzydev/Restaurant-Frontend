import AdminSidebar from './AdminSidebar';

export default function AdminLayout({ children }) {
  return (
    <div className="min-h-screen flex flex-col lg:flex-row">
      <AdminSidebar />
      <main className="flex-1 p-4 sm:p-8 max-w-6xl w-full mx-auto flex flex-col gap-6">
        {children}
      </main>
    </div>
  );
}
