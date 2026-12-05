import { PROFILE_BY_ID } from '@/lib/employees';
import { getEmployeeSkillMd } from '@/lib/employee-skills';
import type { MeetingMessage } from '@/types';

export interface AskEmployeeParams {
  employeeId: string;
  prompt: string;
  meetingTitle: string;
  history: MeetingMessage[];
  endpointUrl: string;
  model: string;
  accessToken: string;
}

export interface TestConnectionResult {
  ok: boolean;
  statusCode?: number;
  latencyMs: number;
  message: string;
}

const PERSONA_INTRO: Record<string, string> = {
  alex: 'Halo, saya Alex — CEO & AI Manager di Kiranexa. Saya mengkoordinasikan strategi tim, prioritas kerja 24/7, dan eksekusi lintas departemen. Ada target atau arahan khusus yang mau kita bahas?',
  olivia: 'Halo, saya Olivia — Executive Assistant. Saya membantu menyusun jadwal, merapikan tindak lanjut rapat, dan memastikan alur koordinasi berjalan tertib.',
  ethan: 'Halo, saya Ethan — Lead Software Engineer. Fokus saya di arsitektur sistem, pengembangan fitur, dan penyelesaian kendala teknis.',
  sophia: 'Halo, saya Sophia — QA Engineer. Saya mengawal kualitas rilis, pengujian skenario, dan memastikan alur aplikasi bebas bug.',
  noah: 'Halo, saya Noah — DevOps Engineer. Saya menangani pipeline build/deploy, stabilitas lingkungan, dan keandalan operasional.',
  isabella: 'Halo, saya Isabella — Marketing Manager. Saya fokus pada strategi akuisisi, positioning produk, dan kampanye pertumbuhan.',
  lucas: 'Halo, saya Lucas — Business Researcher. Saya menganalisis peluang pasar, kebutuhan klien/UMKM, dan data pendukung keputusan.',
  emma: 'Halo, saya Emma — Content Creator. Saya menyiapkan materi komunikasi, copywriting, dan konten kampanye yang relevan.',
  james: 'Halo, saya James — Finance Officer. Saya memantau anggaran, efisiensi biaya, dan struktur keuangan/paket layanan.',
  amelia: 'Halo, saya Amelia — Customer Support. Saya menangani pertanyaan pengguna, kendala layanan, dan kepuasan pelanggan.',
};

function buildLocalReply(employeeId: string, prompt: string, meetingTitle: string): string {
  const emp = PROFILE_BY_ID[employeeId];
  const name = emp?.nickname ?? employeeId;
  const role = emp?.position ?? 'AI Specialist';
  const traits = emp?.personality?.length ? emp.personality.join(', ') : 'kolaboratif';
  const clean = prompt.trim();
  const pLower = clean.toLowerCase();

  if (
    pLower.includes('perkenalkan dirimu') ||
    pLower.includes('kenalan') ||
    pLower.includes('siapa kamu') ||
    pLower.includes('siapa anda') ||
    pLower.includes('introduce')
  ) {
    return PERSONA_INTRO[employeeId] ?? `Halo, saya ${name} (${role}) dengan karakter ${traits}. Siap membantu di sesi ${meetingTitle}.`;
  }

  if (pLower.includes('status') || pLower.includes('progres') || pLower.includes('progress') || pLower.includes('update')) {
    return `Untuk sesi "${meetingTitle}", saya (${name} · ${role}) standby dan siap mengeksekusi tugas yang diberikan. Silakan sampaikan prioritas utama hari ini.`;
  }

  if (pLower.includes('bug') || pLower.includes('error') || pLower.includes('build') || pLower.includes('deploy')) {
    return `Baik, saya (${name} · ${role}) siap bantu cek kendala tersebut. Kita bisa mulai dari reproduksi masalah, verifikasi tipe/build, lalu pastikan rilis berjalan mulus.`;
  }

  if (pLower.includes('strategi') || pLower.includes('jualan') || pLower.includes('revenue') || pLower.includes('klien') || pLower.includes('umkm')) {
    return `Dari sudut pandang ${role}, pendekatan terbaiknya adalah menyusun langkah eksekusi yang praktis, terukur dampaknya, dan mudah divalidasi bersama.`;
  }

  return `Baik, saya ${name} (${role}). Terkait hal tersebut, fokus utamanya bisa kita arahkan ke hasil yang jelas dan terukur. Ada detail tambahan yang ingin ditekankan?`;
}

