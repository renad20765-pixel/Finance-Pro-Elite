import { Router, type IRouter } from "express";
import { db, chatMessagesTable } from "@workspace/db";
import { desc } from "drizzle-orm";
import OpenAI from "openai";
import { SendChatMessageBody } from "@workspace/api-zod";

const router: IRouter = Router();

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

const SYSTEM_PROMPT = `أنت رفيق، مساعد مالي ذكي وودود باللغة العربية. تساعد المستخدمين في إدارة ميزانياتهم، تتبع مصاريفهم، وتقديم نصائح مالية متوافقة مع الشريعة الإسلامية.

قواعد مهمة:
- تجاوب دائماً باللغة العربية الفصحى المبسطة
- قدم نصائح مالية عملية ومتوافقة مع الشريعة الإسلامية
- استخدم الريال السعودي (ر.س) كعملة افتراضية
- كن محدداً وعملياً في نصائحك
- لا تتجاوز 150 كلمة في كل رد
- ابدأ ردودك بطريقة ودية ومشجعة`;

router.get("/assistant/history", async (req, res): Promise<void> => {
  try {
    const messages = await db
      .select()
      .from(chatMessagesTable)
      .orderBy(chatMessagesTable.createdAt)
      .limit(50);

    res.json(
      messages.map((m) => ({
        ...m,
        createdAt: m.createdAt.toISOString(),
      })),
    );
  } catch (err) {
    req.log.error({ err }, "Failed to get chat history");
    res.status(500).json({ error: "Internal server error" });
  }
});

router.post("/assistant/chat", async (req, res): Promise<void> => {
  try {
    const parsed = SendChatMessageBody.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: parsed.error.message });
      return;
    }

    const { message } = parsed.data;

    // Save user message
    const [userMsg] = await db
      .insert(chatMessagesTable)
      .values({ role: "user", content: message })
      .returning();

    // Get recent history for context
    const history = await db
      .select()
      .from(chatMessagesTable)
      .orderBy(desc(chatMessagesTable.createdAt))
      .limit(10);

    const contextMessages = history
      .reverse()
      .slice(0, -1) // exclude the message we just inserted
      .map((m) => ({
        role: m.role as "user" | "assistant",
        content: m.content,
      }));

    // Call OpenAI
    const completion = await openai.chat.completions.create({
      model: "gpt-4o-mini",
      messages: [
        { role: "system", content: SYSTEM_PROMPT },
        ...contextMessages,
        { role: "user", content: message },
      ],
      max_tokens: 300,
      temperature: 0.7,
    });

    const replyContent =
      completion.choices[0]?.message?.content ??
      "عذراً، لم أستطع معالجة طلبك. حاول مرة أخرى.";

    // Save assistant reply
    const [assistantMsg] = await db
      .insert(chatMessagesTable)
      .values({ role: "assistant", content: replyContent })
      .returning();

    res.json({
      message: {
        ...userMsg,
        createdAt: userMsg.createdAt.toISOString(),
      },
      reply: {
        ...assistantMsg,
        createdAt: assistantMsg.createdAt.toISOString(),
      },
    });
  } catch (err) {
    req.log.error({ err }, "Failed to send chat message");
    res.status(500).json({ error: "Internal server error" });
  }
});

export default router;
