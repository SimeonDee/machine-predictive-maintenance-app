import axios from 'axios';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000';

const api = axios.create({
    baseURL: API_URL,
    timeout: 30000,
});

export interface RULResponse {
    rul: number;
    unit: string;
    model_version: string;
}

export interface HealthResponse {
    status: 'Healthy' | 'Warning' | 'Critical';
    confidence: number;
    model_version: string;
}

export interface AnomalyResponse {
    is_anomaly: boolean;
    score: number;
    model_version: string;
}

export interface HistoryItem {
    id: number;
    timestamp: string;
    endpoint: string;
    input_summary: string;
    rul_prediction: number | null;
    health_status: string | null;
    health_confidence: number | null;
    anomaly_flag: boolean | null;
    anomaly_score: number | null;
    model_version: string | null;
}

export interface Metrics {
    lstm_rul: { mae: number; rmse: number };
    random_forest_health: {
        accuracy: number;
        f1_weighted: number;
        classification_report: Record<string, Record<string, number>>;
    };
    isolation_forest: {
        anomaly_ratio: number;
        n_anomalies: number;
        n_normal: number;
    };
}

export interface TrainingHistory {
    loss: number[];
    val_loss: number[];
}

export interface ModelVersionInfo {
    version: string;
    name: string;
    description: string;
    date: string;
    is_active: boolean;
    metrics?: {
        lstm_mae: number;
        lstm_rmse: number;
        rf_accuracy: number;
        rf_f1: number;
    };
}

export interface ModelRegistry {
    versions: ModelVersionInfo[];
}

export interface ModelCompareItem {
    version: string;
    name: string;
    description: string;
    date: string;
    is_active: boolean;
    metrics: Metrics | null;
}

export const predictRUL = (data: { sensor_readings: number[][] }, modelVersion?: string) =>
    api.post<RULResponse>('/predict/rul', data, { params: modelVersion ? { model_version: modelVersion } : {} });

export const predictHealth = (data: { sensor_readings: number[][] }, modelVersion?: string) =>
    api.post<HealthResponse>('/predict/health', data, { params: modelVersion ? { model_version: modelVersion } : {} });

export const detectAnomaly = (data: { sensor_readings: number[][] }, modelVersion?: string) =>
    api.post<AnomalyResponse>('/detect/anomaly', data, { params: modelVersion ? { model_version: modelVersion } : {} });

export const getHistory = (limit?: number) =>
    api.get<HistoryItem[]>('/history', { params: limit ? { limit } : {} });

export const getMetrics = (version?: string) =>
    version
        ? api.get<Metrics>(`/model/metrics/${version}`)
        : api.get<Metrics>('/model/metrics');

export const getTrainingHistory = (version?: string) =>
    version
        ? api.get<TrainingHistory>(`/model/training-history/${version}`)
        : api.get<TrainingHistory>('/model/training-history');

export const getPlotUrl = (name: string, version?: string) =>
    version
        ? `${API_URL}/model/plots/${version}/${name}`
        : `${API_URL}/model/plots/${name}`;

export const getModelVersions = () => api.get<ModelRegistry>('/model/versions');

export const getActiveModel = () => api.get<ModelVersionInfo>('/model/active');

export const setActiveModel = (version: string) =>
    api.put<{ message: string; active_version: string }>(`/model/active/${version}`);

export const getModelComparison = () => api.get<ModelCompareItem[]>('/model/compare');
