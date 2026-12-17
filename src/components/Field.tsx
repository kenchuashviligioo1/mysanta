export default function Field({
  label,
  optional,
  children,
}: {
  label: string;
  optional?: boolean;
  children: React.ReactNode;
}) {
  return (
    <label className="block text-sm">
      <span>{label}</span>
      {optional && <span className="text-muted"> (არასავალდებულო)</span>}
      {children}
    </label>
  );
}
