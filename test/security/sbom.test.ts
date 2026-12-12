import { execFile } from "node:child_process";
import { readFile } from "node:fs/promises";
import path from "node:path";
import { promisify } from "node:util";
import { describe, expect, it } from "vitest";

const execFileAsync = promisify(execFile);
const repoRoot = process.cwd();

describe("workspace SBOM", () => {
  it("records resolved direct and transitive production dependency versions", async () => {
    await execFileAsync(process.execPath, ["scripts/security/generate-sbom.mjs"], {
      cwd: repoRoot,
    });
    const sbom = JSON.parse(
      await readFile(
        path.join(repoRoot, "artifacts", "security", "sbom.cyclonedx.json"),
        "utf8",
      ),
    ) as {
      components: Array<{ name: string; version: string }>;
    };

    expect(componentVersion(sbom, "@modelcontextprotocol/sdk")).toBe("1.32.2");
    expect(componentVersion(sbom, "@hono/node-server")).toBe("2.1.6");
    expect(componentVersion(sbom, "fast-uri")).toBe("3.1.9");
    expect(componentVersion(sbom, "hono")).toBe("4.13.16");
    expect(componentVersion(sbom, "ip-address")).toBe("10.7.4");
    expect(componentVersion(sbom, "cross-spawn")).toBe("7.1.1");
    expect(componentVersion(sbom, "qs")).toBe("6.16.1");
  });
});

function componentVersion(
  sbom: { components: Array<{ name: string; version: string }> },
  name: string,
): string | undefined {
  return sbom.components.find((component) => component.name === name)?.version;
}
