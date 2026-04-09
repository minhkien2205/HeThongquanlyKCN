import { OCRRecord, AIKnowledgeStatus } from '../types';

export interface VectorChunk {
  id: string;
  recordId: string;
  recordName: string;
  text: string;
  score: number;
  metadata: {
    pageNumber?: number;
    industrialZoneId?: string;
    enterpriseId?: string;
    docType?: string;
  };
}

class VectorService {
  private static instance: VectorService;
  private dlq: OCRRecord[] = [];
  private processingQueue: Set<string> = new Set();

  private constructor() {}

  public static getInstance(): VectorService {
    if (!VectorService.instance) {
      VectorService.instance = new VectorService();
    }
    return VectorService.instance;
  }

  /**
   * Simulates the vectorization pipeline for a document
   */
  public async loadToAI(record: OCRRecord, onStatusChange: (status: AIKnowledgeStatus) => void): Promise<boolean> {
    if (this.processingQueue.has(record.id)) return false;
    
    this.processingQueue.add(record.id);
    onStatusChange('Đang xử lý');

    try {
      // 1. Purge old vectors if updating version
      console.log(`[VectorPipeline] Purging old vectors for Record ID: ${record.id}, Version: ${record.version}`);
      await this.delay(1000);

      // 2. Chunking with 10-15% overlap
      console.log(`[VectorPipeline] Chunking document: ${record.fileName} with 15% overlap...`);
      await this.delay(1500);

      // 3. Embedding (On-premise simulation)
      console.log(`[VectorPipeline] Generating embeddings using local model...`);
      await this.delay(2000);

      // 4. Metadata Injection
      const metadata = {
        KCN_ID: record.industrialZoneId || 'GLOBAL',
        Record_ID: record.id,
        Enterprise_Name: record.linkedObject.name,
        Doc_Version: record.version,
        Doc_Type: record.type
      };
      console.log(`[VectorPipeline] Injecting metadata:`, metadata);

      // 5. Store in VectorDB
      console.log(`[VectorPipeline] Storing vectors in VectorDB (Milvus/Weaviate simulation)...`);
      await this.delay(1000);

      // Success
      this.processingQueue.delete(record.id);
      onStatusChange('Đã sẵn sàng tra cứu');
      return true;

    } catch (error) {
      console.error(`[VectorPipeline] Error processing ${record.id}:`, error);
      
      // Retry logic simulation
      let retries = 0;
      while (retries < 3) {
        retries++;
        console.log(`[VectorPipeline] Retrying (${retries}/3)...`);
        await this.delay(1000);
      }

      // Move to DLQ
      this.dlq.push(record);
      this.processingQueue.delete(record.id);
      onStatusChange('Lỗi nạp AI');
      return false;
    }
  }

  public getDLQ(): OCRRecord[] {
    return this.dlq;
  }

  public async search(query: string, filters: any): Promise<VectorChunk[]> {
    console.log(`[VectorDB] Searching for: "${query}" with filters:`, filters);
    await this.delay(1200);

    // Mock retrieval results
    const mockChunks: VectorChunk[] = [
      {
        id: 'chunk-1',
        recordId: 'rec-001',
        recordName: 'GPXD Samsung - Giai đoạn 1',
        text: 'Công trình được phép xây dựng trên lô đất CN-01 với tổng diện tích sàn 50,000m2. Thời hạn khởi công trong vòng 12 tháng kể từ ngày cấp phép.',
        score: 0.92,
        metadata: { pageNumber: 10, industrialZoneId: 'KCN Yên Phong', docType: 'GPXD' }
      },
      {
        id: 'chunk-2',
        recordId: 'rec-002',
        recordName: 'Quy định quản lý KCN Bắc Ninh',
        text: 'Các doanh nghiệp trong KCN phải tuân thủ quy định về bảo vệ môi trường, xử lý nước thải đạt tiêu chuẩn cột A trước khi xả thải.',
        score: 0.85,
        metadata: { pageNumber: 5, industrialZoneId: 'GLOBAL', docType: 'QUY_DINH' }
      },
      {
        id: 'chunk-3',
        recordId: 'rec-003',
        recordName: 'IRC Dự án Foxconn',
        text: 'Dự án có tổng vốn đầu tư 270 triệu USD, mục tiêu sản xuất thiết bị điện tử gia dụng và bảng mạch in.',
        score: 0.78,
        metadata: { pageNumber: 2, industrialZoneId: 'KCN Quế Võ', docType: 'IRC' }
      },
      {
        id: 'chunk-4',
        recordId: 'rec-004',
        recordName: 'Báo cáo ĐTM VSIP',
        text: 'Hệ thống quan trắc tự động phải được lắp đặt và truyền dữ liệu trực tiếp về Sở Tài nguyên và Môi trường.',
        score: 0.72,
        metadata: { pageNumber: 15, industrialZoneId: 'KCN VSIP', docType: 'DTM' }
      },
      {
        id: 'chunk-5',
        recordId: 'rec-005',
        recordName: 'Hợp đồng thuê đất Lô A1',
        text: 'Bên thuê đất có trách nhiệm thanh toán phí hạ tầng hàng năm vào quý 1 của năm tài chính.',
        score: 0.65,
        metadata: { pageNumber: 8, industrialZoneId: 'KCN Yên Phong', docType: 'HOP_DONG' }
      },
      {
        id: 'chunk-6',
        recordId: 'rec-006',
        recordName: 'Quyết định thành lập KCN',
        text: 'Khu công nghiệp được thành lập theo Quyết định số 123/QĐ-UBND với quy mô 300ha.',
        score: 0.45,
        metadata: { pageNumber: 1, industrialZoneId: 'GLOBAL', docType: 'QUYET_DINH' }
      }
    ];

    // Filter by KCN scope if provided
    let results = mockChunks;
    if (filters?.kcnIds && filters.kcnIds.length > 0 && !filters.kcnIds.includes('GLOBAL')) {
      results = results.filter(c => 
        c.metadata.industrialZoneId === 'GLOBAL' || 
        filters.kcnIds.includes(c.metadata.industrialZoneId)
      );
    }

    return results;
  }

  private delay(ms: number) {
    return new Promise(resolve => setTimeout(resolve, ms));
  }
}

export const vectorService = VectorService.getInstance();
