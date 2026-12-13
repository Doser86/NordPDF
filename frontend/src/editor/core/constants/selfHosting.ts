import { DOWNLOAD_URLS } from "@editor/constants/downloads";

export type DockerImageTag = "latest" | "latest-fat" | "latest-ultra-lite";

export const DOCKER_IMAGE = "nordpdf/nordpdf";

/** `env` adds settings the server starts with, such as a licence key. */
export const dockerRunCommand = (
  tag: DockerImageTag = "latest",
  env: Record<string, string> = {},
) =>
  [
    "docker run -d --name nordpdf -p 8080:8080 \\",
    "  -v ./nordpdf-data:/configs \\",
    ...Object.entries(env).map(([name, value]) => `  -e ${name}=${value} \\`),
    `  ${DOCKER_IMAGE}:${tag}`,
  ].join("\n");

export const DOCKER_COMPOSE_FILE = `# Save as docker-compose.yml, then run: docker compose up -d
services:
  nordpdf:
    image: ${DOCKER_IMAGE}:latest
    ports:
      - "8080:8080"
    volumes:
      - ./nordpdf-data:/configs
    restart: unless-stopped`;

export const HELM_INSTALL_COMMAND = `helm repo add nordpdf https://github.com/Doser86/ViddePDF
helm repo update
helm install nordpdf nordpdf/nordpdf-chart \\\n  --namespace nordpdf --create-namespace`;

export const SERVER_JAR_URL =
  "https://github.com/Doser86/ViddePDF/releases/latest";

export const JAR_RUN_COMMAND =
  "java -Xmx2g -jar ViddePDF.jar\n# then open http://localhost:8080";

export const SELF_HOST_GUIDES = {
  docker: "https://github.com/Doser86/ViddePDF",
  kubernetes: "https://github.com/Doser86/ViddePDF",
  manual: DOWNLOAD_URLS.LINUX_DOCS,
} as const;
