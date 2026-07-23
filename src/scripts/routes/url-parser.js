function extractPathnameSegments(path) {
  const splitUrl = path.split("/").filter(Boolean);
  return {
    resource: splitUrl[0] || null,
    id: splitUrl[1] || null,
  };
}

function constructRouteFromSegments(pathSegments) {
  let pathname = "";

  if (pathSegments.resource) pathname += `/${pathSegments.resource}`;
  if (pathSegments.id) pathname += "/:id";

  return pathname || "/";
}

export function getActivePathname() {
  let hash = window.location.hash.replace(/^#/, "").trim().toLowerCase();

  if (!hash || hash === "") return "/";
  if (hash.endsWith("/") && hash !== "/") hash = hash.slice(0, -1);

  return hash;
}

export function getActiveRoute() {
  const pathname = getActivePathname();
  const urlSegments = extractPathnameSegments(pathname);
  return constructRouteFromSegments(urlSegments);
}

export function parseActivePathname() {
  const pathname = getActivePathname();
  return extractPathnameSegments(pathname);
}

export function getRoute(pathname) {
  const urlSegments = extractPathnameSegments(pathname);
  return constructRouteFromSegments(urlSegments);
}

export function parsePathname(pathname) {
  return extractPathnameSegments(pathname);
}
