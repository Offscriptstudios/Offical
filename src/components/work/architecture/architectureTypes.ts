export type ArchitectureIconKey =
  | "terminal"
  | "shield"
  | "webhook"
  | "database"
  | "document"
  | "layers"
  | "cpu"
  | "check"
  | "calendar"
  | "send"
  | "book"
  | "chart";

export interface ArchitectureStage {
  id: string;
  stage: string;
  title: string;
  shortTitle: string;
  tech: string;
  responsibility: string;
  icon: ArchitectureIconKey;
  outgoingLabel?: string;
}

export interface ProjectArchitectureBlueprint {
  slug: string;
  projectTitle: string;
  flowTitle: string;
  verificationLabel: string;
  stages: ArchitectureStage[];
}
