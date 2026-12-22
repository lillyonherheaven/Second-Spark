import type { ProjectSettings } from "../types/domain";
import type { JiraIssueType } from "../types/jira";
import type { FieldErrors } from "../types/errors";

export const DEFAULT_DORMANT_DAYS = 180;
export const validProject = (key: unknown): key is string =>
  typeof key === "string" && /^[A-Z][A-Z0-9_]{1,9}$/.test(key);
export const validTypeId = (id: unknown): id is string =>
  typeof id === "string" && /^\d{1,10}$/.test(id);

export function taskTypeId(types: readonly JiraIssueType[]) {
  return types.find(t => t.name === "Task" && !t.subtask && validTypeId(t.id))?.id;
}

export const issueSummary = (title: string) => ("Revisit: " + title).slice(0, 240);

export function destination(source: string, settings?: Omit<ProjectSettings, "projectKey">) {
  const config = settings?.followUp;
  return {
    projectKey: config?.targetProjectKey ?? config?.projectKey ?? source,
    issueTypeId: config?.issueTypeId ?? settings?.followUpIssueTypeId ?? "",
    linkTypeName: config?.linkTypeName ?? settings?.linkTypeName ?? "Relates",
  };
}

export function settingsErrors(settings: ProjectSettings): FieldErrors {
  const errors: FieldErrors = {};
  const { projectKey, issueTypeId, linkTypeName } = destination(settings.projectKey, settings);
  if (!validProject(settings.projectKey)) errors.projectKey = "Choose a valid source project.";
  if (!validProject(projectKey)) errors.targetProjectKey = "Choose a Jira project.";
  if (!validTypeId(issueTypeId)) errors.issueTypeId = "Choose an issue type.";
  if (typeof linkTypeName !== "string" || !linkTypeName.trim() || linkTypeName.length > 128) {
    errors.linkTypeName = "Choose a symmetric link type.";
  }
  if (!Number.isInteger(settings.dormantDays) || settings.dormantDays < 30 || settings.dormantDays > 720) {
    errors.dormantDays = "Enter a whole number from 30 to 720.";
  }
  if (settings.confluenceSpaceId !== undefined && !/^\d{1,20}$/.test(settings.confluenceSpaceId)) {
    errors.confluenceSpaceId = "Choose a Confluence space or Jira-only mode.";
  }
  return errors;
}
