export default function Loading() {
  return (
    <div className="min-h-screen bg-zinc-950 pt-24 px-6">
      <div className="mx-auto max-w-7xl animate-pulse">
        <div className="h-12 w-1/3 bg-zinc-900 rounded-2xl mb-4"></div>
        <div className="h-6 w-1/4 bg-zinc-900/50 rounded-xl mb-12"></div>

        <div className="flex gap-4 mb-12">
          {[1, 2, 3, 4, 5].map((i) => (
            <div key={i} className="h-16 w-32 bg-zinc-900 rounded-2xl"></div>
          ))}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {[1, 2, 3, 4, 5, 6].map((i) => (
            <div
              key={i}
              className="flex flex-col h-full rounded-3xl overflow-hidden border border-zinc-900"
            >
              <div className="aspect-[4/3] bg-zinc-900 w-full relative">
                <div className="absolute top-4 right-4 w-10 h-10 rounded-full bg-zinc-800"></div>
              </div>
              <div className="p-6 space-y-4">
                <div className="h-4 w-1/4 bg-zinc-900 rounded-full"></div>
                <div className="h-8 w-3/4 bg-zinc-900 rounded-xl"></div>
                <div className="h-4 w-full bg-zinc-900/50 rounded-full"></div>
                <div className="h-4 w-2/3 bg-zinc-900/50 rounded-full"></div>
                <div className="flex gap-3 pt-4 mt-4 border-t border-zinc-900">
                  <div className="w-8 h-8 rounded-full bg-zinc-900"></div>
                  <div className="h-4 w-24 bg-zinc-900 rounded-full"></div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
