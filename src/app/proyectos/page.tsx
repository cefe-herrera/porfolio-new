import type { Metadata } from "next";
import { ProjectsPage } from "@/components/pages/ProjectsPage";
import { ui } from "@/content/ui";

export const metadata: Metadata = {
  title: ui.es.projectsPage.title,
  description: ui.es.projectsPage.description,
};

export default function Page() {
  return <ProjectsPage />;
}
