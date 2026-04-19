import { GoogleGenAI } from "@google/genai";
import { SYSTEM_INSTRUCTION } from "../constants";
import { type Message, Role } from "../types";

// ✅ Lấy API key từ .env (chuẩn Vite)
const apiKey = import.meta.env.VITE_GEMINI_API_KEY;

// ⚠️ Cảnh báo nếu thiếu key (không làm app crash)
if (!apiKey) {
  console.warn("⚠️ Thiếu VITE_GEMINI_API_KEY trong file .env");
}

// ✅ Khởi tạo AI (tránh lỗi nếu key undefined)
const ai = new GoogleGenAI({
  apiKey: apiKey || "",
});

export const generateResponse = async (
  history: Message[],
  newUserMessage: Message
): Promise<Message> => {
  try {
    const contents = [...history, newUserMessage].map((msg) => ({
      role: msg.role,
      parts: msg.parts,
    }));

    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents,
      config: {
        systemInstruction: SYSTEM_INSTRUCTION,
      },
    });

    return {
      role: Role.MODEL,
      parts: [
        {
          text:
            response.text ||
            "Xin lỗi bạn, mình chưa trả lời được. Bạn thử lại nhé!",
        },
      ],
    };
  } catch (error) {
    console.error("Gemini API Error:", error);

    // ✅ Không crash app → trả về message lỗi
    return {
      role: Role.MODEL,
      parts: [
        {
          text: "⚠️ Hệ thống AI đang gặp lỗi, bạn thử lại sau nhé!",
        },
      ],
    };
  }
};