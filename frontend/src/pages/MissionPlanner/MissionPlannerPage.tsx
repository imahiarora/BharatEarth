import { useMemo, useState } from "react";
import { motion } from "framer-motion";
import { Target } from "lucide-react";
import { PageContainer } from "@/layout/PageContainer";
import { PageLoader } from "@/components/feedback/PageLoader";
import { EmptyState } from "@/components/ui";
import { staggerContainer } from "@/components/motion/variants";
import { useProjects } from "@/mission/hooks/useProjects";
import { useRegions } from "@/twin/hooks/useRegions";
import { FilterBar } from "@/mission/components/FilterBar";
import { ProjectCard } from "@/mission/components/ProjectCard";
import { ConfigurationPanel } from "@/mission/components/ConfigurationPanel";
import type { Project, ProjectStatus, ProjectType } from "@/mission/types";

export function MissionPlannerPage() {
  const projectsQuery = useProjects();
  const regionsQuery = useRegions();

  const [activeType, setActiveType] = useState<ProjectType | null>(null);
  const [activeStatus, setActiveStatus] = useState<ProjectStatus | null>(null);
  const [selectedProject, setSelectedProject] = useState<Project | null>(null);
  const [isCreating, setIsCreating] = useState(false);

  const regions = useMemo(() => regionsQuery.data ?? [], [regionsQuery.data]);
  const regionNameById = useMemo(() => new Map(regions.map((r) => [r.id, r.name])), [regions]);

  const projects = useMemo(() => projectsQuery.data ?? [], [projectsQuery.data]);
  const filteredProjects = useMemo(
    () =>
      projects.filter(
        (project) =>
          (!activeType || project.type === activeType) && (!activeStatus || project.status === activeStatus)
      ),
    [projects, activeType, activeStatus]
  );

  const closePanel = () => {
    setSelectedProject(null);
    setIsCreating(false);
  };

  const handleSaved = () => {
    closePanel();
    void projectsQuery.refetch();
  };

  if (projectsQuery.isLoading || regionsQuery.isLoading) {
    return (
      <PageContainer eyebrow="Infrastructure Planning" title="Mission Planner">
        <PageLoader label="Loading missions" />
      </PageContainer>
    );
  }

  return (
    <PageContainer
      eyebrow="Infrastructure Planning"
      title="Mission Planner"
      description="Track and configure India's infrastructure projects — metros, airports, dams, solar farms, smart cities, hospitals and highways — end to end against the live twin."
    >
      <FilterBar
        activeType={activeType}
        activeStatus={activeStatus}
        onTypeChange={setActiveType}
        onStatusChange={setActiveStatus}
        onCreate={() => setIsCreating(true)}
      />

      {filteredProjects.length === 0 ? (
        <EmptyState
          icon={Target}
          eyebrow={projects.length === 0 ? "No Missions Yet" : "No Matches"}
          title={
            projects.length === 0
              ? "No infrastructure projects tracked yet"
              : "No missions match these filters"
          }
          description={
            projects.length === 0
              ? "Create the first mission to start tracking infrastructure projects across the twin."
              : "Try clearing a filter to see more missions."
          }
        />
      ) : (
        <motion.div
          initial="initial"
          animate="animate"
          variants={staggerContainer}
          className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3"
        >
          {filteredProjects.map((project) => (
            <ProjectCard
              key={project.id}
              project={project}
              regionName={regionNameById.get(project.regionId)}
              onSelect={() => setSelectedProject(project)}
            />
          ))}
        </motion.div>
      )}

      <ConfigurationPanel
        project={selectedProject}
        isCreating={isCreating}
        regions={regions}
        onClose={closePanel}
        onSaved={handleSaved}
        onDeleted={handleSaved}
      />
    </PageContainer>
  );
}
