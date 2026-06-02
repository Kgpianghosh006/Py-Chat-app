import { Outlet } from "react-router-dom";
import { AppSidebar } from "./AppSidebar";
import { SidebarProvider } from "./ui/sidebar";
import Navbar from "./Navbar";
import { AuthProvider } from "./AuthContext";

const MainLayout = () => {
  return (
    <AuthProvider>
      <SidebarProvider>
        <AppSidebar />
        <main className="w-full h-screen flex flex-col overflow-hidden">
          <Navbar />
          <Outlet />
        </main>
      </SidebarProvider>
    </AuthProvider>
  );
};

export default MainLayout;