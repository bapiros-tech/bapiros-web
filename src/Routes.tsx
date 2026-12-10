import { Route, Routes } from "react-router";

import { AdminGuard } from "./core/utils/guards/admin.guard";
import { CommonGuard } from "./core/utils/guards/common.guard";
import { PublicGuard } from "./core/utils/guards/public.guard";

import { PublicLayout } from "./view/common/layouts/PublicLayout";
import { AdminLayout } from "./view/common/layouts/AdminLayout";
import { ClientLayout } from "./view/common/layouts/ClientLayout";
import { LandingLayout } from "./view/common/layouts/LandingLayout";

import { Landing } from "./view/pages/public_pages/Landing";
import { Login } from "./view/pages/public_pages/Login";
import { Register } from "./view/pages/public_pages/Register";
import { Recover } from "./view/pages/public_pages/Recover";
import { Error } from "./view/pages/public_pages/Error";

import { Home as AdminHome } from "./view/pages/admin_pages/Home";
import { Home as ClientHome } from "./view/pages/client_pages/Home";

// Guards are layout routes: PublicGuard (signed-out only), CommonGuard (any signed-in user),
// AdminGuard (admins only). See src/core/utils/guards.
export const Router = () => (
  <Routes>
    <Route path="/" element={<LandingLayout />}>
      <Route index element={<Landing />} />
    </Route>

    <Route element={<PublicGuard />}>
      <Route element={<PublicLayout />}>
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="/recover" element={<Recover />} />
      </Route>
    </Route>

    <Route element={<AdminGuard />}>
      <Route path="/admin" element={<AdminLayout />}>
        <Route index element={<AdminHome />} />
      </Route>
    </Route>

    <Route element={<CommonGuard />}>
      <Route path="/app" element={<ClientLayout />}>
        <Route index element={<ClientHome />} />
      </Route>
    </Route>

    <Route path="/forbidden" element={<Error />} />
    <Route path="*" element={<Error />} />
  </Routes>
);
