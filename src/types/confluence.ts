export interface ConfluenceLinks {
  base?: string;
  webui?: string;
  next?: string;
}

export interface ConfluencePage {
  id?: string;
  spaceId?: string;
  title?: string;
  status?: string;
  createdAt?: string;
  version?: { number?: number; createdAt?: string; authorId?: string };
  _links?: ConfluenceLinks;
}

export interface ConfluencePagesResponse {
  results?: ConfluencePage[];
  _links?: ConfluenceLinks;
}

export interface ConfluenceSpace {
  id?: string;
  key?: string;
  name?: string;
}

export interface ConfluenceSpacesResponse {
  results?: ConfluenceSpace[];
  _links?: ConfluenceLinks;
}
