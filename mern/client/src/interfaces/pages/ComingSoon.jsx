export default function ComingSoon({
  title,
  description = "No details available yet.",
}) {
  return (
    <main className="mx-auto max-w-5xl text-[#24413B]">
      <h1 className="text-3xl font-extrabold">{title}</h1>
      <section className="mt-8">
        <h2 className="text-xl font-extrabold">Coming soon</h2>
        <p className="mt-2 text-sm text-stone-600">{description}</p>
      </section>
    </main>
  );
}
