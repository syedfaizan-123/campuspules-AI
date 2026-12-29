export default function AdminCircularsLoading() {
  return (
    <div className="space-y-8" aria-label="Loading circular management" role="status">
      <div className="animate-pulse border-b border-line pb-6">
        <div className="h-3 w-36 rounded-full bg-sage" />
        <div className="mt-4 h-11 w-72 rounded-[14px] bg-sage" />
        <div className="mt-3 h-4 w-full max-w-xl rounded-full bg-sage" />
      </div>
      <div className="h-28 animate-pulse rounded-[22px] bg-sage" />
      <div className="border border-line bg-paper p-4 sm:p-5">
        <div className="h-10 w-full animate-pulse rounded-[14px] bg-ivory" />
        <div className="mt-5 space-y-4">
          {[0, 1, 2].map((item) => (
            <div key={item} className="h-24 animate-pulse rounded-[16px] bg-ivory" />
          ))}
        </div>
      </div>
      <span className="sr-only">Loading circular management...</span>
    </div>
  );
}
