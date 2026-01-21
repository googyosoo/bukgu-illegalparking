import Dashboard from "@/components/Dashboard";

export default function Home() {
  return (
    <main className="min-h-screen bg-gray-50 dark:bg-gray-950 p-4 md:p-8">
      <div className="mx-auto max-w-7xl space-y-8">
        <div className="flex flex-col space-y-2">
          <h1 className="text-3xl font-bold tracking-tight text-gray-900 dark:text-gray-100">
            대구광역시 북구 불법주정차 단속 현황
          </h1>
          <p className="text-muted-foreground text-gray-500">
            2025년 1월 기준 데이터 분석 및 시각화 대시보드
          </p>
        </div>

        <Dashboard />
      </div>
    </main>
  );
}
