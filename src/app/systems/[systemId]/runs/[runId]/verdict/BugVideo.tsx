import { useArtifactSource } from "../../../../../../artifact-access/artifact-access";

// Videos cannot send the scoped token, so the registry artifact loads as a blob.
export function BugVideo({ src }: { src: string }) {
  const source = useArtifactSource(src);
  return source ? <video controls preload="metadata" src={source} /> : null;
}
