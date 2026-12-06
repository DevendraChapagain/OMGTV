"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { toast } from "sonner";
import type {
  IceCandidatePayload,
  SessionDescriptionPayload,
} from "@omgtv/shared/types";

import type { AppSocket, ChatMatch } from "@/hooks/use-random-chat";

export type MediaStatus = "idle" | "requesting" | "ready" | "error";

export type VideoCallStatus =
  | "idle"
  | "connecting"
  | "connected"
  | "disconnected"
  | "failed";

type RtcSignalEvent = "rtc:offer" | "rtc:answer" | "rtc:ice";

type RtcSignalPayload = SessionDescriptionPayload | IceCandidatePayload;

interface RtcSignal {
  event: RtcSignalEvent;
  payload: RtcSignalPayload;
}

export interface UseVideoCallResult {
  localStream: MediaStream | null;
  remoteStream: MediaStream | null;
  mediaStatus: MediaStatus;
  mediaError: string | null;
  micEnabled: boolean;
  camEnabled: boolean;
  callStatus: VideoCallStatus;
  callError: string | null;
  hasMultipleCameras: boolean;
  switchingCamera: boolean;
  startMedia: () => Promise<boolean>;
  stopMedia: () => void;
  toggleMic: () => void;
  toggleCam: () => void;
  switchCamera: () => Promise<void>;
}

