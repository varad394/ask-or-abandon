/** Small static mock-ups of the three experiences, for the variant cards. */

function Field(props: { label: string; value?: string; info?: boolean; active?: boolean }) {
  return (
    <div>
      <div className="flex items-center gap-1.5 text-[11px] font-medium text-slate-700">
        {props.label}
        {props.info && (
          <span className="grid h-3.5 w-3.5 place-items-center rounded-full border border-indigo-300 bg-indigo-50 text-[8px] font-bold text-indigo-600">
            i
          </span>
        )}
      </div>
      <div
        className={
          "mt-1 h-6 rounded-md border bg-white px-2 text-[10px] leading-6 text-slate-400 " +
          (props.active ? "border-indigo-400 ring-2 ring-indigo-100" : "border-slate-200")
        }
      >
        {props.value}
      </div>
    </div>
  );
}

export function ControlMock() {
  return (
    <div className="space-y-2.5 p-4">
      <Field label="Business registration number" value="AB-123456" />
      <Field label="Statement descriptor" value="e.g. BLUEFIN STUDIO" active />
      <div className="text-[10px] text-slate-400">No help. Just the form.</div>
    </div>
  );
}

export function InlineMock() {
  return (
    <div className="relative space-y-2.5 p-4">
      <Field label="Business registration number" value="AB-123456" info />
      <Field label="Statement descriptor" value="e.g. BLUEFIN STUDIO" info active />
      <div className="absolute left-24 top-[62px] w-48 rounded-lg border border-slate-200 bg-white p-2.5 text-[10px] leading-snug text-slate-600 shadow-lg">
        The short name customers see on their card statement.
        <div className="mt-1">
          <span className="font-medium text-slate-800">Example:</span> BLUEFIN STUDIO
        </div>
        <div className="mt-1.5 inline-block rounded bg-indigo-50 px-1.5 py-0.5 font-medium text-indigo-700">
          ✨ Explain for my business
        </div>
      </div>
    </div>
  );
}

export function ChatMock() {
  return (
    <div className="relative space-y-2.5 p-4">
      <Field label="Business registration number" value="AB-123456" />
      <Field label="Statement descriptor" value="e.g. BLUEFIN STUDIO" active />
      <div className="absolute bottom-2 right-2 w-44 rounded-lg border border-slate-200 bg-white text-[10px] shadow-lg">
        <div className="border-b border-slate-100 px-2 py-1">
          <span className="rounded-full bg-indigo-50 px-1.5 py-0.5 text-[9px] text-indigo-700">
            Helping with: Statement descriptor
          </span>
        </div>
        <div className="space-y-1 p-2">
          <div className="ml-auto w-fit rounded-md bg-indigo-600 px-1.5 py-0.5 text-white">Can I use my brand name?</div>
          <div className="w-fit rounded-md bg-slate-100 px-1.5 py-0.5 text-slate-700">Yes, if it’s ≤ 22 characters…</div>
        </div>
      </div>
    </div>
  );
}
