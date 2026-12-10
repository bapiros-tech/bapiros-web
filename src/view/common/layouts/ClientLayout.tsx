import { Outlet } from "react-router";
import { AccountBar } from "../components/AccountBar";

export const ClientLayout = () => (
  <div className="flex min-h-screen flex-col">
    <AccountBar />
    <main className="container-page flex-1 py-8">
      <Outlet />
    </main>
  </div>
);
