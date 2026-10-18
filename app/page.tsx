import RegistrationForm from '@/components/RegistrationForm';

export default function HomePage() {
  return (
    <main className="relative min-h-screen">
      <div aria-hidden="true" className="pointer-events-none fixed -left-40 -top-40 h-[34rem] w-[34rem] rounded-full bg-brand-gold/15 blur-3xl" />
      <div aria-hidden="true" className="pointer-events-none fixed -bottom-48 -right-40 h-[38rem] w-[38rem] rounded-full bg-blue-200/45 blur-3xl" />

      <div className="relative z-10 px-4 py-8 sm:px-6 sm:py-14 lg:py-16">
        <RegistrationForm />
      </div>
    </main>
  );
}
