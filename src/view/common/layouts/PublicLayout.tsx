import { Outlet } from "react-router";

export const PublicLayout = () => (
  <div className="flex min-h-screen">
    <main className="flex-1">
      <Outlet />
    </main>
  </div>
);
