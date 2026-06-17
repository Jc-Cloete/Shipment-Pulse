/* eslint-disable */
/**
 * Generated `api` utility.
 *
 * THIS CODE IS AUTOMATICALLY GENERATED.
 *
 * To regenerate, run `npx convex dev`.
 * @module
 */

import type * as env from "../env.js";
import type * as internal_seed from "../internal/seed.js";
import type * as model_projects from "../model/projects.js";
import type * as model_shipments from "../model/shipments.js";
import type * as model_users from "../model/users.js";
import type * as projects from "../projects.js";
import type * as shipments from "../shipments.js";
import type * as users from "../users.js";
import type * as validators_projects from "../validators/projects.js";
import type * as validators_shipments from "../validators/shipments.js";
import type * as validators_users from "../validators/users.js";

import type {
  ApiFromModules,
  FilterApi,
  FunctionReference,
} from "convex/server";

declare const fullApi: ApiFromModules<{
  env: typeof env;
  "internal/seed": typeof internal_seed;
  "model/projects": typeof model_projects;
  "model/shipments": typeof model_shipments;
  "model/users": typeof model_users;
  projects: typeof projects;
  shipments: typeof shipments;
  users: typeof users;
  "validators/projects": typeof validators_projects;
  "validators/shipments": typeof validators_shipments;
  "validators/users": typeof validators_users;
}>;

/**
 * A utility for referencing Convex functions in your app's public API.
 *
 * Usage:
 * ```js
 * const myFunctionReference = api.myModule.myFunction;
 * ```
 */
export declare const api: FilterApi<
  typeof fullApi,
  FunctionReference<any, "public">
>;

/**
 * A utility for referencing Convex functions in your app's internal API.
 *
 * Usage:
 * ```js
 * const myFunctionReference = internal.myModule.myFunction;
 * ```
 */
export declare const internal: FilterApi<
  typeof fullApi,
  FunctionReference<any, "internal">
>;

export declare const components: {};
