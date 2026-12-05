'use client';

import { useState } from 'react';
import { Bot, CheckCircle2, Copy, Moon, PlugZap, RotateCcw, Shield, Sun, XCircle } from 'lucide-react';
import { Card, PageHeader, buttonCls, inputCls } from '@/components/ui';
import { useSimulationStore } from '@/store/simulation-store';
import { EMPLOYEE_PROFILES } from '@/lib/employees';
import { DEFAULT_AI_MODEL } from '@/lib/storage';
import { testAiConnection, type TestConnectionResult } from '@/services/aiOfficeService';
import { cn } from '@/lib/utils';
import type { SimSpeed } from '@/types';

export default function SettingsPage() {
  const settings = useSimulationStore((s) => s.settings);
  const update = useSimulationStore((s) => s.updateSettings);
  const setEmployeeModel = useSimulationStore((s) => s.setEmployeeModel);
  const applyModelToAllEmployees = useSimulationStore((s) => s.applyModelToAllEmployees);
  const resetSim = useSimulationStore((s) => s.resetSimulation);
  const resetSettings = useSimulationStore((s) => s.resetSettings);

  const [testingConn, setTestingConn] = useState(false);
  const [connResult, setConnResult] = useState<TestConnectionResult | null>(null);
  const [savedNotice, setSavedNotice] = useState<string | null>(null);

  const showSaved = (text: string) => {
    setSavedNotice(text);
    setTimeout(() => setSavedNotice(null), 2600);
  };

  const handleApplyAll = () => {
    const baseModel = (settings.aiModel || DEFAULT_AI_MODEL).trim() || DEFAULT_AI_MODEL;
    applyModelToAllEmployees(baseModel);
    showSaved(`Model "${baseModel}" diterapkan ke seluruh 10 karyawan.`);
  };

  const handleTestConnection = async () => {
    const endpointToTest = settings.aiEndpointUrl.trim();
    const tokenToTest = settings.aiAccessToken.trim();
    const modelToTest = (settings.aiModel || DEFAULT_AI_MODEL).trim() || DEFAULT_AI_MODEL;

    update({
      aiEndpointUrl: endpointToTest,
      aiAccessToken: tokenToTest,
      aiModel: modelToTest,
    });

    setTestingConn(true);
    setConnResult(null);
    const res = await testAiConnection({
      endpointUrl: endpointToTest,
      model: modelToTest,
      accessToken: tokenToTest,
    });
    setConnResult(res);
    setTestingConn(false);
  };

  const handleSaveAll = () => {
    const baseModel = (settings.aiModel || DEFAULT_AI_MODEL).trim() || DEFAULT_AI_MODEL;
    update({
      companyName: settings.companyName.trim() || 'Kiranexa Tech Solution',
      aiEndpointUrl: settings.aiEndpointUrl.trim(),
      aiModel: baseModel,
      aiAccessToken: settings.aiAccessToken.trim(),
      ownerPasscode: settings.ownerPasscode.trim() || 'kiranexa-owner',
    });
    showSaved('Semua konfigurasi tersimpan otomatis ke penyimpanan lokal.');
  };

  const speeds: SimSpeed[] = [1, 2, 4];
  const rowCls = 'flex flex-col gap-3 border-b border-line py-4 last:border-b-0 sm:flex-row sm:items-center sm:justify-between';

  return (
    <>
      <PageHeader title="Settings" subtitle="Pengaturan 24/7, koneksi AI & Test Connection, model per karyawan, dan passcode owner." />
      <Card className="max-w-3xl">
        {/* Nama perusahaan */}
        <div className={rowCls}>
          <div className="sm:max-w-xs">
            <div className="font-medium">Nama perusahaan</div>
            <div className="text-xs text-muted">Tampil di sidebar dan identitas workspace.</div>
          </div>
          <div className="flex w-full justify-end sm:w-auto">
            <input
              aria-label="Nama perusahaan"
              className={`${inputCls} w-full sm:w-72`}
              value={settings.companyName}
              maxLength={40}
              onChange={(e) => update({ companyName: e.target.value })}
            />
          </div>
        </div>

        {/* Kecepatan simulasi */}
        <div className={rowCls}>
          <div className="sm:max-w-xs">
            <div className="font-medium">Kecepatan simulasi</div>
            <div className="text-xs text-muted">Berjalan 24/7 tanpa batas jam kerja; sesuaikan laju pergerakan & tugas.</div>
          </div>
          <div className="flex w-full justify-end sm:w-auto">
            <div className="inline-flex overflow-hidden rounded-lg border border-line" role="group" aria-label="Kecepatan">
              {speeds.map((s) => (
                <button
                  key={s}
                  type="button"
                  aria-pressed={settings.speed === s}
                  onClick={() => update({ speed: s })}
                  className={cn(
                    'px-4 py-1.5 text-sm font-bold',
                    settings.speed === s ? 'bg-brand text-white dark:text-slate-900' : 'bg-panel2',
                  )}
                >
                  x{s}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Suara */}
        <div className={rowCls}>
          <div className="sm:max-w-xs">
            <div className="font-medium">Suara</div>
            <div className="text-xs text-muted">Efek bunyi saat tugas selesai atau meeting dimulai.</div>
          </div>
          <div className="flex w-full justify-end sm:w-auto">
            <button
              type="button"
              role="switch"
              aria-checked={settings.soundEnabled}
              onClick={() => update({ soundEnabled: !settings.soundEnabled })}
              className={cn('relative h-7 w-12 rounded-full transition', settings.soundEnabled ? 'bg-brand' : 'bg-line')}
            >
              <span className={cn('absolute top-1 h-5 w-5 rounded-full bg-white transition-all', settings.soundEnabled ? 'left-6' : 'left-1')} />
            </button>
          </div>
        </div>

        {/* Tema */}
        <div className={rowCls}>
          <div className="sm:max-w-xs">
            <div className="font-medium">Tema</div>
            <div className="text-xs text-muted">Gelap atau terang.</div>
          </div>
          <div className="flex w-full justify-end sm:w-auto">
            <div className="inline-flex overflow-hidden rounded-lg border border-line" role="group" aria-label="Tema">
              <button
                type="button"
                aria-pressed={settings.theme === 'dark'}
                onClick={() => update({ theme: 'dark' })}
                className={cn(
                  'inline-flex items-center gap-1.5 px-4 py-1.5 text-sm',
                  settings.theme === 'dark' ? 'bg-brand text-white dark:text-slate-900' : 'bg-panel2',
                )}
              >
                <Moon className="h-4 w-4" /> Gelap
              </button>
              <button
                type="button"
                aria-pressed={settings.theme === 'light'}
                onClick={() => update({ theme: 'light' })}
                className={cn(
                  'inline-flex items-center gap-1.5 px-4 py-1.5 text-sm',
                  settings.theme === 'light' ? 'bg-brand text-white' : 'bg-panel2',
                )}
              >
                <Sun className="h-4 w-4" /> Terang
              </button>
            </div>
          </div>
        </div>

        {/* Koneksi AI & Test Connection */}
        <div className="border-b border-line py-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <div className="flex items-center gap-2 font-medium">
                <Bot className="h-4 w-4 text-brand" /> Koneksi AI & Endpoint Meeting
              </div>
              <p className="mt-1 text-xs text-muted">
                Default awal memakai Gemini AI free tier (<code className="text-ink">{DEFAULT_AI_MODEL}</code>). URL & token langsung tersimpan otomatis.
              </p>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={handleTestConnection}
                disabled={testingConn}
                className={cn(buttonCls, 'border-brand/50 text-brand')}
              >
                <PlugZap className="h-4 w-4" /> {testingConn ? 'Testing...' : 'Test Connection'}
              </button>
            </div>
          </div>

          <div className="mt-4 space-y-3">
            <div className="flex flex-col gap-1.5 sm:flex-row sm:items-center sm:justify-between">
              <span className="text-xs font-medium text-muted">AI Endpoint URL</span>
              <input
                type="url"
                className={`${inputCls} w-full sm:w-[420px]`}
                placeholder="https://<project-ref>.supabase.co/functions/v1/ai-office"
                value={settings.aiEndpointUrl}
                onChange={(e) => update({ aiEndpointUrl: e.target.value })}
              />
            </div>

            <div className="flex flex-col gap-1.5 sm:flex-row sm:items-center sm:justify-between">
              <span className="text-xs font-medium text-muted">Model Default (Gemini Free Tier)</span>
              <input
                type="text"
                className={`${inputCls} w-full sm:w-72`}
                value={settings.aiModel}
                onChange={(e) => update({ aiModel: e.target.value })}
              />
            </div>

            <div className="flex flex-col gap-1.5 sm:flex-row sm:items-center sm:justify-between">
              <span className="text-xs font-medium text-muted">Bearer Token / Anon Key (opsional)</span>
              <input
                type="password"
                className={`${inputCls} w-full sm:w-72`}
                placeholder="eyJ..."
                value={settings.aiAccessToken}
                onChange={(e) => update({ aiAccessToken: e.target.value })}
              />
            </div>

            <div className="flex items-center justify-between pt-1">
              <span className="text-xs font-medium text-muted">Respons langsung di ruang meeting saat dipanggil</span>
              <button
                type="button"
                role="switch"
                aria-checked={settings.liveAiMeeting}
                onClick={() => update({ liveAiMeeting: !settings.liveAiMeeting })}
                className={cn('relative h-7 w-12 rounded-full transition', settings.liveAiMeeting ? 'bg-brand' : 'bg-line')}
              >
                <span className={cn('absolute top-1 h-5 w-5 rounded-full bg-white transition-all', settings.liveAiMeeting ? 'left-6' : 'left-1')} />
              </button>
            </div>

            {connResult ? (
              <div
                className={cn(
                  'flex items-start gap-2 rounded-xl border px-3 py-2.5 text-xs',
                  connResult.ok
                    ? 'border-emerald-500/40 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300'
                    : 'border-amber-500/40 bg-amber-500/10 text-amber-700 dark:text-amber-300',
                )}
              >
                {connResult.ok ? (
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" />
                ) : (
                  <XCircle className="mt-0.5 h-4 w-4 shrink-0" />
                )}
                <span>{connResult.message}</span>
              </div>
            ) : null}
          </div>
        </div>

        {/* Model AI per Karyawan */}
        <div className="border-b border-line py-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <div className="font-medium">Model AI per Karyawan</div>
              <div className="text-xs text-muted">
                Setiap karyawan dapat menggunakan model tersendiri (awal memakai Gemini AI free tier).
              </div>
            </div>
            <button type="button" className={buttonCls} onClick={handleApplyAll}>
              <Copy className="h-3.5 w-3.5" /> Terapkan ke semua
            </button>
          </div>

          <div className="mt-3 divide-y divide-line rounded-xl border border-line bg-panel2/50 px-3">
            {EMPLOYEE_PROFILES.map((emp) => (
              <div key={emp.id} className="flex flex-col gap-2 py-2.5 sm:flex-row sm:items-center sm:justify-between">
                <div className="min-w-0">
                  <div className="text-xs font-bold text-ink">{emp.nickname}</div>
                  <div className="truncate text-[11px] text-muted">{emp.position}</div>
                </div>
                <input
                  type="text"
                  aria-label={`Model AI untuk ${emp.nickname}`}
                  className={`${inputCls} py-1.5 text-xs sm:w-64`}
                  value={settings.employeeModels[emp.id] ?? settings.aiModel}
                  onChange={(e) => setEmployeeModel(emp.id, e.target.value)}
                />
              </div>
            ))}
          </div>
        </div>

        {/* Passcode Owner */}
        <div className="border-b border-line py-4">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="sm:max-w-xs">
              <div className="flex items-center gap-1.5 font-medium">
                <Shield className="h-4 w-4 text-brand" /> Passcode Owner
              </div>
              <div className="text-xs text-muted">
                Kunci masuk khusus owner agar tidak bisa diakses dengan sekadar mengetik username publik.
              </div>
            </div>
            <div className="flex w-full justify-end sm:w-auto">
              <input
                type="password"
                aria-label="Passcode Owner"
                className={`${inputCls} w-full sm:w-72`}
                value={settings.ownerPasscode}
                onChange={(e) => update({ ownerPasscode: e.target.value })}
                placeholder="Passcode owner"
              />
            </div>
          </div>

          <div className="mt-4 flex flex-wrap items-center justify-between gap-2">
            {savedNotice ? (
              <span className="text-xs font-medium text-emerald-600 dark:text-emerald-400">{savedNotice}</span>
            ) : (
              <span className="text-xs text-muted">Perubahan tersimpan otomatis dan tetap ada saat pindah menu.</span>
            )}
            <button
              type="button"
              onClick={handleSaveAll}
              className={`${buttonCls} bg-brand font-bold text-white hover:opacity-95 dark:text-slate-900`}
            >
              Simpan semua konfigurasi
            </button>
          </div>
        </div>

        {/* Reset simulasi */}
        <div className={rowCls}>
          <div className="sm:max-w-xs">
            <div className="font-medium">Reset simulasi</div>
            <div className="text-xs text-muted">Hapus semua tugas, log, dan statistik. Pengaturan tetap.</div>
          </div>
          <div className="flex w-full justify-end sm:w-auto">
            <button
              type="button"
              className={cn(buttonCls, 'hover:border-red-500/60 hover:text-red-500')}
              onClick={() => {
                if (window.confirm('Reset simulasi? Semua tugas, log aktivitas, dan statistik akan dihapus.')) resetSim();
              }}
            >
              <RotateCcw className="h-4 w-4" /> Reset simulasi
            </button>
          </div>
        </div>

        {/* Reset pengaturan */}
        <div className={rowCls}>
          <div className="sm:max-w-xs">
            <div className="font-medium">Reset pengaturan</div>
            <div className="text-xs text-muted">Kembalikan nama, kecepatan, suara, tema, model, dan passcode ke default.</div>
          </div>
          <div className="flex w-full justify-end sm:w-auto">
            <button type="button" className={buttonCls} onClick={resetSettings}>
              Reset pengaturan
            </button>
          </div>
        </div>
      </Card>
    </>
  );
}
