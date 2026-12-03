import Sidebar from "./Sidebar";

function AppLayout({ children }) {
  return (
    <div className="min-h-screen bg-[#FBF9F5] text-on-surface">
      <Sidebar />

      <main className="ml-64 min-h-screen bg-[#FBF9F5] custom-scrollbar overflow-y-auto">
        {children}
      </main>
    </div>
  );
}

export default AppLayout;