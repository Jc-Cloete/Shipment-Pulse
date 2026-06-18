export type CliEnv = {
  readonly CONVEX_PRODUCTION_DEPLOYMENT?: string;
  readonly CONVEX_STAGING_DEPLOYMENT?: string;
};

export function readCliEnvFromProcess(): CliEnv {
  const productionDeployment = process.env["CONVEX_PRODUCTION_DEPLOYMENT"];
  const stagingDeployment = process.env["CONVEX_STAGING_DEPLOYMENT"];

  return {
    ...(productionDeployment === undefined
      ? {}
      : { CONVEX_PRODUCTION_DEPLOYMENT: productionDeployment }),
    ...(stagingDeployment === undefined ? {} : { CONVEX_STAGING_DEPLOYMENT: stagingDeployment }),
  };
}
