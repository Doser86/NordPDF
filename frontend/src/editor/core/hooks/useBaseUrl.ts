import { useAppConfig } from "@editor/contexts/AppConfigContext";

export const useBaseUrl = (): string => {
  const { config } = useAppConfig();
  return config?.baseUrl || "http://localhost:8080";
};
