import { useParams, useRouter, useSearchParams } from "next/navigation";
import { MissReportForm } from "../../../../components/MissReportForm/MissReportForm";
import { AppHeader } from "../../../AppHeader/AppHeader";
import { APP_PATHS } from "../../../paths";
import { useCreateMiss } from "./miss-queries";

/** Report a miss found late. The query may carry the verdict it was opened from (pr, sha, repository). */
export function MissNewPage() {
  const systemId = decodeURIComponent(
    useParams<Record<string, string>>()?.systemId ?? "",
  );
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
              router.push(APP_PATHS.systemMiss(systemId, report.id)),
          })
        }
      />
    </>
  );
}
