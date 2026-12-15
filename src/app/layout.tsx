import { globalMetaTitle } from "@utils/meta";
import type { Metadata } from "next";
import AppLayout from "@/layouts/AppLayout";

export const metadata: Metadata = {
  title: `${globalMetaTitle}`,
  description:
    "Gannet is an open-source, NetBird-compatible mesh networking platform with a configuration-free peer-to-peer private network and centralized access control.",
};
export default AppLayout;
