import { Route, Routes } from "react-router";
import { Login } from "./view/pages/public_pages/Login";
import { Recover } from "./view/pages/public_pages/Recover";
import { Error } from "./view/pages/public_pages/Error";

export const Router = () => {
  return (
    <Routes>
      <Route path="login" element={<Login />} />
      <Route path="recover" element={<Recover />} />
      <Route path="*" element={<Error />} />
    </Routes>
  );
};
