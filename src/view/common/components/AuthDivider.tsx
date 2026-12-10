/** "ou" separator between the Google button and the e-mail form. */
export function AuthDivider() {
  return (
    <div className="my-6 flex items-center gap-4 text-sm font-semibold text-ink/50">
      <span className="h-px flex-1 bg-ink/15" aria-hidden="true" />
      ou com e-mail
      <span className="h-px flex-1 bg-ink/15" aria-hidden="true" />
    </div>
  );
}
