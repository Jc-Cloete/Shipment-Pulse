import { internalMutation } from "../_generated/server.js";
import { readAppEnvFromProcess } from "../env.js";
import { ensureUserForIdentity } from "../model/users.js";
import type { Doc, Id } from "../_generated/dataModel.js";
import type { MutationCtx } from "../_generated/server.js";

const testUserA = {
  externalAuthProvider: "test",
  externalAuthId: "test-user-a",
  email: "test-user-a@example.test",
  displayName: "Test User A",
} as const;

const testUserB = {
  externalAuthProvider: "test",
  externalAuthId: "test-user-b",
  email: "test-user-b@example.test",
  displayName: "Test User B",
} as const;

const seedProjects = [
  {
    name: "Agent starter active project",
    description: "A deterministic active project for local and test workflows.",
    status: "active",
  },
  {
    name: "Agent starter archived project",
    description: "A deterministic archived project for ownership and empty-state checks.",
    status: "archived",
  },
] as const;

export const seedLocalData = internalMutation({
  args: {},
  handler: async (ctx) => {
    assertLocalOrTestEnvironment();

    const userAId = await ensureUserForIdentity(ctx, testUserA);
    await ensureUserForIdentity(ctx, testUserB);

    for (const project of seedProjects) {
      await ensureSeedProject(ctx, userAId, project);
    }

    return { seeded: true };
  },
});

async function ensureSeedProject(
  ctx: MutationCtx,
  ownerUserId: Id<"users">,
  input: (typeof seedProjects)[number],
): Promise<Id<"projects">> {
  const existingProject = await findSeedProject(ctx, ownerUserId, input.name, input.status);

  if (existingProject !== null) {
    return existingProject._id;
  }

  const timestampMs = Date.now();

  return await ctx.db.insert("projects", {
    ownerUserId,
    name: input.name,
    description: input.description,
    status: input.status,
    createdAt: timestampMs,
    updatedAt: timestampMs,
  });
}

async function findSeedProject(
  ctx: MutationCtx,
  ownerUserId: Id<"users">,
  name: string,
  status: Doc<"projects">["status"],
): Promise<Doc<"projects"> | null> {
  const projects = await ctx.db
    .query("projects")
    .withIndex("by_owner_status_updatedAt", (query) =>
      query.eq("ownerUserId", ownerUserId).eq("status", status),
    )
    .collect();

  return projects.find((project) => project.name === name) ?? null;
}

function assertLocalOrTestEnvironment(): void {
  const appEnv = readAppEnvFromProcess();

  if (appEnv !== "local" && appEnv !== "test") {
    throw new Error("Seed data is only available in local/test environments");
  }
}
