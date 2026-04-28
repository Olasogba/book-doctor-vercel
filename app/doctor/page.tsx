import { Chat } from "./_components/Chat";

export default function DoctorPage() {
  return (
    <div className="flex flex-col flex-1">
      <header className="border-b border-zinc-200 dark:border-zinc-800 px-4 sm:px-6 py-4">
        <h1 className="text-xl font-semibold">Doctor Book</h1>
        <p className="text-sm text-zinc-500">
          Your reading companion. Knows your library.
        </p>
      </header>
      <Chat />
    </div>
  );
}
