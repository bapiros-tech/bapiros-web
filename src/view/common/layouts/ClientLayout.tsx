import { Outlet } from "react-router";

export const ClientLayout = () => (
  <div className="flex min-h-screen">
    <aside>placeholder</aside>
    <main className="flex-1">
      <Outlet />
    </main>
  </div>
);
