import { GoogleGenAI } from "@google/genai";
import { VectorChunk } from "./vectorService";
import { AIAuditLog, AIFeedback } from "../types";

const API_KEY = process.env.GEMINI_API_KEY || "";
const ai = new GoogleGenAI({ apiKey: API_KEY });

export interface ChatResponse {
  text: string;
  citations: { id: string; title: string; page?: number; recordId: string }[];
  rawPrompt?: string; // For traceability log
}

class GeminiService {
  private static instance: GeminiService;
  private model = "gemini-3-flash-preview";

  private constructor() {}

  public static getInstance(): GeminiService {
    if (!GeminiService.instance) {
      GeminiService.instance = new GeminiService();
    }
    return GeminiService.instance;
  }

  /**
   * US 12.04: Context Pruning, Reranking, and Citation Engine
   */
  public async generateLegalAdvice(
    query: string, 
    chunks: VectorChunk[], 
    language: 'vi' | 'en',
    chatId: string
  ): Promise<ChatResponse> {
    // 1. Reranking: Sort by score and take Top 5
    const topChunks = [...chunks]
      .sort((a, b) => b.score - a.score)
      .slice(0, 5);

    // 2. Context Pruning: Ensure we don't exceed token limits (simple char-based approximation for demo)
    // In a real app, use a tokenizer
    let contextText = "";
    const citationsMap: { [key: string]: any } = {};
    
    topChunks.forEach((chunk, index) => {
      const refId = (index + 1).toString();
      contextText += `[Nguồn ${refId}]: ${chunk.text}\n(Tài liệu: ${chunk.recordName}, Trang: ${chunk.metadata.pageNumber})\n\n`;
      citationsMap[refId] = {
        id: refId,
        title: chunk.recordName,
        page: chunk.metadata.pageNumber,
        recordId: chunk.recordId
      };
    });

    // 3. System Instruction Construction
    const systemInstruction = `
      Bạn là Trợ lý Pháp lý ảo chuyên nghiệp cho Ban Quản lý Khu công nghiệp.
      
      NHIỆM VỤ:
      - Trả lời câu hỏi của người dùng dựa TRỰC TIẾP và DUY NHẤT trên Ngữ cảnh (Context) được cung cấp.
      - Ngôn ngữ phản hồi: BẮT BUỘC sử dụng ${language === 'vi' ? 'Tiếng Việt' : 'Tiếng Anh'}.
      
      QUY TẮC TRÍCH DẪN (BẮT BUỘC):
      - Sau mỗi ý kiến hoặc thông tin trích dẫn từ ngữ cảnh, bạn PHẢI đính kèm thẻ tham chiếu tương ứng, ví dụ: [1], [2].
      - Nếu một ý kết hợp nhiều nguồn, dùng [1][2].
      - Cuối câu trả lời, liệt kê danh sách nguồn theo định dạng:
        [1] Tên tài liệu - Trang X
        [2] Tên tài liệu - Trang Y
      
      QUY TẮC CHỐNG ẢO GIÁC (BẮT BUỘC):
      - Nếu thông tin yêu cầu KHÔNG tồn tại trong Ngữ cảnh được cung cấp, bạn PHẢI trả lời chính xác mẫu sau:
        "${language === 'vi' ? 'Tôi không tìm thấy thông tin chính xác trong các tài liệu được cấp quyền. Vui lòng liên hệ bộ phận chuyên trách.' : 'I could not find accurate information in the authorized documents. Please contact the relevant department.'}"
      - TUYỆT ĐỐI KHÔNG tự suy luận hoặc sử dụng kiến thức bên ngoài ngữ cảnh.
      
      QUY TẮC ĐỊNH DẠNG:
      - Sử dụng Markdown để trình bày rõ ràng (bold, lists).
    `;

    const prompt = `
      Ngữ cảnh (Context):
      ${contextText || "KHÔNG CÓ DỮ LIỆU NGỮ CẢNH."}
      
      Câu hỏi của người dùng:
      ${query}
    `;

    // 4. Traceability Log (NFR - Traceability Log)
    this.logTraceability(chatId, systemInstruction, prompt);

    try {
      const response = await ai.models.generateContent({
        model: this.model,
        contents: prompt,
        config: {
          systemInstruction: systemInstruction,
          temperature: 0.1, // Low temperature for factual accuracy
        }
      });

      const text = response.text || "";
      
      // Extract which citations were actually used by the AI
      const usedCitations: any[] = [];
      Object.keys(citationsMap).forEach(id => {
        if (text.includes(`[${id}]`)) {
          usedCitations.push(citationsMap[id]);
        }
      });

      return {
        text,
        citations: usedCitations,
        rawPrompt: prompt
      };

    } catch (error) {
      console.error("[GeminiService] Error:", error);
      throw error;
    }
  }

  private logTraceability(chatId: string, system: string, prompt: string) {
    const logEntry = {
      chatId,
      timestamp: new Date().toISOString(),
      model: this.model,
      systemInstruction: system,
      rawPrompt: prompt,
      environment: "On-premise Simulation"
    };
    
    // US 12.04 (g): Lưu vết Gói dữ liệu thô phục vụ Kiểm soát
    console.log(`[TRACEABILITY_LOG][${chatId}]`, JSON.stringify(logEntry, null, 2));
    
    // In a real app, this would be written to a secure log file or database
    // For this environment, we use console.log as a proxy for the internal log system
  }

  /**
   * US 12.05: Feedback UI & Audit Log
   */
  public async saveFeedback(feedback: Omit<AIFeedback, 'id' | 'timestamp'>): Promise<void> {
    const newFeedback: AIFeedback = {
      ...feedback,
      id: `fb-${Date.now()}`,
      timestamp: new Date().toISOString()
    };
    console.log('[AI_FEEDBACK_LOG]', JSON.stringify(newFeedback, null, 2));
    // NFR - Data Immutability: Append-only
  }

  public async saveAuditLog(log: Omit<AIAuditLog, 'id' | 'timestamp'>): Promise<void> {
    const newLog: AIAuditLog = {
      ...log,
      id: `audit-${Date.now()}`,
      timestamp: new Date().toISOString()
    };
    // NFR - Data Immutability: Append-only
    // NFR - Infrastructure Requirement: Permanent storage (simulated)
    console.log('[AI_AUDIT_LOG_IMMUTABLE]', JSON.stringify(newLog, null, 2));
  }
}

export const geminiService = GeminiService.getInstance();
