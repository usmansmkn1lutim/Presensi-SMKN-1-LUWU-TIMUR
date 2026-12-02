import React, { useMemo } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import {
  AttendanceHistoryRecord,
  OfficialMonthlyRecapSummary,
} from '../../types/attendanceHistory.types';

interface HistoryCalendarMobileProps {
  onDateSelect: (date: string) => void;
  onMonthChange: (year: number, month: number) => void;
  selectedDate: string | null;
  currentDate: Date; // {year, month} for calendar view
  records?: AttendanceHistoryRecord[];
  summary?: OfficialMonthlyRecapSummary | null;
  loading?: boolean;
}

export const HistoryCalendarMobile: React.FC<HistoryCalendarMobileProps> = ({
  onDateSelect,
  onMonthChange,
  selectedDate,
  currentDate,
  records = [],
  summary = null,
  loading = false,
}) => {

  const daysInMonth = useMemo(
    () => new Date(currentDate.getFullYear(), currentDate.getMonth() + 1, 0).getDate(),
    [currentDate]
  );
  const firstDayOfMonth = useMemo(
    () => new Date(currentDate.getFullYear(), currentDate.getMonth(), 1).getDay(),
    [currentDate]
  );

  const days = useMemo(() => {
    const daysArray = [];
    // Adjust for Monday start (0=Sun, 1=Mon... -> 0=Mon, 6=Sun)
    const startDay = firstDayOfMonth === 0 ? 6 : firstDayOfMonth - 1;

    for (let i = 0; i < startDay; i++) {
      daysArray.push(null);
    }
    for (let i = 1; i <= daysInMonth; i++) {
      daysArray.push(i);
    }
    return daysArray;
  }, [daysInMonth, firstDayOfMonth]);

  const monthName = currentDate.toLocaleDateString('id-ID', {
    month: 'long',
    year: 'numeric',
  });

  const isToday = (day: number) => {
    const today = new Date();
    return (
      day === today.getDate() &&
      currentDate.getMonth() === today.getMonth() &&
      currentDate.getFullYear() === today.getFullYear()
    );
  };

  const isSelected = (day: number) => {
    if (!selectedDate) return false;
    const d = new Date(currentDate.getFullYear(), currentDate.getMonth(), day);
    const dateStr = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(
      d.getDate()
    ).padStart(2, '0')}`;
    return dateStr === selectedDate;
  };

  const getDayStyle = (day: number) => {
    const d = new Date(currentDate.getFullYear(), currentDate.getMonth(), day, 12, 0, 0);
    const dateStr = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(
      d.getDate()
    ).padStart(2, '0')}`;

    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const checkDate = new Date(d);
    checkDate.setHours(0, 0, 0, 0);

    const isTodayDate = isToday(day);
    const isFutureDate = checkDate > today;
    const selected = isSelected(day);
    const dayOfWeek = d.getDay(); // 0 = Sun, 6 = Sat
    const isWeekend = dayOfWeek === 0 || dayOfWeek === 6;

    const record = records.find((r) => r.attendance_date === dateStr);
    const status = record?.official_status;

    // Cek apakah tanggal memiliki status presensi resmi
    const hasAttendanceStatus =
      status === 'present' ||
      status === 'official_duty' ||
      status === 'sick' ||
      status === 'permit' ||
      status === 'leave' ||
      status === 'absent';

    // Outline oranye untuk menandai pilihan (Aturan 1.D & 1.E)
    const selectedBorder = 'border-2 border-[#F97316]';
    const unselectedBorder = 'border-2 border-transparent';

    // 1. ATURAN 1.A & 1.C: HARI INI TANPA PRESENSI
    // - Background oranye penuh: #F97316
    // - Angka putih dan bold
    // - Tidak ada tulisan "Hari ini"
    // - Jangan menambahkan outline atau indikator baru saat tidak dipilih
    // - Jika dipilih (1.E): Outline oranye menandai pilihan, angka tetap bold, jangan menumpuk dua outline
    if (isTodayDate && !hasAttendanceStatus) {
      return {
        bg: 'bg-[#F97316]',
        text: 'text-white font-bold',
        border: selected
          ? 'ring-2 ring-offset-2 ring-[#F97316] dark:ring-offset-[#1E1E1E] border-2 border-transparent'
          : unselectedBorder,
      };
    }

    // Penentuan font weight:
    // - Hari ini selalu bold (Aturan 1.B & 1.E)
    // - Tanggal lainnya font-semibold
    const fontWeight = isTodayDate ? 'font-bold' : 'font-semibold';

    // 2. ATURAN 1.B, 1.D, 1.E, 1.F: TANGGAL BERSTATUS PRESENSI (Termasuk Hari Ini dengan Status Presensi)
    // - Background tetap menggunakan warna pastel status yang sudah ada
    // - Jika tanggal dipilih (1.D & 1.E): Gunakan outline oranye #F97316 (menggantikan outline status jika hari ini)
    // - Jika HARI INI tidak dipilih (1.B): Outline 2px mengikuti warna teks status:
    //   - Hadir / Dinas Luar: hijau tua (#065F46)
    //   - Sakit, Izin, Cuti: kuning/cokelat tua (#92400E)
    //   - Alpha: merah tua (#991B1B)
    // - Jika BUKAN hari ini dan tidak dipilih (1.F): Tanpa outline (border-2 border-transparent)
    if (status === 'present' || status === 'official_duty') {
      const border = selected
        ? selectedBorder
        : isTodayDate
        ? 'border-2 border-[#065F46] dark:border-emerald-400'
        : unselectedBorder;

      return {
        bg: 'bg-[#ECFDF5] dark:bg-emerald-950/60',
        text: `text-[#065F46] dark:text-emerald-300 ${fontWeight}`,
        border,
      };
    }

    if (status === 'sick' || status === 'permit' || status === 'leave') {
      const border = selected
        ? selectedBorder
        : isTodayDate
        ? 'border-2 border-[#92400E] dark:border-amber-400'
        : unselectedBorder;

      return {
        bg: 'bg-[#FFFBEB] dark:bg-amber-950/60',
        text: `text-[#92400E] dark:text-amber-300 ${fontWeight}`,
        border,
      };
    }

    if (status === 'absent') {
      const border = selected
        ? selectedBorder
        : isTodayDate
        ? 'border-2 border-[#991B1B] dark:border-red-400'
        : unselectedBorder;

      return {
        bg: 'bg-[#FEF2F2] dark:bg-red-950/60',
        text: `text-[#991B1B] dark:text-red-300 ${fontWeight}`,
        border,
      };
    }

    // 3. WEEKEND TANPA STATUS
    // - Jika dipilih: outline oranye
    // - Jika tidak dipilih: tanpa outline
    if (isWeekend) {
      return {
        bg: 'bg-white dark:bg-[#1E1E1E]',
        text: `text-[#B55654] dark:text-rose-400 ${selected ? 'font-semibold' : 'font-medium'} hover:bg-slate-100 dark:hover:bg-zinc-800`,
        border: selected ? selectedBorder : unselectedBorder,
      };
    }

    // 4. WEEKDAY MASA DEPAN TANPA STATUS
    if (isFutureDate) {
      return {
        bg: 'bg-white dark:bg-[#1E1E1E]',
        text: `text-slate-400 dark:text-zinc-600 ${selected ? 'font-semibold' : 'font-normal'} hover:bg-slate-50 dark:hover:bg-zinc-800`,
        border: selected ? selectedBorder : unselectedBorder,
      };
    }

    // 5. DEFAULT WEEKDAY MASA LALU TANPA STATUS
    return {
      bg: 'bg-white dark:bg-[#1E1E1E]',
      text: `text-slate-700 dark:text-zinc-300 ${selected ? 'font-semibold' : 'font-medium'} hover:bg-slate-100 dark:hover:bg-zinc-800`,
      border: selected ? selectedBorder : unselectedBorder,
    };
  };

  return (
    <div className="bg-white dark:bg-[#1E1E1E] border border-[#E5E7EB] dark:border-[#333] rounded-2xl p-4 shadow-2xs font-sans">
      {/* Header Navigasi Bulan */}
      <div className="flex items-center justify-between mb-4">
        <button
          type="button"
          onClick={() =>
            onMonthChange(currentDate.getFullYear(), currentDate.getMonth() - 1)
          }
          aria-label="Bulan sebelumnya"
          className="p-2 hover:bg-gray-100 dark:hover:bg-zinc-800 rounded-full transition-colors"
        >
          <ChevronLeft className="w-5 h-5 text-slate-700 dark:text-zinc-300" />
        </button>
        <span className="text-sm font-bold capitalize text-slate-900 dark:text-[#F3F4F6]">{monthName}</span>
        <button
          type="button"
          onClick={() =>
            onMonthChange(currentDate.getFullYear(), currentDate.getMonth() + 1)
          }
          aria-label="Bulan berikutnya"
          className="p-2 hover:bg-gray-100 dark:hover:bg-zinc-800 rounded-full transition-colors"
        >
          <ChevronRight className="w-5 h-5 text-slate-700 dark:text-zinc-300" />
        </button>
      </div>

      {/* Header Hari */}
      <div className="grid grid-cols-7 gap-1 text-center text-[10px] text-slate-500 dark:text-zinc-400 mb-2 font-medium">
        {['Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab', 'Min'].map((d) => (
          <div key={d}>{d}</div>
        ))}
      </div>

      {/* Grid Tanggal Kalender */}
      <div className="grid grid-cols-7 gap-1">
        {days.map((day, idx) => {
          if (!day) return <div key={idx} />;
          const style = getDayStyle(day);

          return (
            <button
              key={idx}
              type="button"
              onClick={() => {
                const d = new Date(
                  currentDate.getFullYear(),
                  currentDate.getMonth(),
                  day
                );
                const dateStr = `${d.getFullYear()}-${String(
                  d.getMonth() + 1
                ).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
                onDateSelect(dateStr);
              }}
              className={`w-full aspect-square flex items-center justify-center rounded-lg text-xs relative transition-all focus:outline-none focus-visible:ring-2 focus-visible:ring-[#F97316] focus-visible:ring-offset-2 dark:focus-visible:ring-offset-[#1E1E1E] ${style.bg} ${style.text} ${style.border}`}
            >
              {day}
            </button>
          );
        })}
      </div>
    </div>
  );
};
