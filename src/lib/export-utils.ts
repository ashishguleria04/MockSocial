import { getFontEmbedCSS, toBlob, toCanvas } from "html-to-image";
import { encode } from "modern-gif";

const parts = (node: HTMLElement) => {
    const scroller = node.querySelector<HTMLElement>("[data-scroll]");
    return { scroller, content: scroller?.firstElementChild as HTMLElement | undefined };
};

/**
 * html-to-image copies the DOM without scroll positions, so a scrolled chat
 * would export from the top. While `work` runs, the offset is applied as a
 * transform instead, which looks the same and survives the copy.
 */
async function withoutScroll<T>(
    node: HTMLElement,
    work: (scrollTo: (offset: number) => void, offset: number) => Promise<T>,
): Promise<T> {
    const { scroller, content } = parts(node);
    const offset = scroller?.scrollTop ?? 0;
    const scrollTo = (y: number) => {
        if (content) content.style.transform = y > 0 ? `translateY(${-y}px)` : "";
    };
    if (scroller) scroller.scrollTop = 0;
    scrollTo(offset);
    try {
        return await work(scrollTo, offset);
    } finally {
        scrollTo(0);
        if (scroller) scroller.scrollTop = offset;
    }
}

export async function renderPng(node: HTMLElement, pixelRatio: number): Promise<Blob> {
    const blob = await withoutScroll(node, () => toBlob(node, { pixelRatio, cacheBust: true }));
    if (!blob) throw new Error("The browser returned an empty image");
    return blob;
}

interface Frame {
    /** Elements left out of this frame */
    hidden: Set<Node>;
    offset: number;
    delay: number;
}

/** Chats play back one message at a time, long posts scroll. */
function planFrames(node: HTMLElement): Frame[] {
    const { scroller, content } = parts(node);
    if (!scroller || !content) return [{ hidden: new Set(), offset: 0, delay: 2000 }];

    const furthest = content.scrollHeight - scroller.clientHeight;
    const children = [...content.children] as HTMLElement[];
    const messages = children.filter((el) => el.hasAttribute("data-message"));

    if (messages.length > 0) {
        const topOf = (el: HTMLElement) =>
            el.offsetParent === content ? el.offsetTop : el.offsetTop - content.offsetTop;
        return [undefined, ...messages].map((newest, i) => {
            const next = messages[i];
            const bottom = newest ? topOf(newest) + newest.offsetHeight + 12 : 0;
            return {
                hidden: new Set<Node>(next ? children.slice(children.indexOf(next)) : []),
                offset: Math.max(0, next ? Math.min(furthest, bottom - scroller.clientHeight) : furthest),
                delay: next ? Math.min(2200, 700 + (newest?.textContent?.length ?? 0) * 28) : 3000,
            };
        });
    }

    const steps = furthest > 0 ? 8 : 0;
    return Array.from({ length: steps + 1 }, (_, i) => ({
        hidden: new Set<Node>(),
        offset: steps ? (furthest * i) / steps : 0,
        delay: i === 0 || i === steps ? 1600 : 120,
    }));
}

export async function renderGif(
    node: HTMLElement,
    background: string,
    onProgress: (share: number) => void,
): Promise<Blob> {
    const width = node.offsetWidth;
    const height = node.offsetHeight;
    // Resolving fonts is the slow part, so do it once for all frames
    const fontEmbedCSS = await getFontEmbedCSS(node);

    const frames = await withoutScroll(node, async (scrollTo) => {
        // Measured here because the plan depends on the unscrolled layout
        const plan = planFrames(node);
        const done: { data: HTMLCanvasElement; delay: number }[] = [];
        for (const { hidden, offset, delay } of plan) {
            scrollTo(offset);
            const data = await toCanvas(node, {
                width,
                height,
                pixelRatio: 1,
                fontEmbedCSS,
                backgroundColor: background,
                filter: (el) => !hidden.has(el),
            });
            done.push({ data, delay });
            onProgress(done.length / (plan.length + 1));
        }
        return done;
    });

    const buffer = await encode({ width, height, frames });
    onProgress(1);
    return new Blob([buffer], { type: "image/gif" });
}

export function download(blob: Blob, filename: string) {
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.download = filename;
    link.href = url;
    link.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
}