export function useVideoCall({
  socket,
  match,
  iceServers,
}: {
  socket: AppSocket | null;
  match: ChatMatch | null;
  iceServers: RTCIceServer[];
}): UseVideoCallResult {
  const [localStream, setLocalStream] = useState<MediaStream | null>(null);
  const localStreamRef = useRef<MediaStream | null>(null);
  const [remoteStream, setRemoteStream] = useState<MediaStream | null>(null);
  const pcRef = useRef<RTCPeerConnection | null>(null);
  const [mediaStatus, setMediaStatus] = useState<MediaStatus>("idle");
  const [mediaError, setMediaError] = useState<string | null>(null);
  const [mediaReady, setMediaReady] = useState(false);
  const [micEnabled, setMicEnabled] = useState(true);
  const [camEnabled, setCamEnabled] = useState(true);
  const [callStatus, setCallStatus] = useState<VideoCallStatus>("idle");
  const [callError, setCallError] = useState<string | null>(null);
  const [hasMultipleCameras, setHasMultipleCameras] = useState(false);
  const [switchingCamera, setSwitchingCamera] = useState(false);
  const iceRestartedRef = useRef(false);
  const rtcHandlerRef = useRef<
    ((event: RtcSignalEvent, payload: RtcSignalPayload) => void) | null
  >(null);
  const bufferedSignalsRef = useRef<RtcSignal[]>([]);

  const detectCameras = useCallback(async () => {
    try {
      const devices = await navigator.mediaDevices.enumerateDevices();
      setHasMultipleCameras(
        devices.filter((device) => device.kind === "videoinput").length > 1,
      );
    } catch {
      setHasMultipleCameras(false);
    }
  }, []);

  const startMedia = useCallback(async (): Promise<boolean> => {
    setMediaStatus("requesting");
    setMediaError(null);

    if (!navigator.mediaDevices?.getUserMedia) {
      setMediaStatus("error");
      setMediaError(
        window.isSecureContext
          ? "This browser doesn't support camera access. Try a recent version of Chrome, Firefox, Safari, or Edge."
          : "Camera access needs a secure connection. Open the app on localhost or over HTTPS, then try again.",
      );
      return false;
    }

    try {
      const stream = await acquireWorkingStream();

      localStreamRef.current?.getTracks().forEach((track) => track.stop());
      localStreamRef.current = stream;
      setLocalStream(stream);
      setMicEnabled(stream.getAudioTracks().some((track) => track.enabled));
      setCamEnabled(stream.getVideoTracks().some((track) => track.enabled));
      setMediaReady(true);
      setMediaStatus("ready");
      void detectCameras();
      return true;
    } catch (error) {
      setMediaStatus("error");
      setMediaError(mediaErrorMessage(error));
      return false;
    }
  }, [detectCameras]);

  const stopMedia = useCallback(() => {
    localStreamRef.current?.getTracks().forEach((track) => track.stop());
    localStreamRef.current = null;
    setLocalStream(null);
    setRemoteStream(null);
    setMediaReady(false);
    setMediaStatus("idle");
    setMediaError(null);
    setMicEnabled(true);
    setCamEnabled(true);
    setCallStatus("idle");
    setCallError(null);
  }, []);

  const toggleMic = useCallback(() => {
    const stream = localStreamRef.current;
    if (!stream) return;
    const tracks = stream.getAudioTracks();
    if (tracks.length === 0) return;
    const next = !tracks[0]?.enabled;
    tracks.forEach((track) => {
      track.enabled = next;
    });
    setMicEnabled(next);
  }, []);

  const toggleCam = useCallback(async (): Promise<void> => {
    if (camEnabled) {
      const stream = localStreamRef.current;
      stream?.getVideoTracks().forEach((track) => track.stop());
      setCamEnabled(false);
      return;
    }
    const ok = await startMedia();
    if (ok) setCamEnabled(true);
  }, [camEnabled, startMedia]);

  const switchCamera = useCallback(async () => {
    const stream = localStreamRef.current;
    if (!stream) return;

    setSwitchingCamera(true);
    try {
      const devices = await navigator.mediaDevices.enumerateDevices();
      const cameras = devices.filter((device) => device.kind === "videoinput");
      setHasMultipleCameras(cameras.length > 1);

      if (cameras.length < 2) return;

      const currentTrack = stream.getVideoTracks()[0];
      const currentDeviceId = currentTrack?.getSettings().deviceId;
      const currentIndex = cameras.findIndex(
        (camera) => camera.deviceId === currentDeviceId,
      );
      const next = cameras[(currentIndex + 1) % cameras.length];
      if (!next?.deviceId) return;

      const replacement = await acquireCameraStream(next.deviceId);

      const nextTrack = replacement.getVideoTracks()[0];
      if (!nextTrack) {
        replacement.getTracks().forEach((track) => track.stop());
        return;
      }

      const wasEnabled = currentTrack?.enabled ?? true;
      nextTrack.enabled = wasEnabled;

      const sender = pcRef.current
        ?.getSenders()
        .find((candidate) => candidate.track?.kind === "video");

      if (sender) await sender.replaceTrack(nextTrack);

      currentTrack?.stop();
      const combined = new MediaStream([nextTrack, ...stream.getAudioTracks()]);
      localStreamRef.current = combined;
      setLocalStream(combined);
      setCamEnabled(wasEnabled);
    } catch {
      toast.error("Couldn't switch cameras. Your current camera is still active.");
    } finally {
      setSwitchingCamera(false);
    }
  }, []);

  useEffect(() => {
    return () => {
      localStreamRef.current?.getTracks().forEach((track) => track.stop());
      localStreamRef.current = null;
      pcRef.current?.close();
      pcRef.current = null;
    };
  }, []);

  useEffect(() => {
    if (!socket || !match || match.mode !== "video") return;

    bufferedSignalsRef.current = [];
    rtcHandlerRef.current = null;

    const route = (event: RtcSignalEvent) => (payload: RtcSignalPayload) => {
      const handler = rtcHandlerRef.current;
      if (handler) {
        handler(event, payload);
        return;
      }
      bufferedSignalsRef.current.push({ event, payload });
    };

    const onOffer = route("rtc:offer");
    const onAnswer = route("rtc:answer");
    const onIce = route("rtc:ice");

    socket.on("rtc:offer", onOffer);
    socket.on("rtc:answer", onAnswer);
    socket.on("rtc:ice", onIce);

    return () => {
      socket.off("rtc:offer", onOffer);
      socket.off("rtc:answer", onAnswer);
      socket.off("rtc:ice", onIce);
      rtcHandlerRef.current = null;
      bufferedSignalsRef.current = [];
    };
  }, [socket, match]);

  useEffect(() => {
    if (!socket || !match || match.mode !== "video" || !mediaReady) return;

    const stream = localStreamRef.current;
    if (!stream) return;

    let disposed = false;
    let disconnectTimer: ReturnType<typeof setTimeout> | null = null;
    const pendingCandidates: RTCIceCandidateInit[] = [];
    let appliedOfferSdp: string | null = null;
    let lastAnswerSdp: string | null = null;
    let awaitingAnswer = false;
    let offerRetries = 0;
    let offerRetryTimer: ReturnType<typeof setTimeout> | null = null;
    let offerSender: (() => void) | null = null;

    const pc = new RTCPeerConnection({
      iceServers,
      bundlePolicy: "max-bundle",
      iceTransportPolicy:
        process.env.NEXT_PUBLIC_ICE_TRANSPORT_POLICY === "relay"
          ? "relay"
          : "all",
    });
    pcRef.current = pc;
    iceRestartedRef.current = false;
    setRemoteStream(null);
    setCallStatus("connecting");
    setCallError(null);

    for (const track of stream.getTracks()) {
      pc.addTrack(track, stream);
    }

    const flushPendingCandidates = async () => {
      while (pendingCandidates.length > 0) {
        const candidate = pendingCandidates.shift();
        if (!candidate) continue;
        try {
          await pc.addIceCandidate(candidate);
        } catch {
          void 0;
        }
      }
    };

    const markFailed = () => {
      if (disposed) return;
      setCallStatus("failed");
      setCallError(
        "The video connection failed. This can happen on restrictive networks. Try the next person or switch to text chat.",
      );
    };

    const attemptIceRestart = async () => {
      if (!match.initiator || iceRestartedRef.current || disposed) return;
      iceRestartedRef.current = true;
      setCallStatus("connecting");

      try {
        pc.restartIce();
        const offer = await pc.createOffer({ iceRestart: true });
        if (disposed) return;
        await pc.setLocalDescription(offer);
        if (offer.sdp) {
          socket.emit("rtc:offer", {
            description: { type: "offer", sdp: offer.sdp },
          });
          awaitingAnswer = true;
          offerRetries = 0;
          if (offerRetryTimer) clearTimeout(offerRetryTimer);
          offerRetryTimer = setTimeout(() => {
            offerRetryTimer = null;
            offerSender?.();
          }, 3000);
        }
      } catch {
        markFailed();
      }
    };

    const handleConnectionFailure = () => {
      if (disposed) return;
      if (match.initiator && !iceRestartedRef.current) {
        void attemptIceRestart();
      } else {
        markFailed();
      }
    };

    pc.ontrack = (event) => {
      const incoming = event.streams[0] ?? new MediaStream([event.track]);
      setRemoteStream((current) => {
        if (current) return current;
        return incoming;
      });
    };

    pc.onicecandidate = (event) => {
      if (!event.candidate || disposed) return;
      const json = event.candidate.toJSON();
      socket.emit("rtc:ice", {
        candidate: { ...json, candidate: json.candidate ?? "" },
      });
    };

    pc.onconnectionstatechange = () => {
      if (disposed) return;
      const state = pc.connectionState;

      if (state === "connected") {
        if (disconnectTimer) {
          clearTimeout(disconnectTimer);
          disconnectTimer = null;
        }
        setCallStatus("connected");
        setCallError(null);
      } else if (state === "connecting") {
        setCallStatus("connecting");
      } else if (state === "disconnected") {
        setCallStatus("disconnected");
        if (!disconnectTimer) {
          disconnectTimer = setTimeout(() => {
            disconnectTimer = null;
            if (!disposed && pc.connectionState !== "connected") {
              handleConnectionFailure();
            }
          }, 8_000);
        }
      } else if (state === "failed") {
        handleConnectionFailure();
      }
    };

    const onOffer = async (payload: SessionDescriptionPayload) => {
      if (disposed) return;
      if (appliedOfferSdp === payload.description.sdp) {
        if (lastAnswerSdp) {
          socket.emit("rtc:answer", {
            description: { type: "answer", sdp: lastAnswerSdp },
          });
        }
        return;
      }
      appliedOfferSdp = payload.description.sdp;
      try {
        setCallStatus((current) =>
          current === "connected" ? current : "connecting",
        );
        await pc.setRemoteDescription(payload.description);
        await flushPendingCandidates();
        const answer = await pc.createAnswer();
        if (disposed) return;
        await pc.setLocalDescription(answer);
        if (answer.sdp) {
          lastAnswerSdp = answer.sdp;
          socket.emit("rtc:answer", {
            description: { type: "answer", sdp: answer.sdp },
          });
        }
      } catch {
        if (!disposed) {
          setCallError("Could not negotiate the video connection.");
        }
      }
    };

    const onAnswer = async (payload: SessionDescriptionPayload) => {
      if (disposed) return;
      try {
        if (pc.signalingState !== "have-local-offer") return;
        await pc.setRemoteDescription(payload.description);
        awaitingAnswer = false;
        if (offerRetryTimer) {
          clearTimeout(offerRetryTimer);
          offerRetryTimer = null;
        }
        await flushPendingCandidates();
      } catch {
        void 0;
      }
    };

    const onIce = async (payload: IceCandidatePayload) => {
      if (disposed) return;
      if (!pc.remoteDescription) {
        pendingCandidates.push(payload.candidate);
        return;
      }
      try {
        await pc.addIceCandidate(payload.candidate);
      } catch {
        void 0;
      }
    };

    const handleSignal = (
      event: RtcSignalEvent,
      payload: RtcSignalPayload,
    ) => {
      if (event === "rtc:offer") {
        void onOffer(payload as SessionDescriptionPayload);
      } else if (event === "rtc:answer") {
        void onAnswer(payload as SessionDescriptionPayload);
      } else {
        void onIce(payload as IceCandidatePayload);
      }
    };

    rtcHandlerRef.current = handleSignal;

    for (const signal of bufferedSignalsRef.current.splice(0)) {
      handleSignal(signal.event, signal.payload);
    }

    if (match.initiator) {
      const sendOffer = async () => {
        try {
          if (disposed || !awaitingAnswer) return;
          let offer: RTCSessionDescriptionInit;
          if (offerRetries === 0) {
            offer = await pc.createOffer();
            if (disposed) return;
            await pc.setLocalDescription(offer);
          } else {
            if (!pc.localDescription?.sdp) return;
            offer = { type: "offer", sdp: pc.localDescription.sdp };
          }
          if (!offer.sdp) return;
          socket.emit("rtc:offer", {
            description: { type: "offer", sdp: offer.sdp },
          });
          if (offerRetries >= 6) return;
          offerRetries += 1;
          offerRetryTimer = setTimeout(() => {
            offerRetryTimer = null;
            void sendOffer();
          }, 3000);
        } catch {
          markFailed();
        }
      };

      offerSender = () => {
        void sendOffer();
      };
      awaitingAnswer = true;
      void sendOffer();
    }

    return () => {
      disposed = true;
      if (disconnectTimer) clearTimeout(disconnectTimer);
      if (offerRetryTimer) clearTimeout(offerRetryTimer);
      if (rtcHandlerRef.current) rtcHandlerRef.current = null;
      pc.onicecandidate = null;
      pc.ontrack = null;
      pc.onconnectionstatechange = null;
      pc.close();
      if (pcRef.current === pc) pcRef.current = null;
      setRemoteStream(null);
      setCallStatus("idle");
      setCallError(null);
    };
  }, [socket, match, mediaReady, iceServers]);

  return {
    localStream,
    remoteStream,
    mediaStatus,
    mediaError,
    micEnabled,
    camEnabled,
    callStatus,
    callError,
    hasMultipleCameras,
    switchingCamera,
    startMedia,
    stopMedia,
    toggleMic,
    toggleCam,
    switchCamera,
  };
}

