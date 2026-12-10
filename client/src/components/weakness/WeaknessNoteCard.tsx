
type props = {
    createdAt: string;
    content: string;
}


export function WeaknessNoteCard({ createdAt, content }: props) {
    return (
        <article className="border border-white/8 rounded-2xl p-5 transition hover:border-rose-400/15 hover:bg-rose-400/2 cursor-pointer ">
            <time className="text-xs font-medium uppercase tracking-[0.11em] text-slate-600">
                {new Date(createdAt).toLocaleString("en-US", { dateStyle: "medium", timeStyle: "short" })}
            </time>
            <p className="mt-3 whitespace-pre-wrap text-sm leading-7 text-slate-200 wrap-break-word">{content}</p>
        </article>
    )
}