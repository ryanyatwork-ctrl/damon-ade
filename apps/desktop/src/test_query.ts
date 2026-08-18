import { localDb } from "./main/lib/local-db";
import { projects, workspaces } from "../../../packages/local-db/src/schema/schema";
import { isNotNull, isNull } from "drizzle-orm";

console.log("Querying projects via Drizzle in desktop app...");
try {
  const activeProjects = localDb
    .select()
    .from(projects)
    .where(isNotNull(projects.tabOrder))
    .all();
  console.log("Projects found:", activeProjects.length);
  console.log(JSON.stringify(activeProjects, null, 2));
} catch (e) {
  console.error("Failed to query projects:", e);
}

console.log("\nQuerying workspaces via Drizzle in desktop app...");
try {
  const allWorkspaces = localDb
    .select()
    .from(workspaces)
    .where(isNull(workspaces.deletingAt))
    .all();
  console.log("Workspaces found:", allWorkspaces.length);
  console.log(JSON.stringify(allWorkspaces, null, 2));
} catch (e) {
  console.error("Failed to query workspaces:", e);
}

process.exit(0);
