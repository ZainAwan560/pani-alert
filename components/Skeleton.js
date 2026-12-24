// Loading skeleton shown while live reports load from the backend.
export function Skeleton({ text = "Loading live reports…" }) {
  return (
    <div className="skeletonWrap" role="status" aria-label={text}>
      <span className="visuallyHidden">{text}</span>
      {[0, 1, 2].map((i) => (
        <div className="skeletonRow" key={i} aria-hidden="true">
          <span className="sk skIcon" />
          <span className="skLines"><span className="sk skLine skLineWide" /><span className="sk skLine skLineNarrow" /></span>
          <span className="sk skScore" />
        </div>
      ))}
    </div>
  );
}
export const LoadingNote = Skeleton;
