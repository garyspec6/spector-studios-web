export default function ModerationWarning({ message }: { message: string }) {
  return (
    <div
      role="alert"
      className="rounded-lg border border-amber-300 bg-amber-50 px-4 py-3 text-sm text-amber-950"
    >
      <p className="font-semibold">This was not published</p>
      <p className="mt-1 leading-relaxed">{message}</p>
    </div>
  );
}