export async function testAiConnection(params: {
  endpointUrl: string;
  model: string;
  accessToken: string;
}): Promise<TestConnectionResult> {
  const start = performance.now();
  const url = params.endpointUrl.trim();
  if (!url) {
    return {
      ok: false,
      latencyMs: Math.round(performance.now() - start),
      message: 'AI Endpoint URL masih kosong. Isi URL Edge Function terlebih dahulu.',
    };
  }

  try {
    const headers: Record<string, string> = {
      'Content-Type': 'application/json',
    };
    if (params.accessToken.trim()) {
      headers['Authorization'] = `Bearer ${params.accessToken.trim()}`;
    }

    const res = await fetch(url, {
      method: 'POST',
      headers,
      body: JSON.stringify({
        type: 'ping',
        employeeId: 'alex',
        model: params.model || 'gemini-3.5-flash-lite',
        message: 'Test koneksi Kiranexa AI Office',
      }),
    });

    const latencyMs = Math.round(performance.now() - start);
    if (!res.ok) {
      return {
        ok: false,
        statusCode: res.status,
        latencyMs,
        message: `Endpoint merespons HTTP ${res.status} (${latencyMs} ms). Periksa URL, auth token, atau CORS Edge Function.`,
      };
    }

    return {
      ok: true,
      statusCode: res.status,
      latencyMs,
      message: `Koneksi berhasil (HTTP ${res.status} · ${latencyMs} ms · model ${params.model || 'gemini-3.5-flash-lite'}).`,
    };
  } catch {
    return {
      ok: false,
      latencyMs: Math.round(performance.now() - start),
      message: 'Gagal terhubung ke endpoint AI (cek jaringan, CORS, atau URL Supabase Edge Function).',
    };
  }
}

export async function askEmployeeInMeeting(params: AskEmployeeParams): Promise<{ text: string; source: 'ai' | 'local' }> {
  const emp = PROFILE_BY_ID[params.employeeId];
  const activeModel = params.model.trim() || 'gemini-3.5-flash-lite';
  const fallback = buildLocalReply(params.employeeId, params.prompt, params.meetingTitle);

  const url = params.endpointUrl.trim();
  if (!url) {
    return { text: fallback, source: 'local' };
  }

  try {
    const headers: Record<string, string> = {
      'Content-Type': 'application/json',
    };
    if (params.accessToken.trim()) {
      headers['Authorization'] = `Bearer ${params.accessToken.trim()}`;
    }

    const payload = {
      employeeId: params.employeeId,
      employeeName: emp?.name ?? params.employeeId,
      role: emp?.position ?? 'Virtual Employee',
      personality: emp?.personality ?? [],
      skillMd: getEmployeeSkillMd(params.employeeId),
      meetingTitle: params.meetingTitle,
      model: activeModel,
      message: params.prompt,
      history: params.history.slice(-8).map((m) => ({
        sender: m.sender,
        senderName: m.senderName,
        text: m.text,
      })),
    };

    const res = await fetch(url, {
      method: 'POST',
      headers,
      body: JSON.stringify(payload),
    });

    if (!res.ok) {
      return { text: fallback, source: 'local' };
    }

    const data: unknown = await res.json();
    if (typeof data === 'object' && data !== null) {
      const rec = data as Record<string, unknown>;
      const reply =
        (typeof rec.reply === 'string' && rec.reply) ||
        (typeof rec.response === 'string' && rec.response) ||
        (typeof rec.text === 'string' && rec.text) ||
        (typeof rec.message === 'string' && rec.message) ||
        '';
      if (reply.trim()) {
        return { text: reply.trim(), source: 'ai' };
      }
    }
    return { text: fallback, source: 'local' };
  } catch {
    return { text: fallback, source: 'local' };
  }
}
