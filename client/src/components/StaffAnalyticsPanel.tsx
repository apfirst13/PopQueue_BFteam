import React, { useState, useEffect, useCallback } from 'react';
import * as staffApi from '../api/staff.api.js';
import { ApiError } from '../api/client.js';
import { SeriesAnalyticsDto } from '../types/index.js';
import { ErrorAlert } from './ErrorAlert.js';
import { LoadingSkeleton } from './LoadingSkeleton.js';
import { ClockIcon, CheckIcon, AlertCircleIcon } from './icons.js';

const DATE_PATTERN = /^\d{4}-\d{2}-\d{2}$/;

function getTodayBangkokDate(): string {
  try {
    return new Intl.DateTimeFormat('en-CA', {
      timeZone: 'Asia/Bangkok',
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
    }).format(new Date());
  } catch {
    return new Date().toISOString().slice(0, 10);
  }
}

function isValidDateString(value: string): boolean {
  if (!DATE_PATTERN.test(value)) {
    return false;
  }
  const [y, m, d] = value.split('-').map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d));
  return dt.getUTCFullYear() === y && dt.getUTCMonth() === m - 1 && dt.getUTCDate() === d;
}

function formatDurationSeconds(seconds: number): string {
  if (seconds <= 0) {
    return '0 วินาที';
  }
  const mins = Math.floor(seconds / 60);
  const rem = seconds % 60;
  if (mins === 0) {
    return `${rem} วินาที`;
  }
  return `${mins} นาที ${rem} วินาที (${seconds} วินาที)`;
}

function getSeriesChipClass(code: string): string {
  switch (code) {
    case 'CRY':
      return 'series-chip-cry';
    case 'LAB':
      return 'series-chip-lab';
    case 'SKP':
      return 'series-chip-skp';
    default:
      return '';
  }
}

