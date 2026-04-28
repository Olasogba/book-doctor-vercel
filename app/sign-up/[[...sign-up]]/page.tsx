import { SignUp } from "@clerk/nextjs";

export default function SignUpPage() {
  return (
    <div className="flex flex-1 items-center justify-center p-8 bg-gradient-to-b from-amber-50/40 via-white to-amber-50/20 dark:from-stone-950 dark:via-stone-950 dark:to-stone-900">
      <div className="text-center mb-8 absolute top-12 left-1/2 -translate-x-1/2">
        <h1 className="font-[family-name:var(--font-fraunces)] text-3xl font-semibold text-amber-700 dark:text-amber-400">
          Book Doctor
        </h1>
        <p className="text-sm text-stone-500 mt-1">Your reading companion.</p>
      </div>
      <SignUp />
    </div>
  );
}