const AUDIO_CONSTRAINTS: MediaTrackConstraints = {
  echoCancellation: true,
  noiseSuppression: true,
  autoGainControl: true,
};

const PREFERRED_VIDEO_CONSTRAINTS: MediaTrackConstraints = {
  facingMode: "user",
  width: { ideal: 1280 },
  height: { ideal: 720 },
};

// Some camera drivers deliver corrupted (all-green) frames in their highest
// resolution mode. 640x480 is broadly supported and usually avoids it.
const FALLBACK_VIDEO_CONSTRAINTS: MediaTrackConstraints = {
  facingMode: "user",
  width: { ideal: 640 },
  height: { ideal: 480 },
};

async function acquireStream(
  video: MediaTrackConstraints,
): Promise<MediaStream> {
  try {
    return await navigator.mediaDevices.getUserMedia({
      audio: AUDIO_CONSTRAINTS,
      video,
    });
  } catch (error) {
    // A missing or unusable microphone should not block the camera preview.
    if (!isAudioUnavailableError(error)) throw error;
    const stream = await navigator.mediaDevices.getUserMedia({ video });
    toast.warning(
      "No microphone is available. Your camera preview works, but others won't hear you.",
    );
    return stream;
  }
}

async function acquireWorkingStream(): Promise<MediaStream> {
  let stream = await acquireStream(PREFERRED_VIDEO_CONSTRAINTS);
  if (!(await streamLooksCorrupted(stream))) return stream;

  stream.getTracks().forEach((track) => track.stop());
  stream = await acquireStream(FALLBACK_VIDEO_CONSTRAINTS);
  toast.info(
    "Your camera's high-resolution mode produced a broken image, so a lower resolution was used.",
  );
  return stream;
}

