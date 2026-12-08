import type { ReactNode } from "react";

interface CommonLayoutProps {
  children: ReactNode;
}

export const CommonLayout = ({ children }: CommonLayoutProps) => {
  return <div>{children}</div>;
};
