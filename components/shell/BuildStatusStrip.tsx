export function BuildStatusStrip() {
  return (
    <footer className="bg-white px-5 py-3 text-[11px] text-sy-faint md:px-8 lg:px-10">
      <div className="mx-auto flex w-full max-w-[1240px] flex-col gap-1 md:flex-row md:items-center md:justify-between">
        <p>Demo sandbox only · local calculation · no live customer data · not pilot-calibrated.</p>
        <p>Protected mechanics excluded · production architecture deferred.</p>
      </div>
    </footer>
  );
}
