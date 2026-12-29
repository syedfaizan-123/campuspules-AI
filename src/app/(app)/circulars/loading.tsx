export default function CircularsLoading() {
  return (
    <div className="space-y-8" aria-label="Loading circulars" role="status">
      <div className="animate-pulse border-b border-line pb-6">
        <div className="h-3 w-36 rounded-full bg-sage" />
        <div className="mt-4 h-11 w-52 rounded-[14px] bg-sage" />
        <div className="mt-3 h-4 w-full max-w-xl rounded-full bg-sage" />
      </div>
      <div className="h-28 animate-pulse rounded-[22px] bg-sage" />
      <div className="border border-line bg-paper p-4 sm:p-5">
        <div className="h-10 w-full animate-pulse rounded-[14px] bg-ivory" />
        <div className="mt-4 grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {[0, 1, 2].map((item) => (
            <div key={item} className="overflow-hidden rounded-[20px] border border-line bg-paper">
              <div className="aspect-[16/10] animate-pulse bg-ivory" />
              <div className="space-y-3 p-4">
                <div className="h-4 w-20 animate-pulse rounded-full bg-sage" />
                <div className="h-5 w-3/4 animate-pulse rounded-full bg-sage" />
                <div className="h-3 w-full animate-pulse rounded-full bg-ivory" />
                <div className="h-3 w-5/6 animate-pulse rounded-full bg-ivory" />
              </div>
            </div>
          ))}
        </div>
      </div>
      <span className="sr-only">Loading circulars...</span>
    </div>
  );
}
