'use client';

import React, { useEffect, useState, useMemo } from 'react';
import { fetchViolationData, calculateStats, type Violation, type Stats } from '@/lib/data';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import ParkingMap from '@/components/Map';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';
import { AlertTriangle, MapPin, Clock, FileWarning } from 'lucide-react';

export default function Dashboard() {
    const [data, setData] = useState<Violation[]>([]);
    const [loading, setLoading] = useState(true);
    const [stats, setStats] = useState<Stats | null>(null);

    useEffect(() => {
        async function load() {
            const result = await fetchViolationData();
            setData(result);
            setStats(calculateStats(result));
            setLoading(false);
        }
        load();
    }, []);

    const chartData = useMemo(() => {
        if (!data.length) return [];
        const counts: Record<string, number> = {};
        data.forEach(d => {
            counts[d.type] = (counts[d.type] || 0) + 1;
        });
        return Object.entries(counts)
            .map(([name, value]) => ({ name, value }))
            .sort((a, b) => b.value - a.value)
            .slice(0, 5); // Top 5
    }, [data]);

    const COLORS = ['#ef4444', '#f97316', '#eab308', '#3b82f6', '#8b5cf6'];

    if (loading) return <div className="flex h-screen items-center justify-center">Loading Data...</div>;

    return (
        <div className="space-y-6 animate-in fade-in duration-500">
            {/* KPI Cards */}
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
                <Card>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">총 위반 건수</CardTitle>
                        <FileWarning className="h-4 w-4 text-red-500" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold">{stats?.total.toLocaleString()}건</div>
                        <p className="text-xs text-muted-foreground">데이터 기준일: 2025-01-01</p>
                    </CardContent>
                </Card>
                <Card>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">최다 위반 유형</CardTitle>
                        <AlertTriangle className="h-4 w-4 text-orange-500" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold">{stats?.mostCommonType}</div>
                        <p className="text-xs text-muted-foreground">가장 빈번하게 발생</p>
                    </CardContent>
                </Card>
                <Card>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">최다 단속 시간대</CardTitle>
                        <Clock className="h-4 w-4 text-blue-500" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold">{stats?.peakHour}</div>
                        <p className="text-xs text-muted-foreground">집중 단속 필요</p>
                    </CardContent>
                </Card>
                <Card>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">단속 지점 수</CardTitle>
                        <MapPin className="h-4 w-4 text-green-500" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold">{stats?.locations.toLocaleString()}곳</div>
                        <p className="text-xs text-muted-foreground">북구 내 전체 지점</p>
                    </CardContent>
                </Card>
            </div>

            {/* Main Content Grid */}
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-7">

                {/* Chart Section */}
                <Card className="col-span-4">
                    <CardHeader>
                        <CardTitle>위반 유형별 통계</CardTitle>
                    </CardHeader>
                    <CardContent className="pl-2">
                        <div className="h-[300px]">
                            <ResponsiveContainer width="100%" height="100%">
                                <BarChart data={chartData}>
                                    <CartesianGrid strokeDasharray="3 3" opacity={0.3} />
                                    <XAxis dataKey="name" fontSize={12} tickLine={false} axisLine={false} />
                                    <YAxis fontSize={12} tickLine={false} axisLine={false} tickFormatter={(value) => `${value}`} />
                                    <Tooltip
                                        contentStyle={{ backgroundColor: 'rgba(255, 255, 255, 0.8)', borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
                                        itemStyle={{ color: '#000' }}
                                    />
                                    <Bar dataKey="value" fill="#ef4444" radius={[4, 4, 0, 0]} />
                                </BarChart>
                            </ResponsiveContainer>
                        </div>
                    </CardContent>
                </Card>

                {/* Map Section */}
                <Card className="col-span-3">
                    <CardHeader>
                        <CardTitle>불법 주정차 발생 지도 (Demo)</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <div className="h-[300px] w-full rounded-md overflow-hidden relative">
                            <ParkingMap data={data} />
                            <div className="absolute bottom-2 right-2 bg-white/80 px-2 py-1 text-xs rounded shadow z-10">
                                *위치는 데모를 위해 시뮬레이션됨
                            </div>
                        </div>
                    </CardContent>
                </Card>
            </div>

            {/* Educational Section */}
            <div className="grid gap-4 md:grid-cols-2">
                <Card className="bg-red-50 dark:bg-red-900/20 border-red-200">
                    <CardHeader>
                        <CardTitle className="text-red-700 dark:text-red-400">🚨 불법 주정차의 위험성</CardTitle>
                    </CardHeader>
                    <CardContent className="text-sm text-red-800 dark:text-red-300 space-y-2">
                        <p>⚠️ <strong>소방차 진입 방해:</strong> 화재 발생 시 골든타임을 놓치게 하여 대형 참사로 이어질 수 있습니다.</p>
                        <p>⚠️ <strong>교통사고 유발:</strong> 운전자와 보행자의 시야를 가려 어린이 보호구역 등에서 사고 위험을 높입니다.</p>
                        <p>⚠️ <strong>통행 불편:</strong> 일반 차량 및 보행자의 통행을 방해하여 시민 불편을 초래합니다.</p>
                    </CardContent>
                </Card>
                <Card className="bg-blue-50 dark:bg-blue-900/20 border-blue-200">
                    <CardHeader>
                        <CardTitle className="text-blue-700 dark:text-blue-400">💡 올바른 주차 문화 대응방안</CardTitle>
                    </CardHeader>
                    <CardContent className="text-sm text-blue-800 dark:text-blue-300 space-y-2">
                        <p>✅ <strong>공영 주차장 이용:</strong> 목적지 주변의 공영 주차장을 미리 확인하고 이용을 생활화합시다.</p>
                        <p>✅ <strong>잠시 정차도 주의:</strong> 5분 이상 정차 시 단속 대상이 될 수 있습니다. (특히 4대 불법주정차 금지구역)</p>
                        <p>✅ <strong>안전신문고 신고:</strong> 불법 주정차 발견 시 안전신문고 앱을 통해 적극적으로 신고해주세요.</p>
                    </CardContent>
                </Card>
            </div>
        </div>
    );
}
