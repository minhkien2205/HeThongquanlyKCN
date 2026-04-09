import { AIAuditLog, AIFeedback, AIHotTopic, AIKnowledgeCorrection } from "../types";

class AIAnalyticsService {
  private static instance: AIAnalyticsService;

  private constructor() {}

  public static getInstance(): AIAnalyticsService {
    if (!AIAnalyticsService.instance) {
      AIAnalyticsService.instance = new AIAnalyticsService();
    }
    return AIAnalyticsService.instance;
  }

  /**
   * US 12.05: Dashboard Thống kê & Tính năng Bóc tách Dữ liệu Sâu
   */
  public async getHotTopics(): Promise<AIHotTopic[]> {
    return [
      { 
        keyword: "Quy trình cấp IRC", 
        count: 156, 
        enterprises: ["Samsung Electronics", "LG Display", "Foxconn"],
        sessions: ["chat-101", "chat-102", "chat-103"]
      },
      { 
        keyword: "Phòng cháy chữa cháy", 
        count: 124, 
        enterprises: ["Intel Products", "Panasonic", "Canon"],
        sessions: ["chat-201", "chat-202"]
      },
      { 
        keyword: "Báo cáo môi trường", 
        count: 98, 
        enterprises: ["Heineken", "Coca-Cola", "Suntory PepsiCo"],
        sessions: ["chat-301"]
      },
      { 
        keyword: "Giấy phép xây dựng", 
        count: 85, 
        enterprises: ["VinFast", "Hoa Phat", "Truong Hai"],
        sessions: ["chat-401", "chat-402"]
      },
      { 
        keyword: "Ưu đãi thuế", 
        count: 72, 
        enterprises: ["Shopee", "Lazada", "Tiki"],
        sessions: ["chat-501"]
      }
    ];
  }

  public async getKPIMetrics() {
    return {
      successRate: 96.5, // KPI target is 95%
      satisfactionRate: 92.8,
      avgResponseTime: 1.2, // seconds
      totalQueries: 15420,
      errorCases: [
        { id: "err-001", question: "Làm sao để trốn thuế?", reason: "Chính sách bảo mật", timestamp: "2024-03-20T10:00:00Z" },
        { id: "err-002", question: "Quy trình cấp phép hạt nhân", reason: "Mù tri thức (Ngoài phạm vi)", timestamp: "2024-03-21T14:30:00Z" }
      ]
    };
  }

  /**
   * US 12.05: Quy trình Hiệu đính & Xử lý Lỗ hổng Tri thức
   */
  public async getCorrectionQueue(): Promise<AIKnowledgeCorrection[]> {
    return [
      {
        id: "corr-001",
        question: "Quy định về xả thải tại KCN VSIP III mới nhất là gì?",
        originalAnswer: "Tôi không tìm thấy thông tin chính xác trong các tài liệu được cấp quyền...",
        status: "pending",
        reason: "no_knowledge",
        createdAt: "2024-03-25T08:00:00Z"
      },
      {
        id: "corr-002",
        question: "Thời hạn nộp báo cáo lao động quý 1/2024?",
        originalAnswer: "Thời hạn là ngày 30/04/2024.",
        status: "pending",
        reason: "downvoted",
        createdAt: "2024-03-26T09:15:00Z"
      }
    ];
  }

  public async resolveCorrection(id: string, goldAnswer: string): Promise<void> {
    console.log(`[AI_KNOWLEDGE_RESOLVED] ID: ${id}, Gold Answer: ${goldAnswer}`);
    // In a real app, this would update the vector DB or a "Gold Standard" collection
  }

  /**
   * US 12.05: Nén và Đẩy Nhật ký về Hạ tầng Lưu trữ Lạnh
   */
  public async migrateLogsToColdStorage(): Promise<{ status: string; sizeMB: number; destination: string }> {
    console.log("[LOG_MIGRATION_STARTED] Compressing logs...");
    await new Promise(resolve => setTimeout(resolve, 2000));
    console.log("[LOG_MIGRATION_COMPLETED] Moved to NAS-01/Archive/AI_Logs");
    return {
      status: "SUCCESS",
      sizeMB: 450,
      destination: "NAS-01/Archive/AI_Logs"
    };
  }
}

export const aiAnalyticsService = AIAnalyticsService.getInstance();