async function acquireCameraStream(deviceId: string): Promise<MediaStream> {
  const base = { deviceId: { exact: deviceId } };
  let stream = await navigator.mediaDevices.getUserMedia({
    video: {
      ...base,
      width: { ideal: 1280 },
      height: { ideal: 720 },
    },
    audio: false,
  });

  if (await streamLooksCorrupted(stream)) {
    stream.getTracks().forEach((track) => track.stop());
    stream = await navigator.mediaDevices.getUserMedia({
      video: {
        ...base,
        width: { ideal: 640 },
        height: { ideal: 480 },
      },
      audio: false,
    });
  }

  return stream;
}

/**
 * Detects the tell-tale all-green frames produced when a camera's chroma
 * planes fail to decode (e.g. rgb(0, 122, 0) across the whole image).
 * A healthy frame returns quickly; only suspicious frames are sampled twice.
 */
async function streamLooksCorrupted(stream: MediaStream): Promise<boolean> {
  const track = stream.getVideoTracks()[0];
  if (!track) return false;

  const video = document.createElement("video");
  video.muted = true;
  video.playsInline = true;
  video.srcObject = stream;

  try {
    await video.play();
    for (let attempt = 0; attempt < 20 && video.videoWidth === 0; attempt++) {
      await new Promise((resolve) => setTimeout(resolve, 50));
    }
    if (video.videoWidth === 0) return false;

    const canvas = document.createElement("canvas");
    canvas.width = 32;
    canvas.height = 24;
    const context = canvas.getContext("2d", { willReadFrequently: true });
    if (!context) return false;

    const sampleIsGreen = (): boolean => {
      context.drawImage(video, 0, 0, canvas.width, canvas.height);
      const { data } = context.getImageData(0, 0, canvas.width, canvas.height);
      const pixels = data.length / 4;
      let greenish = 0;
      for (let i = 0; i < data.length; i += 4) {
        const r = data[i] ?? 0;
        const g = data[i + 1] ?? 0;
        const b = data[i + 2] ?? 0;
        if (g > 60 && r < 40 && b < 40 && g > r * 1.5 && g > b * 1.5) {
          greenish += 1;
        }
      }
      return greenish / pixels > 0.95;
    };

    if (!sampleIsGreen()) return false;
    await new Promise((resolve) => setTimeout(resolve, 250));
    return sampleIsGreen();
  } catch {
    return false;
  } finally {
    video.srcObject = null;
  }
}

function isAudioUnavailableError(error: unknown): boolean {
  if (!(error instanceof DOMException)) return false;
  // Only retry without audio when the failure is about the audio device
  // itself; permission or "camera busy" errors should surface as-is.
  return (
    error.name === "NotFoundError" ||
    error.name === "OverconstrainedError" ||
    error.name === "DevicesNotFoundError"
  );
}

function mediaErrorMessage(error: unknown): string {
  if (error instanceof DOMException) {
    switch (error.name) {
      case "NotAllowedError":
      case "SecurityError":
        return "Camera or microphone access was blocked. Allow access in your browser's site settings, then try again.";
      case "NotFoundError":
        return "No camera or microphone was found. Connect a device and try again.";
      case "NotReadableError":
        return "Your camera or microphone is already being used by another app. Close it and try again.";
      case "OverconstrainedError":
        return "Your camera doesn't support the requested settings. Try a different browser or device.";
      default:
        return "We couldn't access your camera and microphone. Check browser permissions and try again.";
    }
  }

  return "We couldn't access your camera and microphone. Check browser permissions and try again.";
}
