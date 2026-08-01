export default function SiteFooter() {
  return (
    <footer className="border-t border-neutral-200 dark:border-neutral-800 py-8 mt-16">
      <div className="max-w-5xl mx-auto px-6 flex flex-col sm:flex-row items-center justify-between gap-3 text-sm text-neutral-500">
        <p>&copy; {new Date().getFullYear()} Los Angeles AI International Film Festival</p>
        <p>A global community for AI creators.</p>
      </div>
    </footer>
  );
}
