import { Chat } from "./_components/Chat";

export default function DoctorPage() {
  return (
    <div className="flex flex-col flex-1">
      <header className="border-b border-amber-200/40 dark:border-stone-800 px-4 sm:px-6 py-5 bg-gradient-to-r from-amber-50/40 to-transparent dark:from-stone-900/40">
        <div className="max-w-3xl mx-auto">
          <h1 className="font-[family-name:var(--font-fraunces)] text-2xl sm:text-3xl font-semibold tracking-tight">
            Doctor Book
          </h1>
          <p className="text-sm text-stone-500 mt-1">
            Your reading companion. Knows your library.
          </p>
        </div>
      </header>
      <Chat />
    </div>
  );
}
