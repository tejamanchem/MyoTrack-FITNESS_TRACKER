import { FormEvent, useEffect, useRef, useState } from 'react';
import {
  Camera,
  CameraOff,
  Copy,
  ExternalLink,
  Mic,
  MicOff,
  MonitorUp,
  PhoneOff,
  Send,
  Timer,
  Users,
} from 'lucide-react';

interface Props {
  title: string;
  host: string;
  focus: string;
  meetingUrl: string;
  provider: 'builtin' | 'zoom' | 'meet';
  onLeave: () => void;
  onCopyLink: () => void;
}

interface ChatMsg {
  id: string;
  sender: string;
  text: string;
  time: string;
}

export function LiveCoachingStudio({ title, host, focus, meetingUrl, provider, onLeave, onCopyLink }: Props) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const screenRef = useRef<MediaStream | null>(null);

  const [camOn, setCamOn] = useState(false);
  const [micOn, setMicOn] = useState(true);
  const [sharing, setSharing] = useState(false);
  const [camError, setCamError] = useState('');
  const [elapsed, setElapsed] = useState(0);
  const [chatInput, setChatInput] = useState('');
  const [messages, setMessages] = useState<ChatMsg[]>([
    {
      id: 'sys-1',
      sender: 'MyoTrack Studio',
      text: 'Live room ready! Enable Camera/Mic or Share Screen, or launch the external link so remote trainees can join.',
      time: 'Now',
    },
  ]);

  useEffect(() => {
    const id = setInterval(() => setElapsed((s) => s + 1), 1000);
    return () => {
      clearInterval(id);
      streamRef.current?.getTracks().forEach((t) => t.stop());
      screenRef.current?.getTracks().forEach((t) => t.stop());
    };
  }, []);

  const attachStream = (stream: MediaStream | null) => {
    if (videoRef.current) {
      videoRef.current.srcObject = stream;
      if (stream) void videoRef.current.play().catch(() => undefined);
    }
  };

  const toggleCamera = async () => {
    setCamError('');
    if (camOn) {
      streamRef.current?.getVideoTracks().forEach((t) => t.stop());
      setCamOn(false);
      if (!sharing) attachStream(null);
      return;
    }
    try {
      if (!navigator.mediaDevices?.getUserMedia) {
        setCamError('Camera API unavailable in this browser context.');
        return;
      }
      const stream = await navigator.mediaDevices.getUserMedia({ video: true, audio: micOn });
      streamRef.current?.getTracks().forEach((t) => t.stop());
      screenRef.current?.getTracks().forEach((t) => t.stop());
      screenRef.current = null;
      streamRef.current = stream;
      setCamOn(true);
      setSharing(false);
      attachStream(stream);
    } catch (err: any) {
      setCamError(err?.message || 'Camera permission denied — you can still use Screen Share or open the external meeting.');
    }
  };

  const toggleMic = () => {
    const next = !micOn;
    setMicOn(next);
    streamRef.current?.getAudioTracks().forEach((t) => {
      t.enabled = next;
    });
  };

  const toggleScreenShare = async () => {
    setCamError('');
    if (sharing) {
      screenRef.current?.getTracks().forEach((t) => t.stop());
      screenRef.current = null;
      setSharing(false);
      attachStream(camOn ? streamRef.current : null);
      return;
    }
    try {
      const display = await navigator.mediaDevices.getDisplayMedia({ video: true, audio: true });
      screenRef.current = display;
      setSharing(true);
      attachStream(display);
      display.getVideoTracks()[0]?.addEventListener('ended', () => {
        setSharing(false);
        attachStream(camOn ? streamRef.current : null);
      });
    } catch {
      setCamError('Screen share canceled or blocked.');
    }
  };

  const sendMsg = (e: FormEvent) => {
    e.preventDefault();
    if (!chatInput.trim()) return;
    setMessages((prev) => [
      ...prev,
      {
        id: `m-${Date.now()}`,
        sender: host,
        text: chatInput.trim(),
        time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      },
    ]);
    setChatInput('');
  };

  const fmt = (s: number) =>
    `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`;

  return (
    <div className="overflow-hidden rounded-3xl border border-[#C6FF00]/40 bg-[#0B0D10] shadow-2xl">
      {/* Studio Top Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#222933] bg-[#14181F] px-5 py-3.5">
        <div className="flex items-center gap-3">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-rose-500/20 px-2.5 py-1 text-[10.5px] font-bold uppercase tracking-wider text-rose-400">
            <span className="h-2 w-2 animate-pulse rounded-full bg-rose-500" /> Live
          </span>
          <div>
            <div className="text-sm font-extrabold text-slate-50">{title}</div>
            <div className="text-[11px] text-slate-400">Host: {host} · {focus}</div>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <span className="tabular inline-flex items-center gap-1.5 rounded-full border border-[#222933] bg-[#0B0D10] px-3 py-1 text-xs font-bold text-[#C6FF00]">
            <Timer className="h-3.5 w-3.5" /> {fmt(elapsed)}
          </span>
          <button
            type="button"
            onClick={onCopyLink}
            className="inline-flex items-center gap-1.5 rounded-lg border border-[#2E3745] bg-[#0B0D10] px-3 py-1.5 text-xs font-bold text-slate-200 hover:border-[#C6FF00]"
          >
            <Copy className="h-3.5 w-3.5" /> Copy Invite
          </button>
          <a
            href={meetingUrl}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-1.5 rounded-lg bg-[#38BDF8] px-3 py-1.5 text-xs font-extrabold text-[#0B0D10] hover:brightness-105"
          >
            Open {provider === 'zoom' ? 'Zoom' : provider === 'meet' ? 'Google Meet' : 'Video Room'} <ExternalLink className="h-3.5 w-3.5" />
          </a>
        </div>
      </div>

      {/* Main Stage + Live Coaching Chat */}
      <div className="grid lg:grid-cols-12">
        {/* Video Stage */}
        <div className="flex flex-col justify-between p-4 lg:col-span-8">
          <div className="relative flex h-[360px] w-full items-center justify-center overflow-hidden rounded-2xl border border-[#222933] bg-[radial-gradient(circle_at_50%_35%,#1A2330,#0B0D10)] sm:h-[400px]">
            <video
              ref={videoRef}
              muted
              playsInline
              className={`h-full w-full object-cover ${camOn || sharing ? 'block' : 'hidden'}`}
            />

            {!camOn && !sharing && (
              <div className="max-w-sm px-6 text-center">
                <div className="mx-auto mb-4 flex h-20 w-20 items-center justify-center rounded-full border border-[#C6FF00]/40 bg-[#C6FF00]/10 text-2xl font-extrabold text-[#C6FF00]">
                  {host.slice(0, 2).toUpperCase()}
                </div>
                <h3 className="text-lg font-extrabold text-slate-50">Coach Stage Ready</h3>
                <p className="mt-1.5 text-xs leading-relaxed text-slate-400">
                  Turn on your <b className="text-slate-200">Camera</b> or <b className="text-slate-200">Share Screen</b> below to coach live here — or click <b className="text-[#38BDF8]">Open Video Room</b> so remote trainees can join the multi-user call directly.
                </p>
                <div className="mt-4 flex flex-wrap justify-center gap-2">
                  <button
                    type="button"
                    onClick={toggleCamera}
                    className="inline-flex items-center gap-1.5 rounded-xl bg-[#C6FF00] px-4 py-2 text-xs font-extrabold text-[#0B0D10]"
                  >
                    <Camera className="h-4 w-4" /> Enable Camera
                  </button>
                  <a
                    href={meetingUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1.5 rounded-xl border border-[#38BDF8]/40 bg-[#38BDF8]/15 px-4 py-2 text-xs font-bold text-[#38BDF8]"
                  >
                    Join Multi-User Call <ExternalLink className="h-3.5 w-3.5" />
                  </a>
                </div>
              </div>
            )}

            <div className="absolute left-3 top-3 inline-flex items-center gap-1.5 rounded-full bg-[#0B0D10]/80 px-3 py-1 text-[11px] font-bold text-slate-200 backdrop-blur">
              <Users className="h-3.5 w-3.5 text-[#C6FF00]" /> {host} (Host){sharing ? ' · Sharing Screen' : ''}
            </div>
          </div>

          {camError && (
            <div className="mt-2.5 rounded-xl border border-amber-500/35 bg-amber-500/10 px-3.5 py-2 text-xs text-amber-300">
              {camError}
            </div>
          )}

          {/* Controls Bar */}
          <div className="mt-4 flex flex-wrap items-center justify-center gap-2.5">
            <button
              type="button"
              onClick={toggleMic}
              className={`inline-flex items-center gap-2 rounded-xl border px-4 py-2.5 text-xs font-bold transition ${
                micOn ? 'border-[#2E3745] bg-[#14181F] text-slate-100' : 'border-rose-500/40 bg-rose-500/20 text-rose-300'
              }`}
            >
              {micOn ? <Mic className="h-4 w-4 text-[#C6FF00]" /> : <MicOff className="h-4 w-4" />}
              {micOn ? 'Mic On' : 'Muted'}
            </button>

            <button
              type="button"
              onClick={toggleCamera}
              className={`inline-flex items-center gap-2 rounded-xl border px-4 py-2.5 text-xs font-bold transition ${
                camOn ? 'border-[#C6FF00]/40 bg-[#C6FF00]/15 text-[#C6FF00]' : 'border-[#2E3745] bg-[#14181F] text-slate-200'
              }`}
            >
              {camOn ? <Camera className="h-4 w-4" /> : <CameraOff className="h-4 w-4" />}
              {camOn ? 'Stop Camera' : 'Start Camera'}
            </button>

            <button
              type="button"
              onClick={toggleScreenShare}
              className={`inline-flex items-center gap-2 rounded-xl border px-4 py-2.5 text-xs font-bold transition ${
                sharing ? 'border-[#38BDF8]/40 bg-[#38BDF8]/20 text-[#38BDF8]' : 'border-[#2E3745] bg-[#14181F] text-slate-200'
              }`}
            >
              <MonitorUp className="h-4 w-4" />
              {sharing ? 'Stop Share' : 'Share Screen'}
            </button>

            <button
              type="button"
              onClick={() => {
                streamRef.current?.getTracks().forEach((t) => t.stop());
                screenRef.current?.getTracks().forEach((t) => t.stop());
                onLeave();
              }}
              className="inline-flex items-center gap-2 rounded-xl bg-rose-600 px-5 py-2.5 text-xs font-extrabold text-white transition hover:bg-rose-500"
            >
              <PhoneOff className="h-4 w-4" /> End / Leave
            </button>
          </div>
        </div>

        {/* Side Live Chat Panel */}
        <div className="flex flex-col border-t border-[#222933] bg-[#0F1319] lg:col-span-4 lg:border-l lg:border-t-0">
          <div className="border-b border-[#222933] px-4 py-3 text-xs font-extrabold uppercase tracking-wider text-slate-300">
            Session Coaching Chat
          </div>
          <div className="flex-1 space-y-2.5 overflow-y-auto p-4" style={{ maxHeight: 380 }}>
            {messages.map((m) => (
              <div key={m.id} className="rounded-xl border border-[#222933] bg-[#14181F] p-3">
                <div className="flex items-center justify-between text-[11px]">
                  <span className="font-bold text-[#C6FF00]">{m.sender}</span>
                  <span className="text-slate-500">{m.time}</span>
                </div>
                <p className="mt-1 text-xs leading-relaxed text-slate-200">{m.text}</p>
              </div>
            ))}
          </div>
          <form onSubmit={sendMsg} className="flex gap-2 border-t border-[#222933] p-3">
            <input
              value={chatInput}
              onChange={(e) => setChatInput(e.target.value)}
              placeholder="Send cue or rep target..."
              className="flex-1 rounded-xl border border-[#2E3745] bg-[#0B0D10] px-3 py-2 text-xs text-slate-50 outline-none focus:border-[#C6FF00]"
            />
            <button type="submit" className="rounded-xl bg-[#C6FF00] px-3.5 py-2 text-[#0B0D10]">
              <Send className="h-3.5 w-3.5" />
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
