import { appEnvSchema, type AppEnv } from "./app-env.js";
import { envMatrix, type EnvVariableDefinition } from "./env-matrix.js";

export type RawEnv = Record<string, string | undefined>;

export type ValidatedBaseEnv = {
  readonly appEnv: AppEnv;
};

export function validateBaseEnv(rawEnv: RawEnv): ValidatedBaseEnv {
  const appEnv = appEnvSchema.parse(rawEnv["APP_ENV"]);
  return { appEnv };
}

export function missingRequiredVariables(rawEnv: RawEnv, appEnv: AppEnv): readonly string[] {
  const definitions: readonly EnvVariableDefinition[] = envMatrix;

  return definitions
    .filter((definition) => definition.requiredIn.includes(appEnv))
    .filter((definition) => !definition.optional)
    .filter((definition) => rawEnv[definition.name] === undefined || rawEnv[definition.name] === "")
    .map((definition) => definition.name);
}

export function requireNoMissingVariables(rawEnv: RawEnv): void {
  const { appEnv } = validateBaseEnv(rawEnv);
  const missing = missingRequiredVariables(rawEnv, appEnv);

  if (missing.length > 0) {
    throw new Error(`Missing required config: ${missing.join(", ")}`);
  }
}
