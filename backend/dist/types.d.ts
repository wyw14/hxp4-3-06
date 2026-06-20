export interface AnchorPoint {
    id: string;
    x: number;
    y: number;
    frequency: number;
    name?: string;
    baseBrightness?: number;
    size?: number;
}
export interface ConstellationEdge {
    from: string;
    to: string;
    frequencyRatio: [number, number];
}
export interface LevelData {
    id: number;
    name: string;
    creatureName: string;
    creatureDescription: string;
    anchorPoints: AnchorPoint[];
    edges: ConstellationEdge[];
    lightPollution: {
        baseIntensity: number;
        variability: number;
        speed: number;
    };
    rotationSpeed: number;
}
export interface LevelsData {
    levels: LevelData[];
}
export type IssueSeverity = 'error' | 'warning';
export interface DiagnoseIssue {
    severity: IssueSeverity;
    message: string;
}
export interface LevelCheckResult {
    ok: boolean;
    issues: DiagnoseIssue[];
}
export interface LevelDiagnoseChecks {
    missingPoints: LevelCheckResult;
    duplicateEdges: LevelCheckResult;
    frequencyMismatch: LevelCheckResult;
    isolatedMainStars: LevelCheckResult;
    emptyLevel: LevelCheckResult;
}
export interface LevelDiagnoseResult {
    id: number;
    name: string;
    creatureName: string;
    anchorCount: number;
    edgeCount: number;
    healthy: boolean;
    issueCount: number;
    checks: LevelDiagnoseChecks;
}
export interface DiagnoseSummary {
    totalLevels: number;
    healthyLevels: number;
    totalIssues: number;
}
export interface DiagnoseResult {
    success: boolean;
    summary: DiagnoseSummary;
    levels: LevelDiagnoseResult[];
}
