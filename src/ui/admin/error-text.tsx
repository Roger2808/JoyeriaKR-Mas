export function ErrorText({ children }: { children: string }) {
  return (
    <p role="alert" className="text-sm font-medium text-danger empty:hidden">
      {children}
    </p>
  );
}
