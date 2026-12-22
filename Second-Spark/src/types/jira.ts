// Wire fields remain optional until verified against live Jira responses.
export interface AdfNode {
  type?: string;
  version?: number;
  text?: string;
  attrs?: Record<string, unknown>;
  marks?: AdfNode[];
  content?: AdfNode[];
}
export type ADFNode = AdfNode;

export interface JiraUser {
  accountId?: string;
  displayName?: string;
}

export interface JiraStatus {
  id?: string;
  name?: string;
  statusCategory?: { key?: string; name?: string };
}

export interface JiraComponent {
  id?: string;
  name?: string;
}

export interface JiraProject {
  id?: string;
  key?: string;
  name?: string;
  issueTypes?: JiraIssueType[];
}

export interface JiraIssueType {
  id?: string;
  name?: string;
  subtask?: boolean;
}

export interface JiraLinkType {
  id?: string;
  name?: string;
  inward?: string;
  outward?: string;
}

export interface JiraIssueLink {
  id?: string;
  type?: JiraLinkType;
  inwardIssue?: JiraIssue;
  outwardIssue?: JiraIssue;
}

export interface JiraChangelogItem {
  field?: string;
  fieldId?: string;
  from?: string | null;
  fromString?: string | null;
  to?: string | null;
  toString?: string | null;
}

export interface JiraChangelogHistory {
  id?: string;
  created?: string;
  author?: JiraUser;
  items?: JiraChangelogItem[];
}

export interface JiraChangelog {
  histories?: JiraChangelogHistory[];
  values?: JiraChangelogHistory[];
  startAt?: number;
  total?: number;
  isLast?: boolean;
}

export interface JiraIssueFields {
  summary?: string;
  description?: AdfNode | string | null;
  status?: JiraStatus;
  resolution?: { name?: string } | null;
  resolutiondate?: string | null;
  created?: string;
  updated?: string;
  project?: JiraProject;
  labels?: string[];
  components?: JiraComponent[];
  issuetype?: JiraIssueType;
  issuelinks?: JiraIssueLink[];
  assignee?: JiraUser | null;
  reporter?: JiraUser | null;
  creator?: JiraUser;
}

export interface JiraIssue {
  id?: string;
  key?: string;
  self?: string;
  fields?: JiraIssueFields;
  changelog?: JiraChangelog;
}

export interface JiraSearchResponse {
  issues?: JiraIssue[];
  nextPageToken?: string;
  isLast?: boolean;
}

export interface JiraTransition {
  id?: string;
  name?: string;
  to?: JiraStatus;
  fields?: { resolution?: { allowedValues?: { id?: string; name?: string }[] } };
}

export interface JiraCreateMeta {
  issueTypes?: JiraIssueType[];
  values?: JiraIssueType[];
  projects?: JiraProject[];
  startAt?: number;
  total?: number;
}

export interface JiraTransitionsResponse {
  transitions?: JiraTransition[];
}

export interface JiraLinkTypesResponse {
  issueLinkTypes?: JiraLinkType[];
}
