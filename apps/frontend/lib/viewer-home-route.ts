export const VIEWER_HOME_RESOLVER_HREF = "/home";

type ViewerHomeHrefInput = {
  isAuthenticated: boolean;
  username: string | undefined;
};

export function getViewerHomeHref({
  isAuthenticated,
  username,
}: ViewerHomeHrefInput) {
  if (!isAuthenticated) {
    return VIEWER_HOME_RESOLVER_HREF;
  }

  return getProfileHref(username) ?? VIEWER_HOME_RESOLVER_HREF;
}

export function getProfileHref(username: string | undefined) {
  if (!username) {
    return null;
  }

  const normalizedUsername = username.startsWith("@")
    ? username.slice(1)
    : username;
  if (!normalizedUsername) {
    return null;
  }

  return `/@${encodeURIComponent(normalizedUsername)}`;
}
