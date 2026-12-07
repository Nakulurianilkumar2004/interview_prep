import { NextResponse } from "next/server";
import { getDocumentProxy, extractText } from "unpdf";
import { auth } from "@/lib/auth";
import { checkPdfParseLimit } from "@/lib/ratelimit";

// 4MB — plenty for a text resume, caps parsing cost, and stays under the ~4.5MB
// request-body limit of serverless hosts such as Vercel and Netlify.
const MAX_FILE_SIZE_BYTES = 4 * 1024 * 1024;

export async function POST(request: Request) {
  const session = await auth();
  if (!session?.user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { success, retryAfterSeconds } = await checkPdfParseLimit(session.user.id);
  if (!success) {
    return NextResponse.json(
      { error: "Too many requests. Please wait a moment and try again." },
      { status: 429, headers: { "Retry-After": String(retryAfterSeconds) } },
    );
  }

  const formData = await request.formData().catch(() => null);
  if (!formData) return NextResponse.json({ error: "Upload a PDF file" }, { status: 400 });
  const file = formData.get("file");
  if (!(file instanceof File)) {
    return NextResponse.json({ error: "No file uploaded" }, { status: 400 });
  }
  if (file.type !== "application/pdf") {
    return NextResponse.json({ error: "Only PDF files are supported" }, { status: 400 });
  }
  if (file.size > MAX_FILE_SIZE_BYTES) {
    return NextResponse.json({ error: "PDF is too large (max 4MB)" }, { status: 400 });
  }

  try {
    const bytes = new Uint8Array(await file.arrayBuffer());
    const pdf = await getDocumentProxy(bytes);
    const { text } = await extractText(pdf, { mergePages: true });
    const rawText = text.trim();

    if (rawText.length < 50) {
      return NextResponse.json(
        {
          error:
            "Couldn't extract enough text from this PDF — it may be a scanned image. Try pasting the text manually instead.",
        },
        { status: 422 },
      );
    }

    return NextResponse.json({ rawText });
  } catch {
    return NextResponse.json({ error: "Could not read this PDF file" }, { status: 422 });
  }
}
