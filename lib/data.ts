import Papa from 'papaparse';
import iconv from 'iconv-lite';

export interface Violation {
    id: number;
    type: string;
    date: string;
    location: string;
    fine: number; // Assuming there is a column for fine or I'll derive/mock it
    lat?: number;
    lng?: number;
}

export type Stats = {
    total: number;
    mostCommonType: string;
    peakHour: string;
    locations: number;
};

// Function to fetch and parse CSV
export async function fetchViolationData(): Promise<Violation[]> {
    try {
        const response = await fetch('/data.csv');
        const buffer = await response.arrayBuffer();

        // Decode EUC-KR to UTF-8
        const decoder = new TextDecoder('euc-kr');
        const csvString = decoder.decode(buffer);

        return new Promise((resolve, reject) => {
            Papa.parse(csvString, {
                header: true,
                skipEmptyLines: true,
                complete: (results) => {
                    const data = results.data.map((row: any, index) => {
                        // Map CSV columns to interface
                        // Headers from user view: 위반구분 (Type), 위반일시 (Date), 위반장소 (Location)
                        // Need to handle missing fields safely
                        return {
                            id: index,
                            type: row['위반구분'] || '기타',
                            date: row['위반일시'] || '',
                            location: row['위반장소'] || '알 수 없음',
                            fine: 40000,
                            // Mock coordinates around Buk-gu, Daegu (35.88, 128.58)
                            // Random offset within ~2-3km
                            lat: 35.88 + (Math.random() - 0.5) * 0.04,
                            lng: 128.58 + (Math.random() - 0.5) * 0.04,
                        } as Violation;
                    });
                    resolve(data);
                },
                error: (error: any) => {
                    reject(error);
                }
            });
        });
    } catch (error) {
        console.error("Failed to fetch data:", error);
        return [];
    }
}

export function calculateStats(data: Violation[]): Stats {
    if (data.length === 0) return { total: 0, mostCommonType: '-', peakHour: '-', locations: 0 };

    const total = data.length;

    // Most Common Type
    const typeCounts: Record<string, number> = {};
    data.forEach(v => {
        typeCounts[v.type] = (typeCounts[v.type] || 0) + 1;
    });
    const mostCommonType = Object.entries(typeCounts).sort((a, b) => b[1] - a[1])[0]?.[0] || '-';

    // Peak Hour
    const hourCounts: Record<string, number> = {};
    data.forEach(v => {
        if (v.date) {
            const hour = v.date.split(' ')[1]?.split(':')[0]; // Assuming "YYYY-MM-DD HH:MM" format
            if (hour) {
                hourCounts[hour] = (hourCounts[hour] || 0) + 1;
            }
        }
    });
    const peakHourStr = Object.entries(hourCounts).sort((a, b) => b[1] - a[1])[0]?.[0];
    const peakHour = peakHourStr ? `${peakHourStr}시` : '-';

    const locations = new Set(data.map(v => v.location)).size;

    return { total, mostCommonType, peakHour, locations };
}