export function StaffAnalyticsPanel(): React.JSX.Element {
  const [selectedDate, setSelectedDate] = useState<string>(() => getTodayBangkokDate());
  const [reportDate, setReportDate] = useState<string>('');
  const [seriesStats, setSeriesStats] = useState<SeriesAnalyticsDto[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [error, setError] = useState<{ code?: string; message: string } | null>(null);
  const [invalidDateWarning, setInvalidDateWarning] = useState<string | null>(null);

  const loadAnalytics = useCallback(async (dateStr: string) => {
    if (!isValidDateString(dateStr)) {
      setInvalidDateWarning('กรุณาระบุวันที่ให้ถูกต้องในรูปแบบ YYYY-MM-DD');
      setIsLoading(false);
      return;
    }

    setInvalidDateWarning(null);
    setError(null);
    setIsLoading(true);
    try {
      const res = await staffApi.getStaffAnalytics({ date: dateStr });
      setReportDate(res.data?.date || dateStr);
      setSeriesStats(res.data?.series || []);
    } catch (err) {
      if (err instanceof ApiError) {
        setError({ code: err.code, message: err.message });
      } else {
        setError({ message: 'ไม่สามารถโหลดข้อมูลสถิติประจำวันได้ กรุณาลองใหม่อีกครั้ง' });
      }
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadAnalytics(selectedDate);
  }, [selectedDate, loadAnalytics]);

  const handleDateChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const nextVal = e.target.value;
    setSelectedDate(nextVal);
    if (!isValidDateString(nextVal)) {
      setInvalidDateWarning('กรุณาระบุวันที่ให้ถูกต้องในรูปแบบ YYYY-MM-DD');
    } else {
      setInvalidDateWarning(null);
    }
  };

  const hasAnyTickets = seriesStats.some((item) => item.totalTickets > 0);

  return (
    <section className="analytics-panel" aria-label="สถิติบริการประจำวัน">
      <div className="card analytics-toolbar">
        <div className="analytics-date-control">
          <label htmlFor="analytics-date-input" className="form-label" style={{ marginBottom: '4px' }}>
            วันที่รายงาน (queueDate — Asia/Bangkok)
          </label>
          <input
            id="analytics-date-input"
            type="date"
            aria-label="วันที่รายงาน"
            className="form-input analytics-date-input"
            value={selectedDate}
            onChange={handleDateChange}
          />
        </div>
        <button
          type="button"
          className="btn btn-outline analytics-refresh-btn"
          onClick={() => void loadAnalytics(selectedDate)}
          disabled={isLoading}
        >
          รีเฟรชข้อมูล
        </button>
      </div>

      {invalidDateWarning && (
        <div className="alert alert-warning" role="alert" style={{ marginBottom: '16px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontWeight: 600 }}>
            <AlertCircleIcon size={18} />
            <span>{invalidDateWarning}</span>
          </div>
        </div>
      )}

      {error && (
        <div style={{ marginBottom: '16px' }}>
          <ErrorAlert
            code={error.code}
            message={error.message}
            onRetry={() => void loadAnalytics(selectedDate)}
          />
        </div>
      )}

      {isLoading ? (
        <LoadingSkeleton text="กำลังโหลดสถิติประจำวัน..." />
      ) : !error && !invalidDateWarning && !hasAnyTickets ? (
        <div className="card analytics-empty-state" data-testid="analytics-empty-state">
          <ClockIcon size={28} />
          <h3>ยังไม่มีข้อมูลตั๋วคิวในวันที่เลือก</h3>
          <p>
            วันที่รายงาน: <strong>{reportDate || selectedDate}</strong> — ลองเลือกวันอื่นหรือรีเฟรชหลังมีการให้บริการ
          </p>
        </div>
      ) : (
        !error &&
        !invalidDateWarning && (
          <div className="analytics-series-list">
            {seriesStats.map((item) => (
              <div
                key={item.seriesCode}
                className="card analytics-series-card"
                data-testid={`analytics-series-${item.seriesCode}`}
              >
                <div className="analytics-series-header">
                  <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flexWrap: 'wrap' }}>
                    <span className={`series-chip ${getSeriesChipClass(item.seriesCode)}`}>
                      {item.seriesCode}
                    </span>
                    <h3 className="analytics-series-title">{item.seriesName}</h3>
                  </div>
                  <span className="badge badge-waiting">วันที่ {reportDate || selectedDate}</span>
                </div>

                <div className="analytics-kpi-grid">
                  <div className="analytics-kpi-tile">
                    <span className="analytics-kpi-label">ตั๋วทั้งหมด</span>
                    <strong className="analytics-kpi-value tabular-nums" data-testid={`analytics-total-${item.seriesCode}`}>
                      {item.totalTickets}
                    </strong>
                  </div>

                  <div className="analytics-kpi-tile analytics-kpi-success">
                    <span className="analytics-kpi-label">
                      <CheckIcon size={14} /> เสร็จสิ้น (Completed)
                    </span>
                    <strong className="analytics-kpi-value tabular-nums" data-testid={`analytics-completed-${item.seriesCode}`}>
                      {item.completedCount}
                    </strong>
                  </div>

                  <div className="analytics-kpi-tile">
                    <span className="analytics-kpi-label">ยกเลิก (Cancelled)</span>
                    <strong className="analytics-kpi-value tabular-nums" data-testid={`analytics-cancelled-${item.seriesCode}`}>
                      {item.cancelledCount}
                    </strong>
                  </div>

                  <div className="analytics-kpi-tile analytics-kpi-danger">
                    <span className="analytics-kpi-label">ไม่มาตามเรียก (No-Show)</span>
                    <strong className="analytics-kpi-value tabular-nums" data-testid={`analytics-noshow-${item.seriesCode}`}>
                      {item.noShowCount}
                    </strong>
                  </div>

                  <div className="analytics-kpi-tile">
                    <span className="analytics-kpi-label">กำลังรอ (Waiting)</span>
                    <strong className="analytics-kpi-value tabular-nums" data-testid={`analytics-waiting-${item.seriesCode}`}>
                      {item.waitingCount}
                    </strong>
                  </div>

                  <div className="analytics-kpi-tile analytics-kpi-highlight">
                    <span className="analytics-kpi-label">อัตรา No-Show</span>
                    <strong className="analytics-kpi-value tabular-nums" data-testid={`analytics-noshow-rate-${item.seriesCode}`}>
                      {(item.noShowRate * 100).toFixed(1)}%
                    </strong>
                  </div>

                  <div className="analytics-kpi-tile analytics-kpi-wide">
                    <span className="analytics-kpi-label">เวลารอเฉลี่ย (Avg Wait)</span>
                    <strong className="analytics-kpi-time tabular-nums" data-testid={`analytics-avg-wait-${item.seriesCode}`}>
                      {formatDurationSeconds(item.avgWaitTimeSeconds)}
                    </strong>
                  </div>

                  <div className="analytics-kpi-tile analytics-kpi-wide">
                    <span className="analytics-kpi-label">เวลาให้บริการเฉลี่ย (Avg Service)</span>
                    <strong className="analytics-kpi-time tabular-nums" data-testid={`analytics-avg-service-${item.seriesCode}`}>
                      {formatDurationSeconds(item.avgServiceTimeSeconds)}
                    </strong>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )
      )}
    </section>
  );
}

export default StaffAnalyticsPanel;
