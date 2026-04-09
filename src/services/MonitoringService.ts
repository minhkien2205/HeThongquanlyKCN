import { 
  MonitoringStation, 
  TelemetryData, 
  RawPayloadLog, 
  EnvironmentalIncident
} from '../types';
import { v4 as uuidv4 } from 'uuid';

// Mock Data
export interface TelemetryParameter {
  id: string;
  code: string;
  name: string;
  unit: string;
  maxThreshold?: number;
  minThreshold?: number;
}

const MOCK_PARAMETERS: TelemetryParameter[] = [
  { id: '1', code: 'AQI', name: 'Chỉ số chất lượng không khí', unit: '', maxThreshold: 100 },
  { id: '2', code: 'BOD', name: 'Nhu cầu oxy sinh hóa', unit: 'mg/L', maxThreshold: 50 },
  { id: '3', code: 'COD', name: 'Nhu cầu oxy hóa học', unit: 'mg/L', maxThreshold: 150 },
  { id: '4', code: 'TSS', name: 'Tổng chất rắn lơ lửng', unit: 'mg/L', maxThreshold: 100 },
  { id: '5', code: 'pH', name: 'Độ pH', unit: '', minThreshold: 6, maxThreshold: 9 },
];

const MOCK_STATIONS: any[] = [
  {
    id: 'st-001',
    name: 'Trạm Quan trắc Nước thải VSIP 1',
    code: 'ST-NT-VSIP1-01',
    industrialZoneId: 'zone-001',
    type: 'waste_water',
    status: 'connected',
    lastHeartbeat: new Date().toISOString(),
    enterpriseId: 'ent-001',
    enterpriseName: 'Công ty ABC',
    industrialZoneName: 'VSIP 1',
    authToken: 'auth_token_vsip1_001',
    parameters: MOCK_PARAMETERS.slice(1, 5),
    location: { lat: 10.932, lng: 106.712 },
  },
  {
    id: 'st-002',
    name: 'Trạm Quan trắc Khí thải Amata',
    code: 'ST-KT-AMATA-01',
    industrialZoneId: 'zone-002',
    type: 'exhaust_gas',
    status: 'connected',
    lastHeartbeat: new Date().toISOString(),
    enterpriseId: 'ent-002',
    enterpriseName: 'Công ty XYZ',
    industrialZoneName: 'Amata',
    authToken: 'auth_token_amata_001',
    parameters: [MOCK_PARAMETERS[0]],
    location: { lat: 10.945, lng: 106.885 },
  }
];

class MonitoringService {
  private stations: any[] = [...MOCK_STATIONS];
  private telemetryData: TelemetryData[] = [];
  private rawPayloads: RawPayloadLog[] = [];
  private incidents: EnvironmentalIncident[] = [];

  async getStations(): Promise<MonitoringStation[]> {
    return this.stations as any;
  }

  async getParameters(): Promise<TelemetryParameter[]> {
    return MOCK_PARAMETERS;
  }

  async ingestData(stationId: string, payload: string, authToken: string): Promise<{ status: 'success' | 'error', message: string }> {
    const station = this.stations.find(s => s.id === stationId);
    if (!station || station.authToken !== authToken) {
      return { status: 'error', message: 'Unauthorized station or invalid token' };
    }

    // 1. Raw Data Immutability: Save Raw Payload
    const raw: RawPayloadLog = {
      id: uuidv4(),
      stationId,
      stationName: station.name,
      timestamp: new Date().toISOString(),
      payload,
      checksum: this.generateChecksum(payload),
      status: 'success'
    };
    this.rawPayloads.push(raw);

    // 2. Validation & Schema Check
    try {
      const data = JSON.parse(payload);
      // Simulate schema check
      if (!data.values) throw new Error('Invalid schema');

      // 3. Data Enrichment: Embed KCN_ID and Enterprise_ID
      const telemetry: TelemetryData = {
        id: uuidv4(),
        stationId,
        timestamp: new Date().toISOString(),
        metrics: {
          bod: data.values.BOD,
          cod: data.values.COD,
          tss: data.values.TSS,
          ph: data.values.pH,
        }
      };
      this.telemetryData.push(telemetry);

      // 4. Threshold Check
      this.checkThresholds(station, data.values);

      return { status: 'success', message: 'Data ingested and enriched' };
    } catch (err) {
      raw.status = 'malformed';
      return { status: 'error', message: 'Invalid data format' };
    }
  }

  private generateChecksum(payload: string): string {
    // Mock checksum
    return btoa(payload).substring(0, 10);
  }

  private checkThresholds(station: any, values: any) {
    station.parameters.forEach((param: TelemetryParameter) => {
      const value = values[param.code];
      if (value !== undefined) {
        if ((param.maxThreshold && value > param.maxThreshold) || (param.minThreshold && value < param.minThreshold)) {
          this.createIncident({
            stationId: station.id,
            stationName: station.name,
            industrialZoneId: station.industrialZoneId,
            enterpriseId: station.enterpriseId,
            timestamp: new Date().toISOString(),
            metric: param.name,
            value,
            threshold: `${param.minThreshold || 0} - ${param.maxThreshold}`,
            description: `Vượt ngưỡng thông số ${param.name}: ${value} ${param.unit}`,
            coordinates: station.location,
            repeatCount: 1,
            lastOccurrence: new Date().toISOString()
          });
        }
      }
    });
  }

  async createIncident(incident: Omit<EnvironmentalIncident, 'id' | 'status'>): Promise<EnvironmentalIncident> {
    const newIncident: EnvironmentalIncident = {
      ...incident,
      id: uuidv4(),
      status: 'open'
    };
    this.incidents.push(newIncident);

    // Simulate G2B Ticket Creation (Epic 09)
    console.log(`[Epic 09] Creating G2B Ticket for incident ${newIncident.id}`);
    
    // Simulate Push Notification to Inspectors
    console.log(`[Push Notification] Alerting inspectors for station ${incident.stationName}`);

    return newIncident;
  }

  async getIncidents(): Promise<EnvironmentalIncident[]> {
    return this.incidents;
  }

  async getTelemetryData(stationId: string): Promise<TelemetryData[]> {
    return this.telemetryData.filter(d => d.stationId === stationId);
  }
}

export const monitoringService = new MonitoringService();
