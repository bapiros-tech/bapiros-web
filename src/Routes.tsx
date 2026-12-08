import { Route, Routes } from "react-router";

import { PublicLayout } from "./view/common/layouts/PublicLayout";
import { AdminLayout } from "./view/common/layouts/AdminLayout";
import { ClientLayout } from "./view/common/layouts/ClientLayout";
import { LandingLayout } from "./view/common/layouts/LandingLayout";

import { Landing } from "./view/pages/public_pages/Landing";
import { Login } from "./view/pages/public_pages/Login";
import { Recover } from "./view/pages/public_pages/Recover";
import { Error } from "./view/pages/public_pages/Error";

import { Home as AdminHome } from "./view/pages/admin_pages/Home";
import { Home as ClientHome } from "./view/pages/client_pages/Home";

export const Router = () => (
  <Routes>
    <Route path="/" element={<LandingLayout />}>
      <Route index element={<Landing />} />
    </Route>

    <Route element={<PublicLayout />}>
      <Route path="/login" element={<Login />} />
      <Route path="/recover" element={<Recover />} />
    </Route>

    <Route path="/admin" element={<AdminLayout />}>
      <Route index element={<AdminHome />} />
    </Route>

    <Route path="/app" element={<ClientLayout />}>
      <Route index element={<ClientHome />} />
    </Route>

    <Route path="/forbidden" element={<Error />} />
    <Route path="*" element={<Error />} />
  </Routes>
);
