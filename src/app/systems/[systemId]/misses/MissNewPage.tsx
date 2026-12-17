import { useParams, useRouter, useSearchParams } from "next/navigation";
import { MissReportForm } from "../../../../components/MissReportForm/MissReportForm";
import { AppHeader } from "../../../AppHeader/AppHeader";
import { APP_PATHS } from "../../../paths";
import { workspaceIdSystemPath } from "../../../workspace-routing/workspace-id-system-path";
import { useCreateMiss } from "./miss-queries";

/** Report a miss found late. The query may carry the verdict it was opened from (pr, sha, repository). */
export function MissNewPage() {
  const parameters = useParams<Record<string, string>>();
  const systemId = decodeURIComponent(parameters?.systemId ?? "");
  const workspaceId = parameters?.workspaceId;
  const router = useRouter();
  const search = useSearchParams();
  const create = useCreateMiss(systemId);
  const pr = Number(search?.get("pr"));
  return (
    <>
      <AppHeader activeSystemId={systemId} />
      <MissReportForm
        initial={{
          ...(search?.get("repository")
            ? { repository: search.get("repository") ?? "" }
            : {}),
          ...(Number.isInteger(pr) && pr > 0 ? { pr_number: pr } : {}),
          ...(search?.get("sha") ? { head_sha: search.get("sha") ?? "" } : {}),
        }}
        onCancel={() => router.back()}
        onSubmit={(input) =>
          create.mutate(input, {
            onSuccess: (report) =>
              router.push(
                workspaceId
                  ? workspaceIdSystemPath(
                      workspaceId,
                      systemId,
                      "misses/" + encodeURIComponent(report.id),
                    )
                  : APP_PATHS.systemMiss(systemId, report.id),
              ),
          })
        }
      />
    </>
  );
}
