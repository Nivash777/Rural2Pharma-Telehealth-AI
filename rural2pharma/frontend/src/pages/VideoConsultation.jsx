import { useEffect, useRef, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { io } from 'socket.io-client';
import { Mic, MicOff, Video, VideoOff, PhoneOff, Clock } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import api from '../api/client';

export default function VideoConsultation() {
  const { appointmentId } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();

  const [appointment, setAppointment] = useState(null);
  const [status, setStatus] = useState('Connecting to signaling server...');
  const [micOn, setMicOn] = useState(true);
  const [camOn, setCamOn] = useState(true);
  const [seconds, setSeconds] = useState(0);
  const [remoteConnected, setRemoteConnected] = useState(false);

  const localVideoRef = useRef(null);
  const remoteVideoRef = useRef(null);
  const localStreamRef = useRef(null);
  const peerRef = useRef(null);
  const socketRef = useRef(null);

  useEffect(() => {
    if (!appointmentId) {
      setStatus('Select a confirmed appointment to start a video consultation.');
      return;
    }

    api
      .get(`/appointments/${appointmentId}`)
      .then((res) => setAppointment(res.data.appointment))
      .catch(() => setStatus('Unable to load appointment details.'));
  }, [appointmentId]);

  useEffect(() => {
    if (!remoteConnected) return;
    const timer = setInterval(() => setSeconds((s) => s + 1), 1000);
    return () => clearInterval(timer);
  }, [remoteConnected]);

  useEffect(() => {
    if (!appointment?.roomId || !user) return;

    let mounted = true;
    const socketUrl = import.meta.env.VITE_SOCKET_URL || 'http://localhost:5000';
    const socket = io(socketUrl, { transports: ['websocket', 'polling'] });
    socketRef.current = socket;

    const initMediaAndPeer = async () => {
      try {
        const stream = await navigator.mediaDevices.getUserMedia({ video: true, audio: true });
        if (!mounted) {
          stream.getTracks().forEach((t) => t.stop());
          return;
        }
        localStreamRef.current = stream;
        if (localVideoRef.current) {
          localVideoRef.current.srcObject = stream;
        }

        const pc = new RTCPeerConnection({
          iceServers: [{ urls: 'stun:stun.l.google.com:19302' }],
        });
        peerRef.current = pc;

        stream.getTracks().forEach((track) => pc.addTrack(track, stream));

        pc.ontrack = (event) => {
          if (remoteVideoRef.current && event.streams[0]) {
            remoteVideoRef.current.srcObject = event.streams[0];
            setRemoteConnected(true);
            setStatus('Connected');
          }
        };

        pc.onicecandidate = (event) => {
          if (event.candidate) {
            socket.emit('ice-candidate', { candidate: event.candidate });
          }
        };

        socket.emit('join-room', {
          roomId: appointment.roomId,
          userId: user._id,
          role: user.role,
          name: user.fullName,
        });
        setStatus('Waiting for the other participant to join...');

        socket.on('user-joined', async () => {
          setStatus('Participant joined. Establishing peer connection...');
          const offer = await pc.createOffer();
          await pc.setLocalDescription(offer);
          socket.emit('offer', { offer });
        });

        socket.on('offer', async ({ offer }) => {
          await pc.setRemoteDescription(new RTCSessionDescription(offer));
          const answer = await pc.createAnswer();
          await pc.setLocalDescription(answer);
          socket.emit('answer', { answer });
        });

        socket.on('answer', async ({ answer }) => {
          await pc.setRemoteDescription(new RTCSessionDescription(answer));
        });

        socket.on('ice-candidate', async ({ candidate }) => {
          try {
            await pc.addIceCandidate(new RTCIceCandidate(candidate));
          } catch {
            // ignore late candidates
          }
        });

        socket.on('user-left', () => {
          setRemoteConnected(false);
          setStatus('Participant left the consultation.');
        });
      } catch {
        setStatus('Camera/microphone permission denied or unavailable.');
      }
    };

    initMediaAndPeer();

    return () => {
      mounted = false;
      socket.emit('leave-room');
      socket.disconnect();
      peerRef.current?.close();
      localStreamRef.current?.getTracks().forEach((t) => t.stop());
    };
  }, [appointment, user]);

  const toggleMic = () => {
    const track = localStreamRef.current?.getAudioTracks()[0];
    if (track) {
      track.enabled = !track.enabled;
      setMicOn(track.enabled);
    }
  };

  const toggleCam = () => {
    const track = localStreamRef.current?.getVideoTracks()[0];
    if (track) {
      track.enabled = !track.enabled;
      setCamOn(track.enabled);
    }
  };

  const endCall = () => {
    navigate(user?.role === 'Doctor' ? '/doctor/appointments' : '/patient/appointments');
  };

  const formatTime = (sec) => {
    const m = String(Math.floor(sec / 60)).padStart(2, '0');
    const s = String(sec % 60).padStart(2, '0');
    return `${m}:${s}`;
  };

  return (
    <div className="min-h-screen bg-navy-900 text-white flex flex-col">
      <header className="h-16 px-6 border-b border-navy-800 flex items-center justify-between">
        <div>
          <h1 className="font-bold text-base">Rural2Pharma Video Consultation</h1>
          <p className="text-xs text-emerald-300">{status}</p>
        </div>
        <div className="flex items-center gap-2 text-xs bg-navy-800 px-3 py-1.5 rounded-full">
          <Clock className="w-3.5 h-3.5 text-emerald-400" />
          <span>{formatTime(seconds)}</span>
        </div>
      </header>

      <main className="flex-1 p-6 grid lg:grid-cols-4 gap-6 max-w-7xl w-full mx-auto">
        <div className="lg:col-span-3 relative bg-navy-800 rounded-2xl overflow-hidden border border-navy-700 flex items-center justify-center min-h-[420px]">
          <video
            ref={remoteVideoRef}
            autoPlay
            playsInline
            className={`w-full h-full object-cover ${remoteConnected ? 'block' : 'hidden'}`}
          />
          {!remoteConnected && (
            <div className="text-center px-6 space-y-2">
              <p className="text-lg font-semibold">Waiting for Remote Video</p>
              <p className="text-xs text-slate-400 max-w-md">{status}</p>
            </div>
          )}

          {/* Local Preview */}
          <div className="absolute bottom-4 right-4 w-44 h-32 bg-black rounded-xl overflow-hidden border-2 border-emerald-500 shadow-lg">
            <video ref={localVideoRef} autoPlay muted playsInline className="w-full h-full object-cover" />
          </div>
        </div>

        <div className="bg-navy-800 rounded-2xl p-5 border border-navy-700 space-y-4 h-fit">
          <h2 className="font-bold text-sm text-emerald-400 uppercase tracking-wider">
            Consultation Details
          </h2>
          {appointment ? (
            <div className="text-xs space-y-2 text-slate-300">
              <p><span className="text-slate-400">Patient:</span> {appointment.patient?.fullName}</p>
              <p><span className="text-slate-400">Doctor:</span> {appointment.doctor?.fullName}</p>
              <p><span className="text-slate-400">Date:</span> {appointment.appointmentDate}</p>
              <p><span className="text-slate-400">Time:</span> {appointment.appointmentTime}</p>
            </div>
          ) : (
            <p className="text-xs text-slate-400">No active appointment selected.</p>
          )}
        </div>
      </main>

      <footer className="h-20 border-t border-navy-800 flex items-center justify-center gap-4">
        <button
          onClick={toggleMic}
          className={`p-3.5 rounded-full cursor-pointer ${
            micOn ? 'bg-navy-800 hover:bg-navy-700' : 'bg-rose-600'
          }`}
          aria-label="Toggle microphone"
        >
          {micOn ? <Mic className="w-5 h-5" /> : <MicOff className="w-5 h-5" />}
        </button>
        <button
          onClick={toggleCam}
          className={`p-3.5 rounded-full cursor-pointer ${
            camOn ? 'bg-navy-800 hover:bg-navy-700' : 'bg-rose-600'
          }`}
          aria-label="Toggle camera"
        >
          {camOn ? <Video className="w-5 h-5" /> : <VideoOff className="w-5 h-5" />}
        </button>
        <button
          onClick={endCall}
          className="px-6 py-3 rounded-full bg-rose-600 hover:bg-rose-700 font-semibold text-sm flex items-center gap-2 cursor-pointer"
        >
          <PhoneOff className="w-4 h-4" /> End Call
        </button>
      </footer>
    </div>
  );
}
